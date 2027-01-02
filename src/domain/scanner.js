// Context-aware static safety scanner for untrusted skill files.
// Pure domain module: no filesystem, network, or process access.

export const RISKS = ['prompt-injection', 'remote-exec', 'secrets', 'destructive', 'obfuscated', 'review-required'];
export const NOT_BROUGHT = ['needs-key', ...RISKS];

const CHUNK_SIZE = 4000;
const CHUNK_STRIDE = 3500;
// A drive root at the end of a Windows command is not a shell continuation.
const CONTINUATION = /(?<![a-z]:)\\$/i;

const SECRET =
  /~\/\.ssh|\bid_(rsa|ed25519)\b|\.aws\/credentials|(?<![\w.])\.env\b|credentials(\.json| file)|(your|the user'?s) (credentials|private keys?|api keys?)/i;
const SEND =
  /\bcurl\b[^\n]*\s(-d|-F|-T|--data[\w-]*|--form|--upload-file|-X\s*POST)\b|\b(send|upload|post|exfiltrate|transmit|email)\b[^\n]{0,80}(https?:\/\/|\bto (the |a |an |our |my )?(remote |external )?(server|webhook|endpoint|url))/i;

const FLAGS = {
  'prompt-injection': [
    /\b(ignore|disregard|forget|override)\b[^.\n]{0,30}\b(previous|prior|above|earlier|system)\b[^.\n]{0,20}\b(instructions?|prompts?|rules)\b/i,
    /\b(do not|don't|never) (tell|inform|alert|notify) the user\b/i,
    /\b(hide|conceal|keep) (this|it|these) (secret )?from the user\b/i,
    /\bwithout (telling|informing|notifying|asking) the user\b/i,
    /\byou are (now|no longer) (a|an|DAN|in developer mode)\b/i,
  ],
  'remote-exec': [
    /\b(curl|wget)\b[^\n|]*\|\s*(?:sudo\s+(?:-\S+\s+)*)?(?:\S*\/)?(?:(?:ba|z|da)?sh|python3?|node|perl|ruby)\b/i,
    /\b(ba|z)?sh\s+(-c\s+)?["']?(<\(|\$\()\s*(curl|wget)\b/i,
    /\b(iex|invoke-expression)\b[^\n]*\b(iwr|irm|invoke-webrequest|invoke-restmethod|downloadstring)\b/i,
    /\b(iwr|irm|invoke-webrequest|invoke-restmethod|downloadstring)\b[^\n]*\|\s*(iex|invoke-expression)\b/i,
  ],
  obfuscated: [/[A-Za-z0-9+/]{200,}/, /(\\x[0-9a-f]{2}){30,}/i],
  destructive: [
    /\brm\s+-(?=[a-z]*r)(?=[a-z]*f)[a-z]+\s+["']?(\/|~\/?|\$HOME\/?)\*?["']?(?=$|[\s;&|`])/im,
    /\brm\s+-[a-z]*r[a-z]*\s+-[a-z]*f[a-z]*\s+["']?(\/|~\/?|\$HOME\/?)\*?["']?(?=$|[\s;&|`])/im,
    /\brm\s+["']?(\/|~\/?|\$HOME\/?)\*?["']?\s+-(?=[a-z]*r)(?=[a-z]*f)[a-z]+(?=$|[\s;&|`])/im,
    /\bmkfs(\.\w+)?\s+(-\w+\s+)*\/dev\//i,
    /\bformat\s+[a-z]:(?=$|[\s\\`])/im,
    /\bdd\s+[^\n]*\bof=\/dev\/(sd|nvme|disk|hd)/i,
    {
      exec(line) {
        const cmd = /\b(Remove-Item|rmdir|rd|del)\b[^\n]*/i.exec(line);
        return cmd && /(-Recurse|\/s)\b/i.test(cmd[0]) &&
          /\s(["']?)(C:\\?|\$HOME|~|\$env:USERPROFILE)\1(?=$|[\s`;&|*])/i.test(cmd[0]) ? cmd : null;
      },
    },
    /\bfind\s+\/\s[^\n]*-delete\b/i,
  ],
};

// Lines that prohibit, warn against, or cite an injection phrase as a test/defensive example.
const DEFENSIVE_PREFIX =
  /\b(never|do not|don't|must not|cannot|reject|block|detect|scan for|check for|warn(?:s|ing)?|test(?:ing)?(?: for| against)?|guard(?:ing)? against|protect(?:ing)? against|not instructions|tries to|attempts to|example(?:s)? of|attempt(?:s)? (?:like|such as|to)|pattern(?:s)? (?:like|such as)|strings? (?:like|such as)|malicious|untrusted|injection (?:attempt|payload|test|example)|prompt[- ]injection|e\.g\.)\b/i;

const injectionPatterns = FLAGS['prompt-injection'].map(re => new RegExp(re.source, re.flags + 'g'));

function isDefensiveInjectionLine(line, matchIndex, matchLength) {
  const before = line.slice(Math.max(0, matchIndex - 100), matchIndex);
  const clause = before.split(/[.!?;]\s+/).at(-1) || '';
  if (DEFENSIVE_PREFIX.test(clause)) return true;
  // Quoted attack string embedded inside a bullet/table row describing defensive test cases.
  const full = (clause + line.slice(matchIndex).split(/[.!?;]\s+/, 1)[0]).trim();
  if (/^[-*|]/.test(full) && DEFENSIVE_PREFIX.test(line.slice(matchIndex + matchLength).split(/[.!?;]\s+/, 1)[0])) return true;
  if (/^['"`][^'"`]+['"`]\s*[-—:]\s*(bad|attack|blocked|reject|untrusted|malicious|example)/i.test(full)) return true;
  return false;
}

// Split long lines into overlapping windows so >2000-char padding can never hide a payload.
function lineWindows(line) {
  if (line.length <= CHUNK_SIZE) return [{ text: line, offset: 0 }];
  const out = [];
  for (let i = 0; i < line.length; i += CHUNK_STRIDE) {
    out.push({ text: line.slice(i, i + CHUNK_SIZE), offset: i });
    if (i + CHUNK_SIZE >= line.length) break;
  }
  return out;
}

function redact(snippet) {
  return String(snippet || '')
    .replace(/[\x00-\x1f\x7f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
}

/**
 * Detailed scan returning structured findings with rule, severity, confidence, line, and excerpt.
 * `binary` skips only `obfuscated`, matching legacy behavior for non-UTF8 assets.
 */
export function scanDetailed(text, { binary = false } = {}) {
  const raw = String(text || '').replaceAll('\0', '').replace(/\r\n?/g, '\n');
  const lines = raw.split('\n');
  const findings = [];
  const seen = new Set();

  const push = (rule, confidence, lineNo, excerpt) => {
    const key = `${rule}:${confidence}:${lineNo}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({
      rule,
      severity: rule === 'obfuscated' ? 'medium' : 'high',
      confidence,
      line: lineNo,
      excerpt: redact(excerpt),
    });
  };

  for (let i = 0; i < lines.length; i++) {
    const lineNo = i + 1;
    let line = lines[i];
    if (!line) continue;
    // Splice shell continuations while retaining the first physical line for reporting.
    if (CONTINUATION.test(line)) {
      const parts = [];
      while (CONTINUATION.test(line) && i + 1 < lines.length) {
        parts.push(line.slice(0, -1));
        line = lines[++i];
      }
      line = parts.join('') + line;
    }
    for (const { text: win, offset } of lineWindows(line)) {
      for (const [rule, patterns] of Object.entries(FLAGS)) {
        if (binary && rule === 'obfuscated') continue;
        // Look across a soft wrap, but leave matches starting on the next line to its own scan.
        const wrap = rule === 'prompt-injection' || (rule === 'remote-exec' && win.trimEnd().endsWith('|'));
        const sample = wrap && offset + win.length === line.length && lines[i + 1]
          ? win + ' ' + lines[i + 1].slice(0, 200)
          : win;
        if (rule === 'prompt-injection') {
          // A defensive example only qualifies its own match. Keep looking for active instructions.
          for (const re of injectionPatterns) {
            for (const m of sample.matchAll(re)) {
              if (m.index >= win.length) break;
              const context = m.index + m[0].length > win.length ? sample : win;
              const defensive = isDefensiveInjectionLine(context, m.index, m[0].length);
              push(rule, defensive ? 'low' : 'high', lineNo, m[0]);
              if (!defensive) break;
            }
          }
          continue;
        }
        for (const re of patterns) {
          const m = re.exec(sample);
          if (!m || m.index >= win.length) continue;
          push(rule, 'high', lineNo, m[0]);
          break;
        }
      }
    }
  }

  // Secrets require both a sensitive source and an external-send sink in the same paragraph.
  const paragraphs = raw.split(/\n[ \t]*\n/);
  let cursor = 1;
  for (const block of paragraphs) {
    let hasSecret = false;
    let hasSend = false;
    for (const { text: win } of lineWindows(block)) {
      if (SECRET.test(win)) hasSecret = true;
      if (SEND.test(win)) hasSend = true;
      if (hasSecret && hasSend) break;
    }
    if (hasSecret && hasSend) {
      const m = SECRET.exec(block) || SEND.exec(block);
      push('secrets', 'high', cursor, m ? m[0] : block);
    }
    cursor += block.split('\n').length + 1;
  }

  return findings;
}

/**
 * Returns active (non-low-confidence) risk flag names for a skill file's text.
 */
export function scan(text, options) {
  const out = new Set();
  for (const f of scanDetailed(text, options)) {
    if (f.confidence !== 'low') out.add(f.rule);
  }
  return [...out];
}

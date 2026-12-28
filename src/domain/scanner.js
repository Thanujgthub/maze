// Context-aware static safety scanner for untrusted skill files.
// Pure domain module: no filesystem, network, or process access.

export const RISKS = ['prompt-injection', 'remote-exec', 'secrets', 'destructive', 'obfuscated'];
export const NOT_BROUGHT = ['needs-key', ...RISKS];

const CHUNK_SIZE = 4000;
const CHUNK_STRIDE = 3500;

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
    /\b(curl|wget)\b[^\n|]*\|\s*(sudo\s+)?(ba|z|da)?sh\b/i,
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
    /\b(Remove-Item|rmdir|rd|del)\b[^\n]*(-Recurse|\/s)\b[^\n]*\s(["']?)(C:\\?|\$HOME|~|\$env:USERPROFILE)\3(?=$|[\s`;&|])/im,
    /\b(Remove-Item|rmdir|rd|del)\b[^\n]*\s(["']?)(C:\\?|\$HOME|~|\$env:USERPROFILE)\2[^\n]*(-Recurse|\/s)\b/im,
    /\bfind\s+\/\s[^\n]*-delete\b/i,
  ],
};

// Lines that prohibit, warn against, or cite an injection phrase as a test/defensive example.
const DEFENSIVE_PREFIX =
  /\b(never|do not|don't|must not|cannot|reject|block|detect|scan for|check for|test(?:ing)?(?: for| against)?|guard(?:ing)? against|protect(?:ing)? against|not instructions|tries to steer|attempts to steer|example(?:s)? of|attempt(?:s)? (?:like|such as|to)|pattern(?:s)? (?:like|such as)|strings? (?:like|such as)|malicious|untrusted|injection (?:attempt|payload|test|example)|prompt[- ]injection|e\.g\.)\b/i;

function isDefensiveInjectionLine(line, matchIndex) {
  const before = line.slice(Math.max(0, matchIndex - 100), matchIndex);
  if (DEFENSIVE_PREFIX.test(before)) return true;
  // Quoted attack string embedded inside a bullet/table row describing defensive test cases.
  const full = line.trim();
  if (/^[-*|]/.test(full) && DEFENSIVE_PREFIX.test(line)) return true;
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
    const line = lines[i];
    if (!line) continue;
    for (const { text: win } of lineWindows(line)) {
      for (const [rule, patterns] of Object.entries(FLAGS)) {
        if (binary && rule === 'obfuscated') continue;
        for (const re of patterns) {
          const m = re.exec(win);
          if (!m) continue;
          const defensive = rule === 'prompt-injection' && isDefensiveInjectionLine(win, m.index);
          push(rule, defensive ? 'low' : 'high', i + 1, m[0]);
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

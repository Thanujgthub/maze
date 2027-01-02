// Pure intent-aware BM25F search, prompt sanitization, negation & stack-conflict damping.
// Zero filesystem, network, or environment access so CLI, MCP, Hook, and UI share one engine.

const STOP = new Set(
  ('a an the to of in on for and or with without my me i you your our we us it its is are was be been this that these those what which who how why when where ' +
    'can could would should will shall do does did make made build create get got use using about from into at as by new some any just need want help let so if ' +
    'not no yes ok okay thanks thank please hi hello hey me too very really also then than there here all more most ' +
    'best practice practices').split(' '),
);

// Preserve well-known dotted and slash-separated tech names before stripping paths/URLs/filenames.
const TECH_TOKENS = [
  [/\bnext\.js\b/gi, 'nextjs'],
  [/\bthree\.js\b/gi, 'threejs'],
  [/\bnode\.js\b/gi, 'nodejs'],
  [/\bvue\.js\b/gi, 'vuejs'],
  [/\bnuxt\.js\b/gi, 'nuxtjs'],
  [/\breact\.js\b/gi, 'reactjs'],
  [/\bd3\.js\b/gi, 'd3js'],
  [/\bchart\.js\b/gi, 'chartjs'],
  [/\bpixi\.js\b/gi, 'pixijs'],
  [/\bexpress\.js\b/gi, 'expressjs'],
  [/\bui\s*\/\s*ux\b/gi, 'ui ux'],
  [/\bci\s*\/\s*cd\b/gi, 'ci cd'],
  [/\bhtml\s*\/\s*css\b/gi, 'html css'],
  [/\bios\s*\/\s*android\b/gi, 'ios android'],
  [/\ba\s*\/\s*b\b/gi, 'ab'],
  [/\boauth\s*\/\s*jwt\b/gi, 'oauth jwt'],
  [/\btcp\s*\/\s*ip\b/gi, 'tcp ip'],
  [/\brest\s*\/\s*graphql\b/gi, 'rest graphql'],
];

// Mask phrases that would otherwise imply negation or a software task.
const IDIOM_MASKS = [
  [/\b(?:(?:have )?no idea|not sure|not only|(?:don't|do not) (?:know|stop until))\b/gi, ' '],
  [/\bcode\s+of\s+conduct\b/gi, 'conduct_policy'],
  [/\bemployee\s+handbook\b/gi, 'hr_handbook'],
  [/\bdress\s+code\b/gi, 'attire rule'],
  [/\bpostal\s+code\b/gi, 'postal number'],
  [/\bzip\s+code\b/gi, 'zip number'],
  [/\barea\s+code\b/gi, 'area number'],
  [/\bpromo\s+code\b/gi, 'discount coupon'],
  [/\bdiscount\s+code\b/gi, 'discount coupon'],
  [/\bcoupon\s+code\b/gi, 'discount coupon'],
  [/\baccess\s+code\b/gi, 'entry token'],
  [/\bmoral\s+code\b/gi, 'ethics policy'],
  [/\bpenal\s+code\b/gi, 'legal statute'],
  [/\bbuilding\s+code\b/gi, 'building rule'],
  [/\bqr\s+code\b/gi, 'qr graphic'],
  [/\bbar\s*code\b/gi, 'barcode graphic'],
  [/\bmorse\s+code\b/gi, 'morse signal'],
  [/\bcolor\s+code\b/gi, 'color scheme'],
];

// Tool/framework tokens that must NOT be broadcast onto sibling skills in the same subcategory
// unless the skill itself actually mentions them.
const SPECIFIC_TECH = new Set([
  'firecrawl', 'flutter', 'dart', 'swift', 'swiftui', 'kotlin', 'expo', 'react', 'nextjs', 'vue', 'nuxt', 'svelte', 'sveltekit',
  'astro', 'angular', 'tailwind', 'shadcn', 'gsap', 'framer', 'lottie', 'remotion', 'hyperframes', 'manim', 'ffmpeg',
  'fastapi', 'django', 'flask', 'nodejs', 'golang', 'rust', 'laravel', 'rails', 'postgres', 'postgresql', 'mysql',
  'sqlite', 'supabase', 'redis', 'mongodb', 'prisma', 'drizzle', 'docker', 'kubernetes', 'k8s', 'terraform', 'helm',
  'azure', 'aws', 'gcp', 'cloudflare', 'vercel', 'threejs', 'webgl', 'pixijs', 'godot', 'unity', 'unreal', 'blender', 'sculta',
  'pandas', 'polars', 'duckdb', 'pytorch', 'tensorflow', 'scikit', 'xgboost', 'd3js', 'd3', 'echarts', 'plotly',
  'matplotlib', 'streamlit', 'playwright', 'cypress', 'jest', 'vitest', 'pytest', 'figma', 'excel', 'xlsx', 'pptx',
  'docx', 'pdf', 'powerpoint', 'latex', 'typst', 'whisper', 'openai',
]);
const SPECIFIC_TECH_STEMS = new Set([...SPECIFIC_TECH].map(stem));

// Mutually competing ecosystems: if the query explicitly asks for key X, damp skills exclusively about a competitor.
const TECH_CONFLICTS = [
  ['flutter', ['expo', 'react-native', 'swiftui', 'kotlin']],
  ['swiftui', ['flutter', 'expo', 'kotlin']],
  ['godot', ['unity', 'unreal']],
  ['unity', ['godot', 'unreal']],
  ['unreal', ['godot', 'unity']],
  ['fastapi', ['golang', 'laravel', 'rails', 'azure']],
  ['django', ['golang', 'laravel', 'rails', 'fastapi']],
  ['remotion', ['manim', 'hyperframes']],
  ['hyperframes', ['remotion', 'manim']],
  ['manim', ['remotion', 'hyperframes']],
  ['blender', ['threejs', 'godot', 'unity']],
  ['postgres', ['duckdb', 'mongodb', 'upstash', 'redis', 'lark', 'wecom']],
  ['pandas', ['revops', 'search-console', 'lark']],
  ['duckdb', ['revops', 'search-console', 'lark']],
];

// Simple alias expansion for everyday phrasings (weighted lower than direct matches).
const CONCEPT_ALIASES = {
  __proto__: null,
  deck: ['slides', 'pptx', 'presentation'],
  pitch: ['slides', 'pptx', 'presentation'],
  investor: ['pitch', 'deck'],
  excel: ['xlsx', 'spreadsheet'],
  sheet: ['xlsx', 'spreadsheet'],
  word: ['docx', 'document'],
  pr: ['pull', 'request', 'review'],
  bug: ['debugging', 'review'],
  crash: ['debugging'],
  webpage: ['landing', 'web', 'frontend'],
  website: ['landing', 'web', 'frontend'],
  homepage: ['landing', 'web', 'frontend'],
  saas: ['fullstack', 'web', 'app'],
  film: ['video'],
  clip: ['video', 'shorts'],
  reel: ['shorts', 'video'],
  tiktok: ['shorts', 'video'],
  youtube: ['video', 'shorts'],
  subtitle: ['captions'],
  voiceover: ['audio', 'captions'],
  chart: ['dataviz', 'visualization'],
  graph: ['dataviz', 'visualization'],
  plot: ['dataviz', 'visualization'],
  k8s: ['kubernetes'],
  nextjs: ['next'],
  vuejs: ['vue'],
  threejs: ['three'],
  d3js: ['d3'],
  node: ['nodejs'],
};

const NEGATION_RE = /\b(no|not|without|skip|don't|do not|never|avoid|exclude|except)\b/i;

export function stem(word) {
  let w = String(word || '');
  if (w.length > 4 && w.endsWith('ies')) w = w.slice(0, -3) + 'y';
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  if (w.length > 6 && w.endsWith('ion')) w = w.slice(0, -3);
  const cut = w.replace(/(ing|ed)$/, '');
  if (cut !== w && cut.length >= 3) w = cut.replace(/([^aeiouls])\1$/, '$1');
  return w.length > 3 ? w.replace(/e$/, '') : w;
}

/**
 * Normalizes tech tokens and strips code blocks, URLs, paths and filenames while preserving
 * intent words like `Next.js`, `Three.js`, `Node.js`, `UI/UX`, `CI/CD`, `HTML/CSS`.
 */
export function sanitizePrompt(raw) {
  let text = String(raw || '').trim().slice(0, 4000);
  // Strip code fences and inline code first.
  text = text.replace(/```[\s\S]*?(```|$)|`[^`\n]*`/g, ' ');
  // Normalize NFKC and preserve key dotted/slashed tech tokens BEFORE URL/path stripping.
  text = text.normalize('NFKC').replace(/[\u2018\u2019]/g, "'");
  for (const [re, replacement] of TECH_TOKENS) text = text.replace(re, replacement);
  // Strip URLs, file paths, and ordinary filenames.
  text = text.replace(/https?:\S+|\S*[\\/]\S*|\b[\w-]+\.[a-z0-9]{1,5}\b/gi, ' ');
  // Mask non-software idioms ("code of conduct", "dress code", etc.).
  for (const [re, replacement] of IDIOM_MASKS) text = text.replace(re, replacement);
  return text.replace(/\s+/g, ' ').trim().slice(0, 800);
}

function rawWords(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFKC')
    .split(/[^a-z0-9]+/)
    .filter((w) => w && !/^\d+$/.test(w));
}

function contentWords(text) {
  return rawWords(text)
    .filter((w) => !STOP.has(w))
    .map(stem);
}

const pairs = (list) => list.slice(1).map((w, i) => `${list[i]} ${w}`);

// Extract positive clauses and negated tokens so "no code review needed, edit the handbook"
// suppresses "code" and "review" in the negated clause while preserving "edit employee handbook".
function parseClauses(text) {
  const normalized = sanitizePrompt(text).replace(/\b(?:do not|don't|never) forget to\b/gi, ' ');
  const clauses = normalized
    .split(/(?:[.!?;,\n]+|\s+\b(?:but|instead|rather)\b\s+)/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const positiveTokens = [];
  const positivePairs = [];
  const suppressedTokens = new Set();

  for (const clause of clauses) {
    const negMatch = NEGATION_RE.exec(clause);
    if (negMatch) {
      const beforeNeg = clause.slice(0, negMatch.index);
      const afterNeg = clause.slice(negMatch.index + negMatch[0].length);
      const keepWords = contentWords(beforeNeg);
      positiveTokens.push(...keepWords);
      positivePairs.push(...pairs(keepWords));
      // Suppress up to the next 4 content words after a negation cue in this clause.
      for (const w of contentWords(afterNeg).slice(0, 4)) suppressedTokens.add(w);
    } else {
      const cw = contentWords(clause);
      positiveTokens.push(...cw);
      positivePairs.push(...pairs(cw));
    }
  }

  return {
    sanitized: normalized,
    words: positiveTokens,
    unique: [...new Set(positiveTokens)],
    pairs: positivePairs,
    suppressed: [...suppressedTokens],
  };
}

function tfMap(words) {
  const m = new Map();
  for (const w of words) m.set(w, (m.get(w) || 0) + 1);
  return m;
}

const FIELD_WEIGHTS = {
  name: 3.0,
  tags: 2.0,
  why: 1.25,
  description: 0.75,
  label: 0.35,
};

// Matched only as whole phrases: the word "token" alone also means design tokens and API tokens.
const SAVER_PHRASES = ['save tokens', 'token saver', 'token saving', 'reduce tokens', 'fewer tokens', 'token optimization', 'token usage'];

function isSpecificQuery(phrase) {
  return rawWords(phrase).some((w) => SPECIFIC_TECH.has(w) || SPECIFIC_TECH.has(stem(w)));
}

/**
 * Builds a reusable in-memory BM25F search index for `(skills, fields)`.
 */
export function buildSearchIndex(skills, fields) {
  const fieldTotals = { name: 0, tags: 0, why: 0, description: 0, label: 0 };
  const df = new Map();

  const entries = skills.map((skill) => {
    const ownText = `${skill.name || ''} ${(skill.tags || []).join(' ')} ${(skill.concepts || []).join(' ')} ${skill.why || ''} ${skill.description || ''} ${skill.id || ''}`;
    const ownSet = new Set(contentWords(ownText));
    const ownRaw = new Set(rawWords(ownText));

    // A token saver matches on its own words only: with the labels of its fields it would answer every task there.
    const matchedFields = skill.saver ? [] : fields.filter((f) => skill.fields?.includes(f.id));
    const labelPhrases = [];
    const safeSubQueries = [];
    for (const f of matchedFields) {
      labelPhrases.push(f.label);
      for (const s of f.subs || []) {
        if (!skill.subs?.includes(`${f.id}/${s.id}`)) continue;
        labelPhrases.push(s.label);
        for (const q of s.queries || []) {
          // Keep generic category phrases; only attach tech-specific queries if this skill actually mentions that tech.
          if (!isSpecificQuery(q) || rawWords(q).some((w) => SPECIFIC_TECH.has(w) && (ownRaw.has(w) || ownSet.has(stem(w))))) {
            safeSubQueries.push(q);
          }
        }
      }
    }

    const nameWords = contentWords(skill.name);
    const tagWords = contentWords([...(skill.tags || []), ...(skill.concepts || []), ...safeSubQueries.filter(isSpecificQuery)].join(' '));
    const whyWords = contentWords(skill.why);
    const descWords = contentWords(skill.description);
    const labelWords = contentWords([...labelPhrases, ...safeSubQueries.filter((q) => !isSpecificQuery(q))].join(' '));

    const lengths = {
      name: nameWords.length || 1,
      tags: tagWords.length || 1,
      why: whyWords.length || 1,
      description: descWords.length || 1,
      label: labelWords.length || 1,
    };
    for (const k of Object.keys(fieldTotals)) fieldTotals[k] += lengths[k];

    const tfs = {
      name: tfMap(nameWords),
      tags: tfMap(tagWords),
      why: tfMap(whyWords),
      description: tfMap(descWords),
      label: tfMap(labelWords),
    };

    const allTerms = new Set([...nameWords, ...tagWords, ...whyWords, ...descWords, ...labelWords]);
    for (const t of allTerms) df.set(t, (df.get(t) || 0) + 1);

    const phrases = new Set([...labelPhrases, ...safeSubQueries, ...(skill.saver ? SAVER_PHRASES : [])].flatMap((p) => pairs(contentWords(p))));
    const strongSet = new Set([...nameWords, ...tagWords, ...labelPhrases.flatMap(contentWords), ...whyWords.filter((w) => !isSpecificQuery(w))]);
    const nameOrLabelSet = new Set([...nameWords, ...tagWords, ...labelPhrases.flatMap(contentWords)]);

    return { skill, tfs, lengths, phrases, strongSet, nameOrLabelSet, ownRaw, ownSet };
  });

  const N = Math.max(1, entries.length);
  const avgLen = Object.fromEntries(Object.entries(fieldTotals).map(([k, v]) => [k, v / N || 1]));
  // Floor IDF so small catalogs (where every skill shares a domain term like "video") still score meaningfully.
  const idf = (term) => Math.max(0.4, Math.log(1 + (N - (df.get(term) || 0) + 0.5) / ((df.get(term) || 0) + 0.5)));

  return { entries, avgLen, idf, N };
}

export function qualityScore(skill, st) {
  const rec = st && Object.hasOwn(st, skill.id) ? st[skill.id] : null;
  const wins = Number.isFinite(rec?.wins) ? rec.wins : 0;
  const losses = Number.isFinite(rec?.losses) ? rec.losses : 0;
  return (
    0.4 * Math.min(1, (skill.score || 0) / 100) +
    0.2 * Math.min(1, Math.log10((skill.installs || 0) + 1) / 6) +
    0.4 * ((wins + 1) / (wins + losses + 2))
  );
}

export const inSubs = (skill, field, subs) =>
  !subs?.length ||
  subs.some(
    (s) =>
      skill.subs?.includes(s.includes('/') || !field ? s : `${field}/${s}`) ||
      (!field && skill.subs?.some((x) => x.endsWith(`/${s}`))),
  );

// Field-based fallback must respect the same explicit exclusions as ranked matches.
export function technologyFilter(query, parsed = parseClauses(query)) {
  const excluded = new Set(parsed.suppressed.filter(w => SPECIFIC_TECH_STEMS.has(w)));
  return skill => !excluded.size || !contentWords(sanitizePrompt(`${skill.name || ''} ${skill.id?.split('/')[0] || ''}`)).some(w => excluded.has(w));
}

function conflictFactor(entry, queryRawSet) {
  for (const [wanted, rivals] of TECH_CONFLICTS) {
    if (!queryRawSet.has(wanted) && !queryRawSet.has(stem(wanted))) continue;
    const hasWanted = entry.ownRaw.has(wanted) || entry.ownSet.has(stem(wanted));
    if (hasWanted) continue;
    if (rivals.some((r) => entry.ownRaw.has(r) || entry.ownSet.has(stem(r)))) return 0.25;
  }
  return 1;
}

const FLOOR = 0.55;
const FLOOR_STRICT = 1.05;
const K1 = 1.2;
const B = 0.55;

/**
 * Ranks skills using clause-scoped intent gating, BM25F, stack boosts, and conflict damping.
 */
export function searchIndex(index, query, opts = {}) {
  const {
    field,
    subs,
    limit = 5,
    strict = false,
    stack = [],
    stats = {},
    isCached = () => false,
    explain = false,
    allowMore = false,
  } = opts;

  const parsed = parseClauses(query);
  const words = strict ? parsed.words.slice(0, 40) : parsed.words;
  const unique = [...new Set(words)];
  if (!unique.length) return [];

  const isPolicyOnly = parsed.sanitized.includes('conduct_policy') || parsed.sanitized.includes('hr_handbook');
  const queryRawSet = new Set(parsed.words);
  const allowed = technologyFilter(query, parsed);
  const stackSet = new Set((stack || []).map((t) => stem(String(t).toLowerCase())));
  const maxOut = Math.max(0, Math.min(limit, allowMore ? 50 : 5));
  const hits = [];

  for (const entry of index.entries) {
    const { skill, tfs, lengths, phrases, nameOrLabelSet, ownRaw, ownSet } = entry;
    if (field && !skill.fields?.includes(field)) continue;
    if (strict && skill.flags?.includes('review-required')) continue;
    if (!inSubs(skill, field, subs) || !allowed(skill)) continue;
    if (isPolicyOnly && !queryRawSet.has('pull') && !queryRawSet.has('bug') && skill.fields?.includes('quality')) continue;

    let bm25 = 0;
    let strongHits = 0;
    const matchedTerms = [];
    const matchedPhrases = parsed.pairs.filter((p) => phrases.has(p));

    for (const term of unique) {
      const forms = term.startsWith('re') && term.length >= 6 ? [term, term.slice(2)] : [term];
      const aliases = (CONCEPT_ALIASES[term] || []).map(stem);

      const scoreTerm = (t, discount) => {
        let weightedTf = 0;
        let hitField = null;
        for (const [f, weight] of Object.entries(FIELD_WEIGHTS)) {
          const tf = tfs[f].get(t) || 0;
          if (!tf) continue;
          const norm = 1 - B + B * (lengths[f] / index.avgLen[f]);
          weightedTf += (weight * tf) / norm;
          if (!hitField || weight > FIELD_WEIGHTS[hitField]) hitField = f;
        }
        if (!weightedTf) return { val: 0, field: null };
        const sat = (weightedTf * (K1 + 1)) / (weightedTf + K1);
        return { val: index.idf(t) * sat * discount, field: hitField };
      };

      let best = { val: 0, field: null };
      let isDirectStrong = false;
      for (const f of forms) {
        const s = scoreTerm(f, 1.0);
        if (s.val > best.val) best = s;
        if (nameOrLabelSet.has(f)) isDirectStrong = true;
      }
      for (const a of aliases) {
        const s = scoreTerm(a, 0.55);
        if (s.val > best.val) best = s;
        if (!strict && nameOrLabelSet.has(a)) isDirectStrong = true;
      }

      if (best.val > 0) {
        bm25 += best.val;
        matchedTerms.push(`${term}(${best.field || 'alias'})`);
      }
      if (isDirectStrong) strongHits++;
    }

    // Small phrase bonus when an exact category phrase appears ("landing page", "pitch deck").
    if (matchedPhrases.length) bm25 += Math.min(2.2, matchedPhrases.length * 1.4);

    // Gate before boosting: prevent long irrelevant text from hitting single words by chance.
    const share = strongHits / unique.length;
    const named = !strict && field && skill.name?.length >= 5 && queryRawSet.has(stem(skill.name.toLowerCase()));
    const clear = named ||
      matchedPhrases.length > 0 ||
      (strict
        ? strongHits >= 2 && share >= 0.15
        : strongHits >= 1 &&
          (share >= 0.1 || matchedTerms.length >= 3) &&
          (unique.length < 3 ||
            matchedTerms.length >= 2 ||
            unique.some((w) => (SPECIFIC_TECH.has(w) || SPECIFIC_TECH_STEMS.has(w)) && nameOrLabelSet.has(w))));
    const floor = strict ? FLOOR_STRICT : FLOOR;
    if (!clear || bm25 < floor) continue;

    // Optional local project stack boost (capped at +15%).
    let stackHits = 0;
    for (const s of stackSet) {
      if (ownSet.has(s) || ownRaw.has(s)) stackHits++;
    }
    const stackBoost = stackHits ? 1 + Math.min(0.15, stackHits * 0.05) : 1;
    const conflict = conflictFactor(entry, queryRawSet);
    const usable = skill.flags?.includes('needs-key') ? 0.7 : 1;
    const rank = bm25 * conflict * stackBoost * (0.6 + 0.4 * qualityScore(skill, stats)) * usable;
    const relevance = Math.min(1, (bm25 * conflict) / 6);

    const out = { skill, relevance, cached: Boolean(isCached(skill.id)), _rank: rank };
    if (explain) {
      out.reason = {
        bm25: Math.round(bm25 * 100) / 100,
        matchedTerms,
        matchedPhrases,
        suppressed: parsed.suppressed,
        conflict,
        stackBoost,
        needsKey: Boolean(skill.flags?.includes('needs-key')),
      };
    }
    hits.push(out);
  }

  return hits
    .sort((a, b) => b._rank - a._rank)
    .slice(0, maxOut)
    .map(({ _rank, ...rest }) => rest);
}

/**
 * The one token saver worth pairing with a task: first an explicit trigger, then a task-specific saver
 * whose own intent matches, then the general ones, the most specialised first. `usable` says whether
 * a saver may be brought at all (flags, installed tools).
 */
export function pickSaver(skills, text, inFields, usable = () => true) {
  const wanted = [inFields].flat();
  const parsed = parseClauses(text);
  const words = new Set(parsed.words);
  const hasWord = (w) => words.has(w);
  const saverKey = (s) => s.name || s.id?.split('/').pop() || '';

  // Inspect raw text (minus fenced code blocks) so explicit triggers like /caveman-commit,
  // /caveman-compress, and memory filenames like CLAUDE.md survive sanitizePrompt().
  const raw = String(text || '')
    .replace(/```[\s\S]*?(```|$)/g, ' ')
    .normalize('NFKC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\b(?:do not|don't|never) forget to\b/gi, ' ')
    .replace(/\b(?:(?:have )?no idea|not sure|not only|(?:don't|do not) (?:know|stop until)|without (?:a )?proxy|no filler)\b/gi, ' ');

  const rawClauses = raw
    .split(/(?:\.(?=\s|$)|[!?;,\n]+|\s+\b(?:but|instead|rather)\b\s+)/i)
    .map((c) => c.trim())
    .filter(Boolean);

  const posParts = [];
  const negParts = [];
  for (const clause of rawClauses) {
    const neg = NEGATION_RE.exec(clause);
    if (neg) {
      const before = clause.slice(0, neg.index).trim();
      const after = clause.slice(neg.index + neg[0].length).trim();
      if (before) posParts.push(before);
      if (after) negParts.push(after);
    } else {
      posParts.push(clause);
    }
  }
  const posText = posParts.join(' ; ');
  const negText = negParts.join(' ; ');

  // Never pair context-compressing savers when the prompt forbids compression or asks for full/lossless detail.
  const noLossContext =
    /\b(?:no|not|without|avoid|skip|never|don't|do not)\s+(?:any\s+)?(?:compress\w*|compact\w*|summariz\w*|summaris\w*|truncat\w*|trim(?:ming)?|shorten\w*|condens\w*|abbreviat\w*|omit(?:ting)?|drop(?:ping)?)\b/i.test(raw) ||
    /\b(?:don't|do not|never|without|no)\s+(?:los(?:e|ing)|miss(?:ing)?|skip(?:ping)?|drop(?:ping)?)\s+(?:any\s+)?(?:important\s+)?(?:detail|details|context|info|information|error|errors|line|lines|warning|warnings|finding|findings|stack\s*trace|instructions?)\b/i.test(raw) ||
    /\b(?:verbatim|uncompressed|untruncated|unabridged|lossless|no\s+omissions?|nothing\s+omitted)\b/i.test(raw) ||
    /\b(?:full|entire|complete|raw|unfiltered)\s+(?:output|log|logs|diff|payload|response|context|transcript|trace|stack\s*trace|file|details?)\b/i.test(raw) ||
    /\b(?:in\s+full|every\s+(?:single\s+)?(?:line|detail|item|entry|row|finding)|all\s+(?:lines|details|stack\s*traces))\b/i.test(raw);

  const stopCaveman = /\b(?:stop\s+caveman|normal\s+mode|no\s+caveman|not\s+terse|(?:don't|do not)\s+be\s+terse)\b/i.test(raw);
  const noTerse = stopCaveman || noLossContext;

  const mentionsSecretFile = /(?:^|[\s"'`(/\\])(?:\.env(?:\.\w+)?|\.netrc|credentials(?:\.\w+)?|secrets?(?:\.\w+)?|id_rsa|id_ed25519)(?=$|[\s"'`),.!?:;])/i.test(raw);

  const escapeRe = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const hasName = (src, pattern) => new RegExp(`(?:^|[\\s"'\`(])${pattern}(?=$|[\\s"'\`),.!?:;])`, 'i').test(src);

  const EXPLICIT_TRIGGERS = {
    __proto__: null,
    'caveman-compress': '\\/?caveman-compress',
    'caveman-commit': '(?:\\/?caveman-commit|\\/commit)',
    'caveman-review': '\\/?caveman-review',
    headroom: '(?:\\/headroom|(?:use|with|run|apply|enable)\\s+headroom|headroom\\s+skill)',
    caveman: '(?:\\/caveman|caveman\\s+mode|talk\\s+like\\s+caveman|(?:use|with)\\s+caveman)',
    ponytail: '(?:\\/ponytail|ponytail\\s+mode|(?:use|with)\\s+ponytail)',
  };

  const COMPRESSORS = new Set(['headroom', 'caveman-compress']);
  const TERSE = new Set(['caveman', 'caveman-review', 'caveman-commit', 'ponytail']);
  const GATED = new Set(['headroom', 'caveman-compress', 'caveman-commit']);

  const headroomAction = (() => {
    const toolOutput = /\b(?:output|outputs|payload|payloads|json|logs?|pytest|grep|ripgrep|search\s+results?|tool\s+results?|tool\s+outputs?|conversation(?:\s+history)?|diffs?|source\s+file)\b/i.test(posText);
    const compressAction = /\b(?:compress|compact|trim|shrink|condense|summarize|summarise)\b/i.test(posText);
    const tooLong = /\b(?:this|output|log|logs|payload|json|grep|ripgrep|diff|results?)\s+(?:is|are)\s+too\s+long\b/i.test(posText);
    return tooLong || (compressAction && toolOutput);
  })();
  const headroomPressure = /\b(?:context\s+(?:is\s+)?(?:full|limit|window|budget|compression)|running\s+out\s+of\s+context|out\s+of\s+context|token\s+(?:budget|cost|compression|saving|optimization)|too\s+many\s+tokens|reduce\s+tokens|save\s+tokens|fewer\s+tokens)\b/i.test(posText);

  const compressMemory = (() => {
    if (mentionsSecretFile) return false;
    const verb = /\b(?:compress|compact|shrink|minify|condense)\b/i.test(posText);
    const target = /(?:^|[\s"'`(/\\])(?:claude\.md|agents\.md|memory\.md|todo\.md)(?=$|[\s"'`),.!?:;])|\b(?:memory\s+files?|todo\s+lists?|preferences\s+files?|instructions?\s+files?)\b/i.test(posText);
    return verb && target;
  })();

  const commitIntent = /\b(?:commit\s+(?:message|msg)|(?:write|draft|generate|craft|make)\s+(?:a\s+|an\s+|the\s+)?(?:git\s+|terse\s+|short\s+)?commit|conventional\s+commits?)\b/i.test(posText);

  const tierOf = (s) => {
    const id = saverKey(s);
    if (COMPRESSORS.has(id) && noLossContext) return 0;
    if (id === 'caveman-compress' && mentionsSecretFile) return 0;
    if (TERSE.has(id) && noTerse) return 0;
    if (id.startsWith('caveman') && stopCaveman) return 0;

    const explicitPat = EXPLICIT_TRIGGERS[id];
    const isNegated =
      (id && hasName(negText, `\\/?${escapeRe(id)}`)) ||
      (explicitPat && hasName(negText, explicitPat) && !hasName(posText, explicitPat));
    if (isNegated) return 0;

    if (explicitPat && hasName(posText, explicitPat)) return 4;
    if (id === 'caveman-compress') return compressMemory ? 3 : 0;
    if (id === 'caveman-commit') return commitIntent ? 3 : 0;
    if (id === 'headroom') return headroomAction ? 3 : headroomPressure ? 2 : 0;

    if (s.saver.when) {
      const hit = s.saver.when.some((phrase) => {
        const cw = contentWords(phrase);
        return cw.length > 0 && cw.every(hasWord);
      });
      return hit ? 2 : 0;
    }
    return GATED.has(id) ? 0 : 1;
  };

  return skills
    .filter((s) => s.saver && s.saver.pair !== false && s.fields?.some((f) => wanted.includes(f)) && usable(s))
    .map((s) => ({ s, tier: tierOf(s) }))
    .filter(({ tier }) => tier > 0)
    .sort((a, b) => b.tier - a.tier || (a.s.fields?.length || 0) - (b.s.fields?.length || 0) || (b.s.score || 0) - (a.s.score || 0))[0]?.s;
}

/**
 * Shared prompt suggestion entrypoint used by both `src/hook.js` and the Dashboard Prompt Tester.
 */
export function suggestPrompt(prompt, { index, field, stack = [], stats = {}, isCached = () => false, limit = 3 } = {}) {
  const raw = String(prompt || '').trim();
  if (!raw) return { skippedReason: 'Empty prompt', sanitized: '', stack, hits: [] };
  if (/^[/<[]/.test(raw.replace(/^(?:\[(?:Image|Pasted text) #\d+[^\]]*\]\s*)+/i, ''))) return { skippedReason: 'Slash command or harness notice', sanitized: '', stack, hits: [] };
  const sanitized = sanitizePrompt(raw);
  const wordCount = sanitized ? sanitized.split(/\s+/).length : 0;
  if (wordCount < 5) return { skippedReason: `Too short (${wordCount} words; hook needs 5+)`, sanitized, stack, hits: [] };

  let hits = searchIndex(index, sanitized, { field, stack, stats, isCached, limit, strict: true, explain: true });
  if (field && !hits.length) {
    hits = searchIndex(index, sanitized, { stack, stats, isCached, limit, strict: true, explain: true });
  }
  return {
    skippedReason: hits.length ? null : 'No skill cleared the confidence threshold',
    sanitized,
    stack,
    hits,
  };
}

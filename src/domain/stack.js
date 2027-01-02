// Local project stack detection from common manifest files.
// Read-only filesystem inspection; ignores malformed files gracefully.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DEP_TO_TAG = [
  [/^next$/, 'nextjs', 'app'],
  [/^react$/, 'react', 'app'],
  [/^vue$/, 'vue', 'app'],
  [/^nuxt$/, 'nuxt', 'app'],
  [/^svelte$/, 'svelte', 'app'],
  [/^@sveltejs\/kit$/, 'sveltekit', 'app'],
  [/^astro$/, 'astro', 'web'],
  [/^tailwindcss$/, 'tailwind', 'web'],
  [/^gsap$/, 'gsap', 'web'],
  [/^(framer-motion|motion)$/, 'framer-motion', 'web'],
  [/^@radix-ui\//, 'radix', 'web'],
  [/^shadcn/, 'shadcn', 'web'],
  [/^three$/, 'threejs', '3d'],
  [/^@react-three\//, 'threejs', '3d'],
  [/^pixi\.js$/, 'pixijs', '3d'],
  [/^remotion$/, 'remotion', 'video'],
  [/^@remotion\//, 'remotion', 'video'],
  [/^@hyperframes\//, 'hyperframes', 'video'],
  [/^hyperframes$/, 'hyperframes', 'video'],
  [/^expo$/, 'expo', 'app'],
  [/^react-native$/, 'react-native', 'app'],
  [/^@supabase\//, 'supabase', 'app'],
  [/^(prisma|@prisma\/client)$/, 'prisma', 'app'],
  [/^drizzle-orm$/, 'drizzle', 'app'],
  [/^(pg|postgres)$/, 'postgres', 'app'],
  [/^(playwright|@playwright\/test)$/, 'playwright', 'quality'],
  [/^(vitest|jest)$/, 'testing', 'quality'],
  [/^(express|fastify|hono)$/, 'nodejs', 'app'],
  [/^@modelcontextprotocol\/sdk$/, 'mcp', 'app'],
  [/^(d3|chart\.js|recharts|echarts|vega-lite)$/, 'dataviz', 'data'],
];

const PY_DEP_TO_TAG = [
  [/^fastapi\b/i, 'fastapi', 'app'],
  [/^django\b/i, 'django', 'app'],
  [/^flask\b/i, 'flask', 'app'],
  [/^pandas\b/i, 'pandas', 'data'],
  [/^polars\b/i, 'polars', 'data'],
  [/^duckdb\b/i, 'duckdb', 'data'],
  [/^(torch|pytorch)\b/i, 'pytorch', 'data'],
  [/^(scikit-learn|sklearn|xgboost|lightgbm)\b/i, 'ml', 'data'],
  [/^(matplotlib|seaborn|plotly|altair)\b/i, 'dataviz', 'data'],
  [/^streamlit\b/i, 'streamlit', 'data'],
  [/^pytest\b/i, 'pytest', 'quality'],
  [/^manim\b/i, 'manim', 'video'],
  [/^sqlalchemy\b/i, 'sql', 'app'],
  [/^langchain\b/i, 'ai-agents', 'app'],
];

function safeRead(file) {
  try {
    return readFileSync(file, 'utf8').slice(0, 256 * 1024);
  } catch {
    return null;
  }
}

function addFieldVote(votes, field, weight = 1) {
  if (!field) return;
  votes.set(field, (votes.get(field) || 0) + weight);
}

/**
 * Detects project stack tags and suggested primary Maze field from common config files.
 * Never executes code or throws on malformed manifests.
 */
export function detectStack(dir) {
  const tags = new Set();
  const fieldVotes = new Map();
  const sources = [];
  if (!dir || !existsSync(dir)) return { tags: [], suggestedField: null, sources: [] };

  const pkgText = safeRead(join(dir, 'package.json'));
  if (pkgText) {
    try {
      const pkg = JSON.parse(pkgText);
      const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies });
      if (deps.length) sources.push('package.json');
      for (const dep of deps) {
        for (const [re, tag, field] of DEP_TO_TAG) {
          if (re.test(dep)) {
            tags.add(tag);
            addFieldVote(fieldVotes, field, tag === 'remotion' || tag === 'threejs' || tag === 'hyperframes' ? 3 : 1);
          }
        }
      }
    } catch {}
  }

  if (existsSync(join(dir, 'tsconfig.json'))) {
    tags.add('typescript');
    sources.push('tsconfig.json');
  }

  const pyproject = safeRead(join(dir, 'pyproject.toml'));
  if (pyproject) {
    sources.push('pyproject.toml');
    tags.add('python');
    // Lightweight line-based scan inside dependency arrays without a full TOML parser.
    for (const m of pyproject.matchAll(/["']([A-Za-z0-9_.-]+)(?:\[[^\]]*\])?(?:[<>=!~][^"']*)?["']/g)) {
      const name = m[1];
      for (const [re, tag, field] of PY_DEP_TO_TAG) {
        if (re.test(name)) {
          tags.add(tag);
          addFieldVote(fieldVotes, field, 2);
        }
      }
    }
  }

  const reqs = safeRead(join(dir, 'requirements.txt'));
  if (reqs) {
    sources.push('requirements.txt');
    tags.add('python');
    for (const rawLine of reqs.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#') || line.startsWith('-')) continue;
      const name = line.split(/[<>=!~[;\s]/)[0];
      for (const [re, tag, field] of PY_DEP_TO_TAG) {
        if (re.test(name)) {
          tags.add(tag);
          addFieldVote(fieldVotes, field, 2);
        }
      }
    }
  }

  if (existsSync(join(dir, 'Cargo.toml'))) {
    tags.add('rust');
    sources.push('Cargo.toml');
    addFieldVote(fieldVotes, 'app', 1);
  }
  if (existsSync(join(dir, 'go.mod'))) {
    tags.add('go');
    sources.push('go.mod');
    addFieldVote(fieldVotes, 'app', 1);
  }
  const pubspec = safeRead(join(dir, 'pubspec.yaml'));
  if (pubspec) {
    sources.push('pubspec.yaml');
    if (/\bflutter\s*:/i.test(pubspec)) {
      tags.add('flutter');
      tags.add('dart');
      addFieldVote(fieldVotes, 'app', 3);
    }
  }
  if (existsSync(join(dir, 'project.godot'))) {
    tags.add('godot');
    sources.push('project.godot');
    addFieldVote(fieldVotes, '3d', 3);
  }
  if (existsSync(join(dir, 'ProjectSettings', 'ProjectVersion.txt'))) {
    tags.add('unity');
    sources.push('ProjectSettings/ProjectVersion.txt');
    addFieldVote(fieldVotes, '3d', 3);
  }
  try {
    const entries = readdirSync(dir);
    if (entries.some((f) => /\.blend$/i.test(f))) {
      tags.add('blender');
      sources.push('*.blend');
      addFieldVote(fieldVotes, '3d', 3);
    }
    if (entries.some((f) => /\.scad$/i.test(f))) {
      tags.add('openscad');
      sources.push('*.scad');
      addFieldVote(fieldVotes, '3d', 3);
    }
  } catch {}
  if (existsSync(join(dir, 'Dockerfile')) || existsSync(join(dir, 'docker-compose.yml')) || existsSync(join(dir, 'compose.yaml'))) {
    tags.add('docker');
    sources.push('Docker');
  }

  const ranked = [...fieldVotes.entries()].sort((a, b) => b[1] - a[1]);
  return { tags: [...tags], suggestedField: ranked[0]?.[0] || null, sources };
}

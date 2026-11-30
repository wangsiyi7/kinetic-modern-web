#!/usr/bin/env node
/**
 * Kinetic Modern Web — Code-Level Diagnostic & Review Gate (v1.2.0)
 *
 * Zero-dependency static analyzer for HTML/CSS/SCSS/JS/TS/JSX/TSX/Vue/Svelte files.
 * Inspired by GoogleChrome/modern-web-guidance (keepWhen rubrics) and
 * vercel-labs/agent-skills web-design-guidelines (terse file:line diagnostics).
 *
 * Usage:
 *   node scripts/audit-ui.mjs <file-or-dir> [--json] [--strict] [--with-mwg]
 *
 * Suppress an intentional fallback on a line with: kmw-keep
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SKILL_ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(SKILL_ROOT, 'evolution', 'rules-registry.json');
const LEDGER_PATH = path.join(SKILL_ROOT, 'evolution', 'pitfalls-ledger.jsonl');

const SUPPORTED_EXTS = new Set([
  '.html', '.htm', '.css', '.scss', '.js', '.mjs', '.cjs',
  '.ts', '.tsx', '.jsx', '.vue', '.svelte',
]);
const IGNORE_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '.nuxt', '.svelte-kit', 'vendor', 'coverage',
]);

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const targets = args.filter((a) => !a.startsWith('--'));

if (targets.length === 0 || flags.has('--help') || flags.has('-h')) {
  console.log(`Usage: node scripts/audit-ui.mjs <file-or-dir> [--json] [--strict] [--with-mwg] [--record]

Options:
  --json      Emit machine-readable JSON diagnostics
  --strict    Exit with code 1 on warnings as well as errors
  --with-mwg  Also run modern-web-guidance legacy-scan (if cached)
  --record    Append anonymized finding hits to evolution/pitfalls-ledger.jsonl`);
  process.exit(0);
}

const asJson = flags.has('--json');
const strict = flags.has('--strict');
const withMwg = flags.has('--with-mwg');
const recordLedger = flags.has('--record');

function collectFiles(entryPath, out = []) {
  const abs = path.resolve(entryPath);
  if (!fs.existsSync(abs)) {
    throw new Error(`Target path not found: ${entryPath}`);
  }
  const stat = fs.statSync(abs);
  if (stat.isFile()) {
    if (SUPPORTED_EXTS.has(path.extname(abs).toLowerCase())) {
      out.push(abs);
    }
    return out;
  }
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const child = path.join(abs, entry.name);
    if (entry.isDirectory()) {
      collectFiles(child, out);
    } else if (SUPPORTED_EXTS.has(path.extname(entry.name).toLowerCase())) {
      out.push(child);
    }
  }
  return out;
}

const LINE_RULES = [
  {
    id: 'KMW-COLOR-001',
    severity: 'warn',
    category: 'Anti-Boring',
    scope: 'css',
    exts: ['.css', '.scss', '.html', '.vue', '.svelte'],
    regex: /\b(?:background(?:-color)?|color)\s*:\s*(?:#fff(?:fff)?|#000(?:000)?|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\)|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))\b/i,
    message: 'Raw pure #FFF/#000 detected in surface or ink declaration',
    fix: 'Use tinted 3-tier oklch() semantic tokens (--s-bg-canvas / --s-ink-primary)',
  },
  {
    id: 'KMW-CSS-001',
    severity: 'error',
    category: 'CSS Validity',
    scope: 'css',
    exts: ['.css', '.scss', '.html', '.vue', '.svelte'],
    regex: /\b(?:margin|padding)-(?:block|inline)-(?:top|bottom|left|right)\b/i,
    message: 'Invalid CSS logical property (mixed logical axis with physical side)',
    fix: 'Use -start / -end (e.g., margin-block-start, padding-inline-end)',
  },
  {
    id: 'KMW-ACCORDION-001',
    severity: 'warn',
    category: 'Modern Platform',
    scope: 'css',
    exts: ['.css', '.scss', '.html', '.vue', '.svelte'],
    regex: /\bmax-(?:height|block-size)\s*:\s*(?:999\d|1000\d)px\b/i,
    message: 'Legacy max-height: 9999px accordion hack distorts easing curves',
    fix: 'Use interpolate-size: allow-keywords + details::details-content or grid-template-rows: 0fr -> 1fr',
  },
  {
    id: 'KMW-FORM-001',
    severity: 'warn',
    category: 'Forms & UX',
    scope: 'css',
    exts: ['.css', '.scss', '.html', '.vue', '.svelte'],
    regex: /(?<!user-):invalid\b/,
    message: 'Raw :invalid pseudo-class triggers premature errors before user interaction',
    fix: 'Replace :invalid with :user-invalid',
  },
  {
    id: 'KMW-FORM-002',
    severity: 'warn',
    category: 'INP / Forms',
    scope: 'js',
    exts: ['.js', '.mjs', '.ts', '.tsx', '.jsx', '.html', '.vue', '.svelte'],
    regex: /\.style\.height\s*=\s*[^;\n]*scrollHeight\b/,
    message: 'JS scrollHeight resize on input causes forced synchronous layout (hurts INP)',
    fix: 'Use CSS field-sizing: content (keep JS only inside @supports not fallback)',
  },
  {
    id: 'KMW-IME-001',
    severity: 'error',
    category: 'CJK IME Safety',
    scope: 'js',
    exts: ['.js', '.mjs', '.ts', '.tsx', '.jsx', '.html', '.vue', '.svelte'],
    regex: /\.key\s*===?\s*['"]Enter['"]/,
    checkLine: (line, lines, idx) => {
      const windowText = lines.slice(Math.max(0, idx - 2), Math.min(lines.length, idx + 3)).join(' ');
      return !/isComposing|keyCode\s*!==?\s*229/.test(windowText);
    },
    message: 'Enter key handler lacks CJK IME composition guard (breaks Pinyin/Kana selection)',
    fix: 'Add && !e.isComposing && e.keyCode !== 229 before submitting',
  },
  {
    id: 'KMW-OVERLAY-001',
    severity: 'warn',
    category: 'Modern Platform',
    scope: 'css',
    exts: ['.css', '.scss', '.html', '.vue', '.svelte'],
    regex: /\bz-index\s*:\s*999\d+\b/,
    message: 'Excessive z-index (9999+) suggests legacy overlay stacking instead of native top-layer',
    fix: 'Prefer native <dialog closedby="any"> (.showModal()) or popover="auto"',
  },
  {
    id: 'KMW-EMOJI-001',
    severity: 'warn',
    category: 'Anti-Boring',
    scope: 'markup',
    exts: ['.html', '.jsx', '.tsx', '.vue', '.svelte'],
    regex: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u,
    message: 'Decorative emoji detected in UI markup',
    fix: 'Replace UI chrome emojis with 1.5px-stroke inline <svg> or 01 / 02 tabular indices',
  },
];

function loadEvolvedRules() {
  if (!fs.existsSync(REGISTRY_PATH)) return [];
  try {
    const raw = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
    return (raw.rules || []).map((r) => ({
      id: r.id,
      severity: r.severity || 'warn',
      category: r.category || 'Evolved',
      scope: r.scope || 'css',
      exts: Array.isArray(r.exts) ? r.exts : ['.css', '.scss', '.html', '.vue', '.svelte'],
      regex: new RegExp(r.pattern, r.flags || 'i'),
      message: r.message,
      fix: r.fix,
    }));
  } catch {
    return [];
  }
}

const EVOLVED_RULES = loadEvolvedRules();
const ACTIVE_LINE_RULES = [
  ...LINE_RULES,
  ...EVOLVED_RULES.filter((er) => !LINE_RULES.some((lr) => lr.id === er.id)),
];

function auditFile(filePath, baseCwd) {
  const ext = path.extname(filePath).toLowerCase();
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);
  const rel = path.relative(baseCwd, filePath).replace(/\\/g, '/');
  const findings = [];
  const isMarkupDoc = ['.html', '.htm', '.vue', '.svelte'].includes(ext);

  let inStyle = false;
  let inScript = false;

  // Line-level rules with <style>/<script> block awareness for HTML/Vue/Svelte
  lines.forEach((line, idx) => {
    const openedStyle = isMarkupDoc && /<style\b/i.test(line);
    const closedStyle = isMarkupDoc && /<\/style>/i.test(line);
    const openedScript = isMarkupDoc && /<script\b/i.test(line);
    const closedScript = isMarkupDoc && /<\/script>/i.test(line);

    const activeStyle = !isMarkupDoc || inStyle || openedStyle || /\bstyle\s*=\s*["']/i.test(line);
    const activeScript = !isMarkupDoc || inScript || openedScript || /\bon[a-z]+\s*=\s*["']/i.test(line);

    if (!/kmw-keep/i.test(line)) {
      for (const rule of ACTIVE_LINE_RULES) {
        if (!rule.exts.includes(ext)) continue;
        if (isMarkupDoc && rule.scope === 'css' && !activeStyle) continue;
        if (isMarkupDoc && rule.scope === 'js' && !activeScript) continue;
        if (!rule.regex.test(line)) continue;
        if (rule.checkLine && !rule.checkLine(line, lines, idx)) continue;
        findings.push({
          file: rel,
          line: idx + 1,
          severity: rule.severity,
          ruleId: rule.id,
          category: rule.category,
          message: rule.message,
          fix: rule.fix,
        });
      }
    }

    if (openedStyle && !closedStyle) inStyle = true;
    else if (closedStyle) inStyle = false;
    if (openedScript && !closedScript) inScript = true;
    else if (closedScript) inScript = false;
  });

  // File-level progressive enhancement & accessibility checks
  const hasCss = ['.css', '.scss', '.html', '.vue', '.svelte'].includes(ext);
  if (hasCss && !/kmw-keep-file/i.test(content)) {
    if (/animation-timeline\s*:/i.test(content) && !/@supports\s*\(\s*animation-timeline\s*:/i.test(content)) {
      findings.push({
        file: rel,
        line: 1,
        severity: 'error',
        ruleId: 'KMW-COMPAT-001',
        category: 'Progressive Enhancement',
        message: 'animation-timeline used without @supports (animation-timeline: ...) guard',
        fix: 'Wrap scroll()/view() animations inside @supports (animation-timeline: view()) or scroll()',
      });
    }

    if (/(?:position-anchor|position-area)\s*:/i.test(content) && !/@supports\s*\([^)]*(?:position-anchor|anchor-name)/i.test(content)) {
      findings.push({
        file: rel,
        line: 1,
        severity: 'warn',
        ruleId: 'KMW-COMPAT-002',
        category: 'Progressive Enhancement',
        message: 'CSS Anchor Positioning used without @supports guard',
        fix: 'Guard position-anchor / position-area inside @supports (position-anchor: --x)',
      });
    }

    if (/(?:@keyframes|animation\s*:|transition\s*:)/i.test(content) &&
        ext === '.css' &&
        !/prefers-reduced-motion/i.test(content)) {
      findings.push({
        file: rel,
        line: 1,
        severity: 'warn',
        ruleId: 'KMW-A11Y-001',
        category: 'Accessibility',
        message: 'Stylesheet defines motion without @media (prefers-reduced-motion) guard',
        fix: 'Add @media (prefers-reduced-motion: reduce) to disable or collapse non-essential motion',
      });
    }
  }

  return findings;
}

function runMwgLegacyScan(targetPath) {
  const localAppData = process.env.LOCALAPPDATA;
  const xdgCache = process.env.XDG_CACHE_HOME || (process.env.HOME ? path.join(process.env.HOME, '.cache') : '');
  const binName = process.platform === 'win32' ? 'modern-web-guidance.cmd' : 'modern-web-guidance';
  const candidates = [
    localAppData ? path.join(localAppData, 'modern-web-guidance', 'node_modules', '.bin', binName) : '',
    xdgCache ? path.join(xdgCache, 'modern-web-guidance', 'node_modules', '.bin', binName) : '',
  ].filter(Boolean);

  const bin = candidates.find((c) => fs.existsSync(c));
  if (!bin) {
    return { available: false, note: 'modern-web-guidance cache not found; skipped legacy-scan.' };
  }
  const res = spawnSync(bin, ['legacy-scan', targetPath, '--json'], {
    encoding: 'utf8',
    env: { ...process.env, DISABLE_TELEMETRY: '1' },
    shell: process.platform === 'win32',
  });
  return {
    available: true,
    exitCode: res.status,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
  };
}

const baseCwd = process.cwd();
const allFiles = [];
for (const t of targets) {
  collectFiles(t, allFiles);
}

const allFindings = [];
for (const file of allFiles) {
  allFindings.push(...auditFile(file, baseCwd));
}

const errors = allFindings.filter((f) => f.severity === 'error');
const warnings = allFindings.filter((f) => f.severity === 'warn');
const mwgScan = withMwg ? runMwgLegacyScan(targets[0]) : null;

if (recordLedger && allFindings.length > 0 && fs.existsSync(path.dirname(LEDGER_PATH))) {
  const now = new Date().toISOString();
  const linesToAppend = allFindings.map((f) => JSON.stringify({
    timestamp: now,
    ruleId: f.ruleId,
    category: f.category,
    severity: f.severity,
    note: `Recorded by audit-ui.mjs (${path.extname(f.file) || 'unknown'})`,
  })).join('\n') + '\n';
  fs.appendFileSync(LEDGER_PATH, linesToAppend, 'utf8');
}

if (asJson) {
  console.log(JSON.stringify({
    tool: 'kinetic-modern-web/audit-ui',
    version: '1.3.0',
    activeRules: ACTIVE_LINE_RULES.length + 3,
    evolvedRulesLoaded: EVOLVED_RULES.length,
    filesScanned: allFiles.length,
    summary: { errors: errors.length, warnings: warnings.length },
    findings: allFindings,
    mwgLegacyScan: mwgScan,
  }, null, 2));
} else {
  console.log(`[kinetic-modern-web audit v1.3] Scanned ${allFiles.length} file(s) with ${ACTIVE_LINE_RULES.length + 3} rules (${EVOLVED_RULES.length} evolved): ${errors.length} error(s), ${warnings.length} warning(s)`);
  for (const f of allFindings) {
    const tag = f.severity.toUpperCase().padEnd(5, ' ');
    console.log(`  [${tag}] [${f.ruleId}] ${f.file}:${f.line} — ${f.message}`);
    console.log(`          Fix: ${f.fix}`);
  }
  if (allFindings.length === 0) {
    console.log('  [PASS] All deterministic code-level checks passed.');
  }
  if (mwgScan) {
    console.log(`\n[modern-web-guidance legacy-scan] ${mwgScan.available ? `exit=${mwgScan.exitCode}` : mwgScan.note}`);
    if (mwgScan.stdout) console.log(mwgScan.stdout);
  }
}

if (errors.length > 0 || (strict && warnings.length > 0)) {
  process.exit(1);
}

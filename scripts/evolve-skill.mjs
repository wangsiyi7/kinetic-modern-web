#!/usr/bin/env node
/**
 * Kinetic Modern Web — Self-Evolution & Regression Engine (v1.3.0)
 *
 * Commands:
 *   node scripts/evolve-skill.mjs test           Run golden regression fixtures + registry & link validation
 *   node scripts/evolve-skill.mjs report         Summarize pitfalls ledger, rule inventory & upstream state
 *   node scripts/evolve-skill.mjs check-upstream Compare local pinned MWG version vs npm latest
 *   node scripts/evolve-skill.mjs promote \
 *     --id KMW-XXX-001 --severity warn --category "Modern Platform" \
 *     --scope css --exts ".css,.html" --pattern "<regex>" \
 *     --message "<issue>" --fix "<fix>" [--source "<origin>"]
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
const UPSTREAM_PATH = path.join(SKILL_ROOT, 'evolution', 'upstream-state.json');
const AUDIT_SCRIPT = path.join(SKILL_ROOT, 'scripts', 'audit-ui.mjs');

const [cmd, ...rest] = process.argv.slice(2);

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function parseFlags(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const k = argv[i].slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      out[k] = v;
    }
  }
  return out;
}

function runAuditJson(targetPath) {
  const res = spawnSync(process.execPath, [AUDIT_SCRIPT, targetPath, '--json'], {
    encoding: 'utf8',
    cwd: SKILL_ROOT,
  });
  const parsed = JSON.parse(res.stdout);
  return { exitCode: res.status, data: parsed };
}

function cmdTest() {
  let failed = false;
  const pass = (msg) => console.log(`[PASS] ${msg}`);
  const fail = (msg) => { console.error(`[FAIL] ${msg}`); failed = true; };

  // 1. Validate rules-registry.json schema & regex compilation
  const registry = readJson(REGISTRY_PATH);
  const seenIds = new Set();
  for (const r of registry.rules || []) {
    if (!r.id || !r.pattern || !r.message || !r.fix || !r.severity || !r.scope) {
      fail(`Registry rule missing required fields: ${JSON.stringify(r)}`);
      continue;
    }
    if (seenIds.has(r.id)) fail(`Duplicate rule id in registry: ${r.id}`);
    seenIds.add(r.id);
    try {
      new RegExp(r.pattern, r.flags || '');
    } catch (e) {
      fail(`Invalid regex in rule ${r.id}: ${e.message}`);
    }
  }
  if (!failed) pass(`Registry valid (${(registry.rules || []).length} evolved rule(s), all regexes compile).`);

  // 2. Clean fixture must pass with 0 errors and 0 warnings
  const cleanRes = runAuditJson(path.join(SKILL_ROOT, 'evolution', 'fixtures', 'clean-pass.html'));
  if (cleanRes.exitCode === 0 && cleanRes.data.summary.errors === 0 && cleanRes.data.summary.warnings === 0) {
    pass('Clean fixture passed with 0 errors, 0 warnings (zero false positives).');
  } else {
    fail(`Clean fixture produced unexpected findings: ${JSON.stringify(cleanRes.data.findings)}`);
  }

  // 3. Anti-pattern fixture must trigger all expected built-in + evolved rules
  const badRes = runAuditJson(path.join(SKILL_ROOT, 'evolution', 'fixtures', 'anti-patterns-fail.html'));
  const hitIds = new Set(badRes.data.findings.map((f) => f.ruleId));
  const expectedIds = [
    'KMW-COLOR-001', 'KMW-CSS-001', 'KMW-ACCORDION-001', 'KMW-FORM-001',
    'KMW-FORM-002', 'KMW-IME-001', 'KMW-OVERLAY-001', 'KMW-EMOJI-001',
    'KMW-COMPAT-001', 'KMW-VIEWPORT-001', 'KMW-A11Y-002', 'KMW-PERF-001',
  ];
  const missing = expectedIds.filter((id) => !hitIds.has(id));
  if (badRes.exitCode === 1 && missing.length === 0) {
    pass(`Anti-pattern fixture triggered all ${expectedIds.length} expected rules cleanly.`);
  } else {
    fail(`Anti-pattern fixture missed rules: ${missing.join(', ')} (hits: ${[...hitIds].join(', ')})`);
  }

  // 4. Assets self-audit must remain clean
  const assetsRes = runAuditJson(path.join(SKILL_ROOT, 'assets'));
  if (assetsRes.exitCode === 0 && assetsRes.data.summary.errors === 0 && assetsRes.data.summary.warnings === 0) {
    pass('assets/ strict self-audit passed (0 errors, 0 warnings).');
  } else {
    fail(`assets/ self-audit reported findings: ${JSON.stringify(assetsRes.data.findings)}`);
  }

  // 5. Relative markdown links in SKILL.md must resolve
  const skillMd = fs.readFileSync(path.join(SKILL_ROOT, 'SKILL.md'), 'utf8');
  const links = [...new Set([...skillMd.matchAll(/\]\((\.\/[^)]+)\)/g)].map((m) => m[1]))];
  const broken = links.filter((rel) => !fs.existsSync(path.join(SKILL_ROOT, rel.slice(2))));
  if (broken.length === 0) {
    pass(`SKILL.md relative links valid (${links.length} link(s)).`);
  } else {
    fail(`Broken SKILL.md links: ${broken.join(', ')}`);
  }

  if (failed) process.exit(1);
}

function cmdReport() {
  const registry = readJson(REGISTRY_PATH);
  const upstream = readJson(UPSTREAM_PATH);
  const ledgerLines = fs.existsSync(LEDGER_PATH)
    ? fs.readFileSync(LEDGER_PATH, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l))
    : [];

  const counts = {};
  for (const entry of ledgerLines) {
    counts[entry.ruleId] = (counts[entry.ruleId] || 0) + 1;
  }
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);

  console.log('=== Kinetic Modern Web — Evolution Health Report ===');
  console.log(`Skill Version:            v${upstream.skillVersion}`);
  console.log(`Pinned MWG Version:       v${upstream.modernWebGuidanceVersion} (synced ${upstream.lastSyncedAt})`);
  console.log(`Active Rules:             ${upstream.builtInRuleCount} built-in + ${(registry.rules || []).length} evolved = ${upstream.builtInRuleCount + (registry.rules || []).length} total`);
  console.log(`Ledger Entries Recorded:  ${ledgerLines.length}`);
  if (ranked.length > 0) {
    console.log('\nTop Recorded Pitfalls:');
    for (const [id, count] of ranked.slice(0, 10)) {
      console.log(`  - ${id}: ${count} occurrence(s)`);
    }
  }
}

function cmdCheckUpstream() {
  const upstream = readJson(UPSTREAM_PATH);
  const res = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['view', 'modern-web-guidance', 'version'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });
  if (res.status !== 0) {
    console.error(`[WARN] Unable to query npm registry: ${(res.stderr || '').trim()}`);
    process.exit(0);
  }
  const latest = (res.stdout || '').trim();
  const drifted = latest && latest !== upstream.modernWebGuidanceVersion;
  console.log(JSON.stringify({
    pinned: upstream.modernWebGuidanceVersion,
    latest,
    drifted,
    action: drifted ? 'Run scripts/localize-and-install.ps1 (or .sh) and update evolution/upstream-state.json' : 'Up to date',
  }, null, 2));
}

function cmdPromote() {
  const opts = parseFlags(rest);
  const required = ['id', 'severity', 'category', 'scope', 'pattern', 'message', 'fix'];
  const missing = required.filter((k) => !opts[k]);
  if (missing.length > 0) {
    console.error(`Missing required options: ${missing.map((m) => `--${m}`).join(', ')}`);
    process.exit(1);
  }
  // Validate regex compilation
  new RegExp(opts.pattern, opts.flags || 'i');

  const registry = readJson(REGISTRY_PATH);
  if ((registry.rules || []).some((r) => r.id === opts.id)) {
    console.error(`Rule ${opts.id} already exists in evolution/rules-registry.json`);
    process.exit(1);
  }

  const upstream = readJson(UPSTREAM_PATH);
  const newRule = {
    id: opts.id,
    severity: opts.severity,
    category: opts.category,
    scope: opts.scope,
    exts: (opts.exts || '.css,.scss,.html,.vue,.svelte').split(',').map((s) => s.trim()),
    pattern: opts.pattern,
    flags: opts.flags || 'i',
    message: opts.message,
    fix: opts.fix,
    addedIn: upstream.skillVersion,
    source: opts.source || 'promoted-from-session',
  };

  registry.rules.push(newRule);
  registry.updatedAt = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n', 'utf8');

  upstream.evolvedRuleCount = registry.rules.length;
  fs.writeFileSync(UPSTREAM_PATH, JSON.stringify(upstream, null, 2) + '\n', 'utf8');

  const logEntry = {
    timestamp: new Date().toISOString(),
    ruleId: newRule.id,
    category: newRule.category,
    severity: newRule.severity,
    note: `Promoted rule to rules-registry.json (${newRule.source})`,
  };
  fs.appendFileSync(LEDGER_PATH, JSON.stringify(logEntry) + '\n', 'utf8');

  console.log(`[PROMOTED] Added ${newRule.id} to evolution/rules-registry.json (total evolved: ${registry.rules.length}).`);
  console.log('Running regression test suite to verify zero regressions...');
  cmdTest();
}

switch (cmd) {
  case 'test':
    cmdTest();
    break;
  case 'report':
    cmdReport();
    break;
  case 'check-upstream':
    cmdCheckUpstream();
    break;
  case 'promote':
    cmdPromote();
    break;
  default:
    console.log('Usage: node scripts/evolve-skill.mjs <test | report | check-upstream | promote>');
    process.exit(cmd ? 1 : 0);
}

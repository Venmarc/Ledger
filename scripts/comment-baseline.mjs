import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();
const BASELINE = path.join(ROOT, "comment-baseline.json");
const EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const SKIP = new Set(["node_modules", ".git", ".next", "out", "build", "dist", "docs", "eslint-rules"]);
const DIRECTIVE_RE = /^(eslint-disable|eslint-enable|eslint\b|@ts-|#!|istanbul|prettier-ignore|webpackIgnore|serwist-ignore|workbox)/;
const ACCEPT = process.argv.includes("--accept");

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (EXTS.has(path.extname(e.name))) acc.push(p);
  }
  return acc;
}

function collect(rel) {
  const abs = path.join(ROOT, rel);
  const text = fs.readFileSync(abs, "utf8");
  const sf = ts.createSourceFile(abs, text, ts.ScriptTarget.Latest, true);
  const out = new Set();
  const addRange = (r) => {
    const raw = text.slice(r.pos, r.end);
    const value = raw.replace(/^\/\/+?/, "").replace(/^\/\*+/, "").replace(/\*+\/$/, "").trim();
    if (raw.startsWith("///") || raw.startsWith("#!") || DIRECTIVE_RE.test(value)) return;
    out.add(value.replace(/\s+/g, " ").trim());
  };
  (function visit(node) {
    const lead = ts.getLeadingCommentRanges(text, node.getFullStart());
    if (lead) lead.forEach(addRange);
    const trail = ts.getTrailingCommentRanges(text, node.end);
    if (trail) trail.forEach(addRange);
    for (const child of node.getChildren(sf)) visit(child);
  })(sf);
  let lastEnd = 0;
  (function fe(n) { lastEnd = Math.max(lastEnd, n.end); n.forEachChild(fe); })(sf);
  (ts.getLeadingCommentRanges(text, lastEnd) ?? []).forEach(addRange);
  return out;
}

const codeFiles = walk(ROOT);
const current = new Map();
for (const abs of codeFiles) current.set(path.relative(ROOT, abs).split(path.sep).join("/"), collect(path.relative(ROOT, abs)));

let baseline = {};
try { baseline = JSON.parse(fs.readFileSync(BASELINE, "utf8")); } catch {}

if (ACCEPT) {
  for (const [rel, texts] of current) {
    if (texts.size) baseline[rel] = [...texts];
  }
  fs.writeFileSync(BASELINE, JSON.stringify(baseline, null, 2) + "\n");
  const n = Object.values(baseline).reduce((a, b) => a + b.length, 0);
  console.log(`accepted ${n} grandfathered comments across ${Object.keys(baseline).length} files`);
} else {
  let removed = 0;
  for (const [rel, texts] of Object.entries(baseline)) {
    const live = current.get(rel);
    const kept = live ? texts.filter(t => live.has(t.replace(/\s+/g, " ").trim())) : [];
    if (kept.length !== texts.length) {
      removed += texts.length - kept.length;
      if (kept.length) baseline[rel] = kept;
      else delete baseline[rel];
    }
  }
  fs.writeFileSync(BASELINE, JSON.stringify(baseline, null, 2) + "\n");
  console.log(`pruned ${removed} stale baseline entries (baseline only ever shrinks without --accept)`);
}

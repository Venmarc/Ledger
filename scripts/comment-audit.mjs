import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();
const OUT_DIR = process.argv[2] ?? path.join(ROOT, ".superpowers", "comment-audit");
const EXTS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const SKIP = new Set(["node_modules", ".git", ".next", "out", "build", "dist", "docs"]);

function walk(dir, acc = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (EXTS.has(path.extname(e.name))) acc.push(p);
  }
  return acc;
}

function lineStarts(text) {
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) starts.push(i + 1);
  return starts;
}
function lineOf(starts, pos) {
  let lo = 0, hi = starts.length - 1;
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= pos) lo = mid; else hi = mid - 1; }
  return lo + 1;
}

const all = [];
for (const file of walk(ROOT)) {
  const text = fs.readFileSync(file, "utf8");
  const starts = lineStarts(text);
  const lines = text.split("\n");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : file.endsWith(".jsx") ? ts.ScriptKind.JSX :
    /\.(m|c)?js$/.test(file) ? ts.ScriptKind.JS : ts.ScriptKind.TS);
  const found = new Map();
  const add = (pos, end) => { if (pos < end && !found.has(pos)) found.set(pos, { start: pos, end }); };
  (function visit(node) {
    const lead = ts.getLeadingCommentRanges(text, node.getFullStart());
    if (lead) for (const r of lead) add(r.pos, r.end);
    const trail = ts.getTrailingCommentRanges(text, node.end);
    if (trail) for (const r of trail) add(r.pos, r.end);
    for (const child of node.getChildren(sf)) visit(child);
  })(sf);
  let lastEnd = 0;
  (function fe(n) { lastEnd = Math.max(lastEnd, n.end); n.forEachChild(fe); })(sf);
  const tail = ts.getLeadingCommentRanges(text, lastEnd);
  if (tail) for (const r of tail) add(r.pos, r.end);

  for (const c of found.values()) {
    const sl = lineOf(starts, c.start);
    const el = lineOf(starts, c.end - 1);
    const isBlock = text.slice(c.start, c.start + 2) === "/*";
    const body = isBlock
      ? text.slice(c.start, c.end).replace(/^\/\*+/, "").replace(/\*+\/$/, "").split("\n").map(l => l.replace(/^\s*\*?/, "")).join("\n").trim()
      : text.slice(c.start, c.end).replace(/^\/\/+?/, "").trim();
    const before = lines[sl - 1].slice(0, c.start - starts[sl - 1]);
    const ownLine = /^\s*$/.test(before) || /^\s*\{\s*$/.test(before);
    all.push({
      file: path.relative(ROOT, file),
      startLine: sl, endLine: el,
      kind: isBlock ? "block" : "line",
      ownLine,
      isDirective: /^(eslint-disable|eslint-enable|eslint\b|@ts-|#!\/|istanbul|prettier-ignore|webpackIgnore)/.test(body) || text.slice(c.start, c.start + 3) === "///",
      text: text.slice(c.start, c.end),
    });
  }
}

all.sort((a, b) => a.file < b.file ? -1 : a.file > b.file ? 1 : a.startLine - b.startLine);
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, "comments.json"), JSON.stringify(all, null, 1));

let md = `# Comment inventory — ${all.length} comments\n`;
let cur = null;
for (const c of all) {
  if (c.file !== cur) { cur = c.file; md += `\n## ${cur}\n`; }
  md += `\n- L${c.startLine}${c.endLine > c.startLine ? "-" + c.endLine : ""} [${c.kind}${c.ownLine ? ",own-line" : ",trailing"}${c.isDirective ? ",DIRECTIVE" : ""}]\n  ${c.text.replace(/\n/g, "\\n")}\n`;
}
fs.writeFileSync(path.join(OUT_DIR, "inventory.md"), md);
console.log(JSON.stringify({ comments: all.length, files: new Set(all.map(c => c.file)).size, out: OUT_DIR }));

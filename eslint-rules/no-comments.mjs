import fs from "node:fs";
import path from "node:path";

const DIRECTIVE_RE = /^(eslint-disable|eslint-enable|eslint\b|@ts-expect-error|@ts-ignore|@ts-nocheck|@ts-check|@license|@generated|#!|istanbul|prettier-ignore|webpackIgnore|serwist-ignore|workbox)/;

let baselineCache;
function loadBaseline(cwd) {
  if (baselineCache) return baselineCache;
  const p = path.join(cwd, "comment-baseline.json");
  try {
    baselineCache = JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    baselineCache = {};
  }
  if (typeof baselineCache !== "object" || baselineCache === null) baselineCache = {};
  return baselineCache;
}

function normalize(text) {
  return text.replace(/\s+/g, " ").trim();
}

function isDirective(raw, value) {
  if (raw.startsWith("///")) return true;
  if (raw.startsWith("#!")) return true;
  return DIRECTIVE_RE.test(value.trim());
}

const rule = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      noComments:
        "Comments are banned in this codebase (ledger/no-comments ratchet). Delete the comment, or move its rationale into docs/adr/ and delete it here. Grandfathered comments live in comment-baseline.json (shrink-only). Process: docs/superpowers/skills/delete-comment.",
    },
  },
  create(context) {
    const cwd = process.cwd();
    const baseline = loadBaseline(cwd);
    return {
      Program() {
        const rel = path
          .relative(cwd, context.filename)
          .split(path.sep)
          .join("/");
        const allowed = new Set((baseline[rel] ?? []).map(normalize));
        for (const comment of context.sourceCode.getAllComments()) {
          const raw =
            comment.type === "Block"
              ? "/*" + comment.value + "*/"
              : "//" + comment.value;
          if (isDirective(raw, comment.value)) continue;
          if (allowed.has(normalize(comment.value))) continue;
          context.report({ node: comment, messageId: "noComments" });
        }
      },
    };
  },
};

export default rule;

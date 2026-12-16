#!/usr/bin/env node
/**
 * Assemble standalone zero-CDN offline Design System Storybook HTML from Vite IIFE output.
 * Outputs: ../docs/design-system/index.html
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UI_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(UI_DIR, "dist-storybook");
const OUT_HTML = path.resolve(UI_DIR, "../docs/design-system/index.html");

const cssPath = path.join(DIST_DIR, "storybook.css");
const jsPath = path.join(DIST_DIR, "storybook.js");

if (!fs.existsSync(cssPath) || !fs.existsSync(jsPath)) {
  console.error("Missing Vite storybook build artifacts in ui/dist-storybook/.");
  process.exit(1);
}

let rawCss = fs.readFileSync(cssPath, "utf8");
let rawJs = fs.readFileSync(jsPath, "utf8");

rawCss = rawCss.replace(
  /font-family\s*:\s*var\(--default-mono-font-family\s*,[^)]+\)/gi,
  "font-family:var(--font-sans)",
);
rawCss = rawCss.replace(
  /--default-mono-font-family\s*:[^;}]+;?/gi,
  "--default-mono-font-family:var(--font-sans);",
);
rawCss = rawCss.replace(/--font-mono\s*:[^;}]+;?/gi, "");
rawCss = rawCss.replace(/box-shadow\s*:\s*none\s*;?/gi, "");
rawCss = rawCss.replace(/#0000\b/g, "transparent");
rawCss = rawCss.replace(/<\/style/gi, "<\\/style");
rawJs = rawJs.replace(/<\/script/gi, "<\\/script");

const cssNoComments = rawCss.replace(/\/\*[\s\S]*?\*\//g, "");
const countChar = (s, ch) => s.split(ch).length - 1;
for (const [open, close] of [
  ["{", "}"],
  ["(", ")"],
  ["[", "]"],
]) {
  const o = countChar(cssNoComments, open);
  const c = countChar(cssNoComments, close);
  if (o !== c) {
    console.error(`CSS syntax error: unbalanced '${open}' (${o}) vs '${close}' (${c}) in storybook stylesheet`);
    process.exit(1);
  }
}

const jsCheck = spawnSync("node", ["--check"], { input: rawJs, encoding: "utf8" });
if (jsCheck.status !== 0) {
  console.error(`JS syntax check failed for storybook bundle:\n${jsCheck.stderr}`);
  process.exit(1);
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="Service Blueprint Design System Storybook & Ontology Portal" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='3' fill='%2309090b'/%3E%3Ccircle cx='8' cy='8' r='3' fill='%232563eb'/%3E%3C/svg%3E" />
  <title>Design System Storybook — Service Blueprint</title>
  <style>
${rawCss}
  </style>
</head>
<body>
  <div id="root"></div>
  <script>
${rawJs}
  </script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT_HTML), { recursive: true });
fs.writeFileSync(OUT_HTML, html, "utf8");
const kb = (Buffer.byteLength(html, "utf8") / 1024).toFixed(1);
console.log(`OK: Built standalone Design System Storybook -> ${OUT_HTML} (${kb} KB)`);

#!/usr/bin/env node
/**
 * Assemble standalone zero-CDN offline HTML template from Vite IIFE build output.
 * Outputs: ../skills/service-blueprint-brainstorm/resources/blueprint-template.html
 */

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UI_DIR = path.resolve(__dirname, "..");
const DIST_DIR = path.join(UI_DIR, "dist");
const OUT_TEMPLATE = path.resolve(
  UI_DIR,
  "../skills/service-blueprint-brainstorm/resources/blueprint-template.html",
);

const cssPath = path.join(DIST_DIR, "app.css");
const jsPath = path.join(DIST_DIR, "app.js");

if (!fs.existsSync(cssPath) || !fs.existsSync(jsPath)) {
  console.error("Missing Vite build artifacts in ui/dist/ (expected app.css and app.js).");
  process.exit(1);
}

let rawCss = fs.readFileSync(cssPath, "utf8");
let rawJs = fs.readFileSync(jsPath, "utf8");

// Replace Tailwind v4 preflight monospace fallback safely without breaking var(...) parentheses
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
rawCss = rawCss.replace(/backdrop-filter\s*:[^;{}]+;?/gi, "");
rawCss = rawCss.replace(/-webkit-backdrop-filter\s*:[^;{}]+;?/gi, "");
// Replace Tailwind v4 transparent 4-digit hex (#0000) with CSS keyword transparent (zero raw hex outside :root)
rawCss = rawCss.replace(/#0000\b/g, "transparent");

// Prevent accidental </style> or </script> termination inside inline blocks
rawCss = rawCss.replace(/<\/style/gi, "<\\/style");
rawJs = rawJs.replace(/<\/script/gi, "<\\/script");

// Hard CSS balance check so a broken regex can never corrupt stylesheet parsing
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
    console.error(`CSS syntax error: unbalanced '${open}' (${o}) vs '${close}' (${c}) in compiled stylesheet`);
    process.exit(1);
  }
}

// Check JS syntax with node --check before writing template
const payloadScript = `/* === BLUEPRINT_PAYLOAD_START === */
    const BLUEPRINT_PAYLOAD = {
      "defaultLang": "en",
      "locales": {
        "en": {
          "title": "Service Blueprint",
          "businessModel": "Service Model",
          "location": "Location",
          "actors": [],
          "stages": [],
          "inventoryCatalog": [],
          "failPoints": []
        }
      }
    };
    /* === BLUEPRINT_PAYLOAD_END === */
    window.__BLUEPRINT_PAYLOAD__ = BLUEPRINT_PAYLOAD;`;

for (const [label, block] of [
  ["payload", payloadScript],
  ["bundle", rawJs],
]) {
  const res = spawnSync("node", ["--check"], { input: block, encoding: "utf8" });
  if (res.status !== 0) {
    console.error(`JS syntax check failed for ${label}:\n${res.stderr}`);
    process.exit(1);
  }
}

const templateHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="Interactive Service Blueprint" />
  <meta name="robots" content="noindex" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='3' fill='%2309090b'/%3E%3Ccircle cx='8' cy='8' r='3' fill='%232563eb'/%3E%3C/svg%3E" />
  <title>Service Blueprint</title>
  <style>
${rawCss}
  </style>
</head>
<body>
  <div id="root"></div>
  <script>
    ${payloadScript}
  </script>
  <script>
${rawJs}
  </script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT_TEMPLATE), { recursive: true });
fs.writeFileSync(OUT_TEMPLATE, templateHtml, "utf8");
const kb = (Buffer.byteLength(templateHtml, "utf8") / 1024).toFixed(1);
console.log(`OK: Built standalone single-file template -> ${OUT_TEMPLATE} (${kb} KB)`);

# AGENTS.md

Repository guidance for AI coding agents working on `service-blueprint-brainstorm` (the 4-skill CX Suite & Service Blueprint Brainstorm plugin).

## 0. AI Execution Protocol (Mandatory)

1. **Read-Before-Act Routing:**
   - If `.ai/current-task.md` exists, read it first for task-specific **Allowed Scope**, **Non-Goals**, and **Acceptance Criteria**.
   - Before editing UI/HTML/CSS/JSON schema or validation rules, read `skills/service-blueprint-brainstorm/references/service-blueprint-ontology.json`, `skills/service-blueprint-brainstorm/references/design-rules-and-schema.md`, and `docs/rules.md`.
   - When acting as an independent **Checker / Reviewer**, read `evals/rubric.md` and return a scored verdict (`PASS` or `REJECT`).
2. **Echo Gate (Before First Edit):** Before modifying any file, state in <= 6 lines:
   - Exact files you will modify (**Allowed Scope**)
   - Explicit **Non-Goals** you will NOT touch (repo-level + task-level)
   - Exact **Verification Commands** you will run after your final edit
3. **Evidence After Last Edit:** Never report "Done" based on prior runs or assumptions. Any edit — even 1 line — invalidates earlier results. You must re-run Section 3 commands (regenerate demos if needed, `--verify`, `unittest`, `node --check`) and check `git diff --stat` **after the final edit**, reporting actual exit codes.
4. **2-Strike Stop Rule:** If the same failure/bug persists after **2 edit attempts**, STOP editing immediately. Inspect real logs, DOM/Console, or test traces, state the broken root assumption, and wait for user alignment before touching code again.
5. **Taste-to-Rule Escalation:** After any rejected output or recurring mistake, log a numbered rule in `docs/rules.md`. If an AI still violates a documented rule a second time, promote it into an automated test in `skills/service-blueprint-brainstorm/scripts/tests/`.

## 1. Project Overview & Tech Stack

This repository packages a portable, multi-platform **4-skill Customer Experience (CX) Suite** and a **Service Blueprint JSON-to-HTML compiler** that outputs 100% self-contained, Light-Theme-only interactive CX Handbook HTML files.

- **Runtime & Scripting:** Python 3.9+ using **standard library only** (zero third-party pip packages, no `requirements.txt` or `pyproject.toml`).
- **Frontend Output:** Zero-dependency standalone HTML + inline CSS + inline Vanilla JS (`skills/service-blueprint-brainstorm/resources/blueprint-template.html`). No build bundler, no framework, no external CDN requests.
- **JS Syntax Verification:** Node.js 20+ (`node --check`) used to lint inline `<script>` blocks in the template and generated demos.
- **Testing:** Python `unittest` (`skills/service-blueprint-brainstorm/scripts/tests/`).
- **CI & Releases:** GitHub Actions (`.github/workflows/pr-check.yml`, `.github/workflows/release-please.yml`) + `release-please` for SemVer tagging and multi-manifest version syncing.
- **Supported Agent Platforms:** Claude Code (`.claude-plugin/`), Cursor (`.cursor-plugin/`), Antigravity (`plugin.json`), Gemini CLI (`gemini-extension.json`), OpenAI Codex, and `skills.sh`.

## 2. Repository Structure

```text
service-blueprint-brainstorm/
├── .github/workflows/
│   ├── pr-check.yml                                # PR Conventional Commit check, unit tests, JS syntax, drift, frontmatter & version parity
│   └── release-please.yml                          # Automated Release PR & GitHub tag creation on main
├── .claude-plugin/                                 # Claude Code plugin & marketplace manifests
├── .cursor-plugin/                                 # Cursor plugin manifest
├── plugin.json                                     # Antigravity plugin manifest
├── gemini-extension.json                           # Gemini CLI extension manifest
├── release-please-config.json                      # Release Please extra-files version sync config
├── .release-please-manifest.json                   # Single source of truth for current SemVer
├── README.md / README.vi.md                        # English & Vietnamese documentation (badges synced by release-please)
├── en/index.html, vn/index.html, 404.html          # Static GitHub Pages redirect pages to the bilingual cafe demo
├── docs/
│   ├── demo-service-blueprint-en.png               # README preview screenshot
│   └── rules.md                                    # Compiled Taste-to-Rule standing rules (RULE-001+)
├── .ai/
│   └── task-template.md                            # Per-task Contract & Handoff template (copy to gitignored current-task.md)
├── evals/
│   ├── briefs.md                                   # Frozen cross-industry evaluation briefs
│   ├── ab-log.md                                   # Blind A/B evaluation log for the 4-skill suite
│   └── rubric.md                                   # Independent Checker scoring rubric (UI/Eng + CX)
├── examples/
│   ├── cafe-vn-en.json                             # Canonical bilingual (VI/EN) To-Be CX coffee shop source
│   ├── service-blueprint-cafe-vn-en.html           # Generated HTML from cafe-vn-en.json (do not hand-edit)
│   ├── saas-onboarding-en.json                     # Canonical B2B PLG SaaS onboarding source (EN)
│   └── service-blueprint-saas-onboarding-en.html   # Generated HTML from saas-onboarding-en.json (do not hand-edit)
└── skills/
    ├── cx-studio/                                  # End-to-end 4-stage CX orchestrator skill + references
    ├── cx-discover-envision/                       # Outside-in discovery, Experience Promise, Peak-End allocation
    ├── cx-recover-measure/                         # Frontline recovery playbooks, 4 Core KPIs & validation loops
    └── service-blueprint-brainstorm/               # Core operational Service Blueprint skill & HTML renderer
        ├── SKILL.md                                # Skill instructions & hard quality rules
        ├── references/
        │   ├── cx-blueprinting-and-seams.md        # Seam-hiding, wait psychology, closed-loop To-Be rules
        │   ├── design-rules-and-schema.md          # Evidence vs. Inventory, JSON schema (v1.1 + v1.2), UI contract
        │   └── service-blueprint-ontology.json     # Canonical ontology graph (entities, properties, relationships, gates)
        ├── resources/
        │   └── blueprint-template.html             # Monochrome Light-Theme editorial board + slide-over drawer template
        └── scripts/
            ├── render_blueprint.py                 # Schema validator, parity checker, IG-01..IG-05 gates & HTML renderer
            └── tests/
                ├── test_ontology_sync.py           # Ontology graph integrity & render_blueprint.py schema sync tests
                ├── test_render_blueprint.py        # Renderer, schema, parity, XSS & drift unit/integration tests
                └── test_ui_design_standard.py      # Static CSS/HTML/JS design-standard & KPI-truth gates
```

## 3. Build, Render, Test & Lint Commands

There is no compilation/bundler step. Rendering JSON into standalone HTML is the build step.

### Render / Regenerate HTML Blueprints
```bash
# Render any blueprint JSON to standalone HTML
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py <input.json> <output.html>

# Regenerate canonical example demos after editing examples/*.json or blueprint-template.html
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/cafe-vn-en.json examples/service-blueprint-cafe-vn-en.html
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/saas-onboarding-en.json examples/service-blueprint-saas-onboarding-en.html
```

### Verify Drift, Schema & Inventory Gates (`--verify`)
```bash
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/cafe-vn-en.json examples/service-blueprint-cafe-vn-en.html --verify
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/saas-onboarding-en.json examples/service-blueprint-saas-onboarding-en.html --verify
```

### Verify Shared Design System v1.2.0 Consumer Gate
```bash
python3 /Users/apple/Products/design-system/scripts/verify_consumer.py --repo service-blueprint-brainstorm --path .
```

### Run Automated Test Suite
```bash
PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s skills/service-blueprint-brainstorm/scripts/tests -v
```
This runs both `test_render_blueprint.py` (schema validation, IG-01–IG-04 gates, multi-locale parity, XSS escaping, demo drift) and `test_ui_design_standard.py` (template & demo UI gates, SVG icon discipline, IG-05 no inventory IDs in UI chrome, KPI truth).

### Lint Inline JavaScript (mirrors CI)
```bash
python3 - <<'PY'
import pathlib, re, subprocess
rx = re.compile(r"<script(?:\s[^>]*)?>(.*?)</script>", re.DOTALL)
for p in (
    "skills/service-blueprint-brainstorm/resources/blueprint-template.html",
    "examples/service-blueprint-cafe-vn-en.html",
    "examples/service-blueprint-saas-onboarding-en.html",
):
    blocks = [b.strip() for b in rx.findall(pathlib.Path(p).read_text(encoding="utf-8")) if b.strip()]
    for i, b in enumerate(blocks, 1):
        subprocess.run(["node", "--check"], input=b, text=True, check=True)
    print(f"OK: {p} ({len(blocks)} block(s))")
PY
```

## 4. Coding & Authoring Conventions

### Python (`render_blueprint.py` & `tests/`)
- Use `from __future__ import annotations` and standard type annotations (`str | None`, `list[dict[str, Any]]`).
- Keep scripts **100% Python 3.9+ stdlib only** — do not introduce third-party dependencies.
- Keep `PYTHONDONTWRITEBYTECODE=1` when running locally so `__pycache__` does not pollute the working tree.

### HTML / CSS / JS Template (`blueprint-template.html`)
Enforced statically by `test_ui_design_standard.py`:
- **Light-Theme Only (Design System v1.2.0):** `color-scheme: light`; warm-paper canvas (`#faf7f2`), `#ffffff` surface, `#f4f4f5` raised tint, single Navy accent (`#000080`, AAA `14.98:1` on `#faf7f2`, synced from `~/Products/design-system` into `design/core-palette.css` + `design/ds.manifest.json`), unified semantic status tokens (`info` `#10149f`/`#e8efff`/`#b3c7ff`, `danger` `#881337`/`#ffe4e6`/`#fecdd3`, `warn` `#92400e`/`#fef3c7`/`#fcd34d`, `success` `#15803d`/`#f0fdf4`/`#bbf7d0`).
- **Forbidden Styles:** Zero dark mode, zero external CDNs (including CSS `url(http...)`), zero legacy vermilion/`#fafafa` hex codes (`#fafafa`, `#b83f0a`, `#993207`, `#fff5ef`, `#f2c4ae`), zero legacy status hex codes (`#b45309`, `#b91c1c`, `#fffbeb`, `#fde68a`, `#fef2f2`, `#fecaca`), zero purple hex codes (`#7c3aed`, `#6d28d9`, `#f5f3ff`, `#ddd6fe`, `#8b5cf6`, `#a855f7`), zero `linear-gradient(` / `radial-gradient(`, zero `box-shadow`, zero `backdrop-filter`, zero `100vw` widths.
- **Typography (Offline Inter):** Strictly 1 font family (`--font-sans: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`) embedded offline via base64 variable woff2 `@font-face` rules from `design/fonts/inter-offline.css` (Vietnamese + Latin subsets, SIL OFL 1.1; attribution in `design/fonts/OFL.txt`). Headings use `--ls-heading: -0.04em`; body/numbers use `--ls-body: 0em` with `font-variant-numeric: tabular-nums`. Zero `Be Vietnam Pro` / `Roboto` / `JetBrains Mono` / `Lora` and zero monospace fonts in CSS/JS chrome.
- **Accessible Controls & Icons:** Custom `.ds-select` listbox via `#ds-select-portal` (zero native `<select>`, zero native `title="..."` attributes). Strictly 4 non-zero border-radius tokens (`4px`, `8px`, `12px`, `9999px`). Use inline `16x16` `svgIcon(...)` only — zero emojis or decorative Unicode (`★`, `✓`, `▼`, `↓`, `←`, `→`) in UI chrome.
- **Full-Width Canvas (`RULE-004`):** `.wrap` MUST span `width: 100%; max-width: none; margin-inline: 0;` with strictly `24px` (`var(--sp-6)`) left and right padding on ALL viewports (zero `max-width: 1344px`, zero `margin-inline: auto` centering, zero `@media` override changing `.wrap` side padding).
- **Interaction & Layout:** Guard hover styles with `@media (hover: hover)`, keep touch targets `>= 44×44px` at `<= 1024px`, throttle scroll listeners with `requestAnimationFrame`, and preserve the `/* === BLUEPRINT_PAYLOAD_START === */` / `/* === BLUEPRINT_PAYLOAD_END === */` injection markers.

### Blueprint JSON Data (`examples/*.json` & generated blueprints)
Consult `skills/service-blueprint-brainstorm/references/design-rules-and-schema.md` for the full schema:
- **Evidence vs. Inventory:** `physicalEvidence` / `digitalEvidence` = customer-perceived artifacts only; `inventoryCatalog` / `inventoryMapping` = operational tools, consumables, space, and IT assets.
- **Branching Flows:** Never chain mutually exclusive scenarios into one sequential flow; split into separate `customerFlows` entries using `connectorBefore` (`"or"` / `"hoặc"`, `"↓ branch"` / `"↓ rẽ nhánh"`).
- **Inventory Allocation Gates (`IG-01` → `IG-05`):**
  - `IG-01`: Each inventory item must be **1 atomic item** (do not bundle with `,`, `;`, ` & `, ` + `, ` và `, ` and `, or ` kèm `).
  - `IG-02`: Every `inventoryMapping[].actor` must execute an action in that stage's `frontstageSteps`, `backstageSteps`, or `support`.
  - `IG-03`: `catalogIds` must map 1-to-1 to `items` with zero orphan IDs in `inventoryCatalog`.
  - `IG-04`: Multi-locale bundles must have matching stage count, ordered stage `id`/`code`, `actors`, `inventoryCatalog`, `failPoints`, and per-stage `catalogIds`.
  - `IG-05`: Never expose internal IDs (`inv-01`, `catalogIds`) in HTML UI chrome or human-facing item names.
- **Closed-Loop Fail Points:** Every mitigation in `failPoints[]` must be wired into the corresponding To-Be stage steps, actor owner, and inventory.

### Git & Pull Requests
- **Conventional Commits & PR Titles (CI-enforced):** Use `feat:`, `fix:`, `docs:`, `refactor:`, `perf:`, `test:`, `chore:`, `ci:`, or `feat!:` (with optional `(scope)`).
- Merge PRs via **Squash and merge** so `release-please` reads the Conventional PR title from `main`.

## 5. Important Notes & Gotchas

- **Never hand-edit generated HTML demos:** `examples/service-blueprint-cafe-vn-en.html` and `examples/service-blueprint-saas-onboarding-en.html` are deterministic outputs of `render_blueprint.py`. Always edit the JSON source or `blueprint-template.html`, regenerate, and run `--verify`. CI will fail on any byte-level drift.
- **Version Parity Across 8 Files (CI-enforced):** `.release-please-manifest.json`, `plugin.json`, `.claude-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `gemini-extension.json`, `skills/service-blueprint-brainstorm/SKILL.md` (`version:`), `README.md`, and `README.vi.md` (version badge + release tag link) must always share the exact same version. Let `release-please` bump versions—do not bump a single manifest manually.
- **SKILL.md Frontmatter Constraint (CI-enforced):** The `description` field in every `skills/*/SKILL.md` YAML frontmatter must **not** contain `<` or `>` characters.
- **Backward Compatibility:** v1.1 blueprints without optional v1.2 CX Handbook fields (`experiencePromise`, `cxRole`, `emotion`, `waitDesign`, `recoveryPlaybook`, `cxScorecard`, `validationPlan`) must continue rendering cleanly with 5 lanes instead of 6.
- **No Unconfirmed CapEx:** When revising or authoring service blueprints, do not invent expensive capital hardware without confirming feasibility with the user first.

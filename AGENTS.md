# AGENTS.md

Repository guidance for AI coding agents working on `service-blueprint-brainstorm` (the 4-skill CX Suite & Service Blueprint Brainstorm plugin).

## 0. AI Execution Protocol (Mandatory)

1. **Read-Before-Act Routing:**
   - If `.ai/current-task.md` exists, read it first for task-specific **Allowed Scope**, **Non-Goals**, and **Acceptance Criteria**.
   - Before editing UI/HTML/CSS/JSON schema or validation rules, read `skills/service-blueprint-brainstorm/references/service-blueprint-ontology.json`, `skills/service-blueprint-brainstorm/references/design-system-ontology.json`, `skills/service-blueprint-brainstorm/references/design-rules-and-schema.md`, and `docs/rules.md`.
   - When acting as an independent **Checker / Reviewer**, read `evals/rubric.md` and return a scored verdict (`PASS` or `REJECT`).
2. **Echo Gate (Before First Edit):** Before modifying any file, state in <= 6 lines:
   - Exact files you will modify (**Allowed Scope**)
   - Explicit **Non-Goals** you will NOT touch (repo-level + task-level)
   - Exact **Verification Commands** you will run after your final edit
3. **Evidence After Last Edit:** Never report "Done" based on prior runs or assumptions. Any edit — even 1 line — invalidates earlier results. You must re-run Section 3 commands (regenerate demos if needed, `--verify`, `unittest`, `node --check`) and check `git diff --stat` **after the final edit**, reporting actual exit codes.
4. **2-Strike Stop Rule:** If the same failure/bug persists after **2 edit attempts**, STOP editing immediately. Inspect real logs, DOM/Console, or test traces, state the broken root assumption, and wait for user alignment before touching code again.
5. **Taste-to-Rule Escalation:** After any rejected output or recurring mistake, log a numbered rule in `docs/rules.md`. If an AI still violates a documented rule a second time, promote it into an automated test in `skills/service-blueprint-brainstorm/scripts/tests/`.
6. **Mandatory 2-Tier Quality Gate on Every Blueprint Create / Edit (`Soft Gate` + `Hard Gate`):**
   - **Soft Gate (`SG-01` -> `SG-08` — Semantic, UX & Visual Pre-Flight Audit before declaring Done):**
     - `SG-01` **Outside-In CX Completeness:** Customer goals, Physical vs. Digital Evidence (never mixed with operational inventory), branching flows (`connectorBefore`), and closed-loop fail-point mitigations are wired into To-Be steps, actors, and inventory.
     - `SG-02` **KPI Truth & Dynamic Accent:** KPIs match exact counts (`Stages`, `Lanes`, `Actors`, `Inventory`), sibling KPIs share unified `H3 (20px)` tabular-nums role, `accent="dynamic"` switches `primary` (Off-peak) -> `warning` (Peak), and `accent="warning"` uses `--warning` amber.
     - `SG-03` **100% Design System Adoption:** All blueprint text uses `<Typography />`, actor dots use `<Badge variant="actor-dot" />`, actions use `<Button />` (zero ad-hoc `h-auto px-0` / `rounded-full` / `h-7` overrides), zero raw `leading-snug` / `tracking-wide`, zero off-grid spacing (`p-[3px]`, `0.5`, `1.5`, `2.5`), and zero card-in-card nesting.
     - `SG-04` **Zero Page Horizontal Overflow:** Verified in real browser across desktop (`1440×900`), tablet (`1024×768`), and mobile (`375×812`) that `document.documentElement.scrollWidth === document.documentElement.clientWidth` on every tab, and mobile tables reflow cleanly inside viewport.
     - `SG-05` **Full Interactive Parity:** Actor filter counts `frontstageSteps`, `backstageSteps`, `support`, and `recoveryPlaybook.owner`; `Select` supports `ArrowDown`/`ArrowUp`/`Home`/`End`/`Escape`; Matrix stage nav measures visible headers via `getBoundingClientRect()` + `ResizeObserver`; `<= 1024px` touch targets (including `.cx-curve-node`) are `>= 44×44px`.
     - `SG-06` **Zero Unintended Wrapping / Contrast Defects:** Topbar `<h1>` never splits `(As-Is)` / `(To-Be)` mid-word; AA contrast holds on every surface/badge/pill; zero console or page errors in live browser.
     - `SG-07` **Ontology & Storybook Sync:** Any token, component variant/state, slot, rule, or ruling update is mirrored in `design-system-ontology.json`, `ui/src/components/ui/*.tsx`, `blueprint-template.html`, and `docs/design-system/index.html`.
     - `SG-08` **Zero Scope Creep & Clean Tree:** Generated HTML outputs are never hand-edited; `git diff --stat` stays inside Allowed Scope; zero stray `__pycache__` or untracked temp artifacts.
   - **Hard Gate (`DS-01` -> `DS-10` + `IG-01` -> `IG-05` — Automated Blocking Gates):**
     - Automatically enforced by `python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py <input.json> <output.html> [--verify]` on every blueprint creation/edit, plus `unittest` (`test_render_blueprint.py`, `test_ui_design_standard.py`, `test_design_system_ontology.py`, `test_ontology_sync.py`) and `node --check`. Any non-zero exit code blocks completion.

## 1. Project Overview & Tech Stack

This repository packages a portable, multi-platform **4-skill Customer Experience (CX) Suite** and a **Service Blueprint JSON-to-HTML compiler** that outputs 100% self-contained, Light-Theme-only interactive CX Handbook HTML files.

- **Runtime & Scripting:** Python 3.9+ using **standard library only** (zero third-party pip packages, no `requirements.txt` or `pyproject.toml`).
- **Frontend UI & Build Pipeline:** Build-time **React + TypeScript + Tailwind CSS v4 + shadcn/ui (Radix UI)** source in `ui/`, compiled via Vite IIFE + `ui/scripts/build-template.mjs` into the zero-CDN standalone offline HTML template (`skills/service-blueprint-brainstorm/resources/blueprint-template.html`). End-users running `render_blueprint.py` need only Python stdlib (zero Node/CDN at runtime).
- **Design System Governance:** 3-tier token hierarchy (`Primitive -> Semantic -> Component`) with Primary Blue (`#2563eb`) + Zinc light ramp, codified in `skills/service-blueprint-brainstorm/references/design-system-ontology.json` (9 primitives: component, token, slot, pattern, rule, hierarchy, flow, gate, ruling) and verified by `test_design_system_ontology.py` + `test_ui_design_standard.py`.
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

### Build UI Template & Render / Regenerate HTML Blueprints
```bash
# Rebuild blueprint-template.html after editing ui/src/** (React + Tailwind + shadcn/ui)
npm --prefix ui run build

# Render any blueprint JSON to standalone HTML
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py <input.json> <output.html>

# Regenerate canonical example demos after editing examples/*.json or rebuilding blueprint-template.html
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/cafe-vn-en.json examples/service-blueprint-cafe-vn-en.html
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/saas-onboarding-en.json examples/service-blueprint-saas-onboarding-en.html
```

### Verify Drift, Schema & Inventory Gates (`--verify`)
```bash
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/cafe-vn-en.json examples/service-blueprint-cafe-vn-en.html --verify
python3 skills/service-blueprint-brainstorm/scripts/render_blueprint.py examples/saas-onboarding-en.json examples/service-blueprint-saas-onboarding-en.html --verify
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

### HTML / CSS / JS Template (`ui/` -> `blueprint-template.html`)
Enforced automatically on **every** `render_blueprint.py` create/edit/`--verify` run via **Design System Hard Gates (`DS-01` -> `DS-10`)**, plus `test_ui_design_standard.py` and `test_design_system_ontology.py`:
- **Light-Theme Only & 3-Tier Blue Tokens (`DS-01`, `DS-02`, `DS-10`):** `color-scheme: light`; strict `Primitive -> Semantic -> Component` CSS variable aliasing in `ui/src/styles/tokens.css` (synced 1-to-1 with `design-system-ontology.json`). Neutral Zinc ramp (`#fafafa` canvas, `#ffffff` card, `#f4f4f5` muted) with Primary Blue (`#2563eb` / `#1d4ed8` / `#eff6ff` / `#bfdbfe`), semantic `#b91c1c` / `#b45309` / `#15803d`. Zero raw `#hex` outside `:root`, zero Tier-1 `--primitive-*` references outside `:root`, and **zero dead Tier-3 component tokens** (every component token must be bound in `ui/src/components/ui/*.tsx` or `blueprint.css`).
- **Forbidden Styles (`DS-01`):** Zero dark mode, zero external CDNs, zero purple hex codes (`#7c3aed`, `#6d28d9`, `#f5f3ff`, `#ddd6fe`, `#8b5cf6`, `#a855f7`), zero `linear-gradient(` / `radial-gradient(`, zero `box-shadow`, zero `backdrop-filter`, zero `100vw` widths, zero card-in-card nesting.
- **Golden Ratio 4px-Grid Typography & Spacing (`DS-03`):** Strictly 1 font family (`--font-sans` / `--type-font-sans` aliasing `--primitive-font-sans` with `"Be Vietnam Pro"` fallback stack, zero monospace in chrome), 4 weights (`400/500/600/700`), strictly 6 Typography Roles derived from `16px * 1.618^(n/2)` rounded to multiples of `4px` with `12px` floor (`Display 40/48`, `H1 32/40`, `H2 24/32`, `H3 20/28`, `Body 16/24`, `Caption 12/16`), and strictly 4px-grid line-heights `{16, 24, 28, 32, 40, 48}px` (never `leading-snug` = `22px` or off-grid spacing `p-[3px]`/`0.5`/`1.5`/`2.5`). Every UI element must bind to `<Typography />`; sibling KPIs share one unified role (`H3 / 20px / tabular-nums`).
- **shadcn/ui Accessible Controls, Radii & Icons (`DS-04`..`DS-08`):** Radix-backed shadcn/ui components (`Button`, `Badge`, `Card`, `Input`, `Table`, `Tabs`, `Toggle`, `ToggleGroup`, `DropdownMenu`, `Select`, `Sheet`, `Toast`, `Typography`) styled with Tailwind CSS v4 + 3-tier tokens with 1-to-1 variant/state parity against `design-system-ontology.json` (zero native `<select>`, zero native `title="..."` attributes, full WAI-ARIA keyboard `Select`, `Button` `loading` state, `Badge` `actor-dot`/`chip` variants). Strictly 4 non-zero border-radius tokens (`4px`, `8px`, `12px`, `9999px`). Use inline `16x16` `<SvgIcon />` only — zero emojis or decorative Unicode (`★`, `✓`, `▼`, `↓`, `←`, `→`) in UI chrome.
- **Interaction & Layout Containment (`DS-09`):** `.bp-matrix-card` and `.bp-grid-wrap` MUST declare `position: relative` and `max-width`/`width: 100%` so `.sr-only` never leaks to `<html>`; mobile `<= 640px` `.bp-responsive-table` + `tbody` MUST reflow as `display: block; width: 100%`; guard hover styles with `@media (hover: hover)`; keep all touch targets (including `.cx-curve-node`) `>= 44×44px` at `<= 1024px`; throttle scroll listeners with `requestAnimationFrame` + `ResizeObserver`; keep CSS delimiters balanced (`DS-06`); preserve the 3 ontology-ordered boundary lines (`DS-07`); and preserve the `/* === BLUEPRINT_PAYLOAD_START === */` / `/* === BLUEPRINT_PAYLOAD_END === */` injection markers.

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

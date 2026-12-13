# Compiled Standing Rules (`docs/rules.md`)

> **Rule of Escalation:**
> - Mistake happens **1st time** -> Log a numbered rule here (`RULE-XXX`).
> - AI violates the same rule a **2nd time** -> Promote it into an automated assertion in `skills/service-blueprint-brainstorm/scripts/tests/`.

---

### [RULE-001] Explicit SVG Dimensions to Prevent Runtime Console Errors
- **Observed failure:** Generated HTML emitted browser console errors (`<svg> attribute height: Expected length, "auto"`).
- **Mandatory rule:** Every inline `<svg>` in `blueprint-template.html` must declare explicit numeric `width="16" height="16"` (or explicit pixel dimensions) and `viewBox` — never `auto`.
- **Verification:** Open rendered demo in browser (or Playwright) and confirm `0` Console Errors.

### [RULE-002] Never Hand-Edit Generated Demo HTML
- **Observed failure:** Editing `examples/service-blueprint-*.html` directly causes immediate byte-level drift failure on `--verify` and CI.
- **Mandatory rule:** All visual edits must be made in `ui/src/**` (then compiled with `npm --prefix ui run build` into `blueprint-template.html`), and data edits in `examples/*.json`; always regenerate via `render_blueprint.py` and verify with `--verify`.
- **Verification:** Run `render_blueprint.py ... --verify` on canonical examples after the final edit (exit code `0`).

### [RULE-003] Enforce 3-Tier Token Aliasing & Ontology Sync
- **Observed failure:** Duplicating raw `#hex` literals across flat semantic variables causes theme drift and prevents AI agents from reasoning systematically over UI tokens and slots.
- **Mandatory rule:** Never bind raw `#hex` literals outside `:root` Tier 1 primitives; Semantic tokens alias only Primitive tokens; Component tokens alias only Semantic tokens; every token, component, slot, pattern, rule, hierarchy, flow, gate, and ruling must stay synchronized with `skills/service-blueprint-brainstorm/references/design-system-ontology.json`.
- **Verification:** Run `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s skills/service-blueprint-brainstorm/scripts/tests -v` (confirm `test_design_system_ontology.py` and `test_ui_design_standard.py` pass with exit code `0`).

### [RULE-004] Validate Compiled CSS Token & Delimiter Balance
- **Observed failure:** A greedy regex in `ui/scripts/build-template.mjs` stripped closing `)` inside Tailwind v4 `var(--default-mono-font-family, ...)` in `@layer base`, causing browsers to drop the rest of `<style>` and render unstyled HTML.
- **Mandatory rule:** Never slice inside CSS `var(...)` expressions with non-paren-aware regexes; `build-template.mjs` and `test_ui_design_standard.py` must both enforce balanced `{`/`}`, `(`/`)`, and `[`/`]` counts across compiled CSS, followed by live browser visual inspection.
- **Verification:** `npm --prefix ui run build` + `unittest` (all CSS balance assertions pass) + live browser check confirming styles and 0 console errors.

### [RULE-005] Strict Golden Ratio 4px-Grid Typography Roles Only
- **Observed failure:** Mixing raw pixel sizes (`13px`, `14px`, `28px`) or mismatched sibling KPI sizes (`20px` next to `26px`) breaks visual hierarchy and optical rhythm.
- **Mandatory rule:** Every UI text element must bind strictly to the 6 Typography Roles derived from `max(12, round(16 * 1.618^(n/2) / 4) * 4)`: `Display (40/48)`, `H1 (32/40)`, `H2 (24/32)`, `H3 (20/28)`, `Body (16/24)`, `Caption (12/16)` using `<Typography />` or `--type-*` / `text-display|h1|h2|h3|body|caption`. Sibling KPIs must share one unified role (`H3 / 20px / tabular-nums`). Never emit off-grid font sizes.
- **Verification:** Enforced automatically by `render_blueprint.py` Hard Gate `DS-03` and `test_ui_design_standard.py` (exit code `0`).

### [RULE-006] Mandatory Design System Hard Gate (`DS-01` -> `DS-08`) on Every Blueprint Create/Edit
- **Observed failure:** Generating or editing blueprint HTML without running design system checks can ship unstyled pages, off-system colors, or drifted tokens.
- **Mandatory rule:** Every Service Blueprint creation or edit MUST run `render_blueprint.py <input.json> <output.html>` (which automatically runs `DS-01` -> `DS-08`, `IG-01` -> `IG-05`, and `node --check`) and confirm `--verify` exit code `0`. Never bypass or silence `DS-01` -> `DS-08` errors.
- **Verification:** `render_blueprint.py <input.json> <output.html> --verify` returns exit code `0` and `unittest` passes all `test_design_system_ontology.py`, `test_ui_design_standard.py`, and `test_render_blueprint.py` checks.

<!-- Append new Taste-to-Rule entries below using the template:
### [RULE-00X] Short descriptive title
- **Observed failure:** What went wrong or failed taste check.
- **Mandatory rule:** Exact, unambiguous constraint (prefer numbers/tokens over vague adjectives).
- **Verification:** How to prove compliance via CLI, diff, or visual inspection.
-->

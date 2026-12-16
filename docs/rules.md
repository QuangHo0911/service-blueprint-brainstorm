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

### [RULE-006] Mandatory Design System Hard Gate (`DS-01` -> `DS-10`) on Every Blueprint Create/Edit
- **Observed failure:** Generating or editing blueprint HTML without running design system checks can ship unstyled pages, off-system colors, or drifted tokens.
- **Mandatory rule:** Every Service Blueprint creation or edit MUST run `render_blueprint.py <input.json> <output.html>` (which automatically runs `DS-01` -> `DS-10`, `IG-01` -> `IG-05`, and `node --check`) and confirm `--verify` exit code `0`. Never bypass or silence `DS-01` -> `DS-10` errors.
- **Verification:** `render_blueprint.py <input.json> <output.html> --verify` returns exit code `0` and `unittest` passes all `test_design_system_ontology.py`, `test_ui_design_standard.py`, and `test_render_blueprint.py` checks.

### [RULE-007] Matrix Relative Containment & Zero Page Horizontal Overflow (`DS-09`)
- **Observed failure:** Missing `position: relative` on `.bp-matrix-card` and `.bp-grid-wrap` allowed `position: absolute` `.sr-only` spans inside Stage S7 to escape to `<html>`, causing `+461px` to `+1195px` page horizontal scroll overflow across desktop, tablet, and mobile; mobile Inventory table also overflowed `375px` because `<table>` and `<tbody>` lacked `display: block; width: 100%;` and the Stage column used unconditional `whitespace-nowrap`.
- **Mandatory rule:** `.bp-matrix-card` MUST declare `position: relative; max-width: 100%;`, `.bp-grid-wrap` MUST declare `position: relative; width: 100%;`, `.bp-row` / `.bp-stage-cell` MUST declare `position: relative;`, mobile `@media (max-width: 640px)` MUST set `display: block; width: 100%;` on `.bp-responsive-table, .bp-responsive-table tbody`, and table cells MUST NOT use unconditional `whitespace-nowrap` on long stage labels (use `sm:whitespace-nowrap`).
- **Verification:** Enforced by `DS-09` in `render_blueprint.py` + `test_ui_design_standard.py` + live browser assertion `document.documentElement.scrollWidth === document.documentElement.clientWidth` at `1440×900`, `1024×768`, and `375×812`.

### [RULE-008] Full Actor Ownership, Keyboard Listbox & Accurate Stage Nav Parity
- **Observed failure:** `countActorHits()` omitted `stage.support`, causing Support-only actors (`Hệ thống & Đối tác`) to dim all 7 columns; `Select` lacked `ArrowDown`/`ArrowUp`/`Home`/`End` keyboard navigation; matrix stage range used a rough arithmetic estimate that went stale across tab/locale switches; KPI `accent="warning"`/`dynamic (peak)` rendered blue instead of `--warning` amber.
- **Mandatory rule:** Actor hit counting MUST cover `frontstageSteps`, `backstageSteps`, `support`, and `recoveryPlaybook.owner`; `Select` MUST implement full WAI-ARIA Listbox keyboard navigation (`ArrowDown`, `ArrowUp`, `Home`, `End`, `Enter`, `Space`, `Escape`); matrix range indicator MUST measure `.bp-stage-head-btn` via `getBoundingClientRect()` (80px overlap threshold) + `ResizeObserver`; KPI `accent="dynamic"` MUST switch from `primary` (Off-peak) to `warning` (Peak) and `accent="warning"` MUST render `warning`.
- **Verification:** Automated source checks in `test_ui_design_standard.py` + live browser interaction verification on DSN Roastery & Cafe demos.

### [RULE-009] Strict 4px-Grid Line-Heights (`DS-03`), 4px-Grid Spacing & Zero Primitive Leaks (`DS-10`)
- **Observed failure:** Tailwind `leading-snug` produced off-grid `line-height: 22px`; `InspectorSheet.tsx` used Tailwind `tracking-wide` (`0.025em`) instead of `--type-caption-ls` (`0.01em`); `@theme inline` referenced `--primitive-font-sans` outside `:root`; UI code used off-grid spacing (`p-[3px]`, `gap-0.5`, `gap-1.5`, `gap-2.5`, `p-2.5`).
- **Mandatory rule:** Every CSS `line-height` MUST resolve to `{16, 24, 28, 32, 40, 48}px`; every spacing class MUST stay on the 4px grid (`4, 8, 12, 16, 20, 24, 28, 32px` — no `p-[3px]`, `0.5`, `1.5`, `2.5` half-steps); zero `--primitive-*` token references may appear outside `:root` (`@theme inline` aliases Tier-2 `--type-font-sans`).
- **Verification:** Enforced automatically by `DS-03` & `DS-10` in `render_blueprint.py` and `test_ui_design_standard.py`.

### [RULE-010] Zero Dead Tier-3 Component Tokens, Full DS Component Adoption & Zero Card-in-Card Nesting (`DS-10`)
- **Observed failure:** 29/72 Tier-3 component tokens (`--btn-radius`, `--btn-default-fs`, `--badge-fs`, `--kpi-value-fs`, etc.) were defined in `:root` but bypassed by raw Tailwind utilities; blueprint views used raw `<p className="text-body">`, raw `<h3>`, raw `<button>`, manual `.actor-dot` spans, and card-in-card nesting (`ScorecardTab.tsx`).
- **Mandatory rule:** Every Tier-3 component token in `design-system-ontology.json` MUST be actively bound via `var(--...)` in `ui/src/components/ui/*.tsx` or `blueprint.css`; blueprint views MUST use `<Typography />`, `<Button />`, and `<Badge variant="actor-dot" />` rather than raw HTML text/button/dot hacks; NEVER nest bordered cards inside `<Card>` (use flat `border-t border-border` hairline dividers).
- **Verification:** Enforced automatically by `DS-10` in `render_blueprint.py` + `test_design_system_ontology.py`.

### [RULE-011] 1-to-1 Variant & State Parity Between `design-system-ontology.json` and `ui/src/components/ui/*.tsx`
- **Observed failure:** `design-system-ontology.json` listed `Badge` variant `actor-dot` (missing in `badge.tsx`), omitted `chip` (present in `badge.tsx`), and declared `Button` `loading` state and `DropdownMenu`/`Table`/`Sheet` variants missing in TSX; `evals/rubric.md` and `design-rules-and-schema.md` retained obsolete `vermilion` color references.
- **Mandatory rule:** Every component `variants`, `sizes`, `tones`, and `states` in `design-system-ontology.json` MUST match `ui/src/components/ui/*.tsx` 1-to-1; whenever tokens, components, or ontology rules change, rebuild both `blueprint-template.html` (`npm --prefix ui run build`) AND Storybook (`npm --prefix ui run build:storybook`) and keep docs/rubrics aligned with `RULING-001`..`RULING-006`.
- **Verification:** Automated variant/state parity assertions in `test_design_system_ontology.py` (exit code `0`).

<!-- Append new Taste-to-Rule entries below using the template:
### [RULE-00X] Short descriptive title
- **Observed failure:** What went wrong or failed taste check.
- **Mandatory rule:** Exact, unambiguous constraint (prefer numbers/tokens over vague adjectives).
- **Verification:** How to prove compliance via CLI, diff, or visual inspection.
-->

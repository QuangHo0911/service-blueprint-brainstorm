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
- **Mandatory rule:** All visual or data edits must be made in `blueprint-template.html` or `examples/*.json`, then regenerated via `render_blueprint.py` and verified with `--verify`.
- **Verification:** Run `render_blueprint.py ... --verify` on both canonical examples after the final edit (exit code `0`).

### [RULE-003] Shared Design System v1.2.0 (Warm Paper `#faf7f2` + Navy `#000080` + Unified Status + Offline `Inter`)
- **Observed failure:** Legacy vermilion/off-white colors (`#fafafa`, `#b83f0a`, `#993207`, `#fff5ef`, `#f2c4ae`), legacy status hexes (`#b45309`, `#b91c1c`, `#fffbeb`, `#fde68a`, `#fef2f2`, `#fecaca`), and `Be Vietnam Pro` drifted from the shared cross-repo Design System.
- **Mandatory rule:** Keep `design/` synced from `~/Products/design-system` v1.2.0 (`core-palette.css`, `ds.manifest.json`, `fonts/inter-offline.css`, `fonts/OFL.txt`). `blueprint-template.html` and rendered examples must declare `--bg: #faf7f2`, `--accent: #000080`, `--warning: #92400e` (`-soft: #fef3c7`, `-border: #fcd34d`), `--danger: #881337` (`-soft: #ffe4e6`, `-border: #fecdd3`), `--success: #15803d` (`-soft: #f0fdf4`, `-border: #bbf7d0`), `--ls-heading: -0.04em`, `--ls-body: 0em`, `--font-sans: 'Inter', ...`, and embed offline `Inter` variable woff2 base64 `@font-face` rules with zero external CDN requests, zero legacy vermilion/`#fafafa`/status hexes, zero purple hexes (`#7c3aed`, `#6d28d9`, `#f5f3ff`, `#ddd6fe`, `#8b5cf6`, `#a855f7`), and zero `Be Vietnam Pro`/`Roboto`/`JetBrains Mono`/`Lora`.
- **Verification:** `test_ui_design_standard.py` and `verify_consumer.py --repo service-blueprint-brainstorm --path .` both exit `0`, and Playwright verifies `document.fonts` loads `Inter` with `0` external network requests.

### [RULE-004] Full-Width Edge-to-Edge `.wrap` With Strict `24px` Horizontal Padding
- **Observed failure:** Outer container `.wrap` capped width at `max-width: 1344px; margin-inline: auto;` and shrank horizontal padding to `16px` (`var(--sp-4)`) under `@media (max-width: 768px)`.
- **Mandatory rule:** `.wrap` must span `width: 100%; max-width: none; margin-inline: 0;` with strictly `padding-left: var(--sp-6); padding-right: var(--sp-6);` (`--sp-6: 24px`) on ALL viewports. No `.wrap` block (base or inside any `@media` block) may cap `max-width` (other than `none`/`100%`), center with `auto` horizontal margin, or override side padding to anything other than `24px`. Never use `max-width: 1344px`.
- **Verification:** `test_wrap_is_full_width_with_strict_24px_side_padding` in `test_ui_design_standard.py` exits `0` across template, `examples/*.html`, and `output/*/*.html`; Playwright verifies `left === 0`, `innerWidth - right === 0`, `paddingLeft === '24px'`, `paddingRight === '24px'`, and `scrollWidth <= innerWidth` across `1920`, `1440`, `768`, `390`, and `360`.

<!-- Append new Taste-to-Rule entries below using the template:
### [RULE-00X] Short descriptive title
- **Observed failure:** What went wrong or failed taste check.
- **Mandatory rule:** Exact, unambiguous constraint (prefer numbers/tokens over vague adjectives).
- **Verification:** How to prove compliance via CLI, diff, or visual inspection.
-->

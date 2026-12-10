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

<!-- Append new Taste-to-Rule entries below using the template:
### [RULE-00X] Short descriptive title
- **Observed failure:** What went wrong or failed taste check.
- **Mandatory rule:** Exact, unambiguous constraint (prefer numbers/tokens over vague adjectives).
- **Verification:** How to prove compliance via CLI, diff, or visual inspection.
-->

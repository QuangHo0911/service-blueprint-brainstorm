# TASK CONTRACT: [Short Task Name]

## 0. Pre-Build Check (First Principles — 2 mins)
- **Core Hypothesis:** If we change [X], users will [Y] better.
- **Falsification Signal:** We are wrong if [concrete observable signal].
- **Scope Cut (Keep 10/10 core quality):**
  - **IN (Must ship at 10/10):** [1 single core flow / component]
  - **OUT (Deferred):** [Secondary features intentionally cut]

## 1. Architecture / Data Flow (Owner-Locked Before Coding)
- **Data / State Flow:** [Input -> State change -> Rendered output]
- **Required UI States (if UI task):** Default / Loading / Empty / Missing optional v1.2 fields

## 2. Allowed Scope (Files AI MAY Touch)
- `[path/to/file-1]`
- `[path/to/file-2]`

## 3. Task-Specific Non-Goals (AI MUST NOT Touch)
*(In addition to Repo Non-Goals in `AGENTS.md`)*
- Do NOT modify: `[specific files/modules/skills]`
- Do NOT change: `[schema keys / unrelated CSS / version manifests]`
- Do NOT add: `[unrequested features]`

## 4. Acceptance Criteria & Verification (After Final Edit)
AI may only report "Done" after ALL items pass **after the last edit**:
- [ ] `render_blueprint.py` regenerated + `--verify` passes (exit 0)
- [ ] `PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s skills/service-blueprint-brainstorm/scripts/tests -v` passes
- [ ] `node --check` inline JS lint passes
- [ ] `git diff --stat` confirms zero edits outside Allowed Scope
- [ ] Live browser check at `375px` & `1440px` + VI/EN toggle shows `0` console errors

---

## 5. Session Handoff (Fill 3 Lines Before Closing Session)
- **Done + Evidence:** [What passed + command/screenshot proof]
- **New Rule Compiled:** [Rule ID added to `docs/rules.md`, or `None`]
- **Next Step:** [Exact next action for a fresh session]

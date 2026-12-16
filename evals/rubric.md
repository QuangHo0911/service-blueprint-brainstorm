# Independent Checker Rubric (`evals/rubric.md`)

Use this rubric **only in a clean-context Checker session** (never in the same chat that authored the change). Do not read Maker rationalizations — inspect only the Task Contract, `AGENTS.md`, `git diff`, test logs, and live rendered output/screenshots.

---

## Part A — UI & Engineering Pre-Ship Rubric (For Code / Template / PR Changes)

Score each axis from **1 to 5**.  
**Pass Floor:** Every axis must score **`>= 4/5`**. Any axis `< 4/5` = automatic **`REJECT`**.

| # | Axis | Pass Criteria (`>= 4/5`) | Fail Triggers (`<= 3/5` -> REJECT) |
| :-: | :--- | :--- | :--- |
| 1 | **End-to-End Runtime** | Regenerated demos pass `--verify`, `unittest`, and `node --check` after final edit; real browser run has **0 console/page errors**; VI/EN toggle and v1.1 backward compatibility work cleanly. | Stale demo drift, console error, broken drawer/filter, or v1.1 5-lane regression. |
| 2 | **Design System & Visual Hierarchy** | Strict adherence to Light-Theme Zinc + Primary Blue (`#fafafa`/`#ffffff`/`#f4f4f5`, Primary Blue `#2563eb`, Amber `#b45309` warning), 3-tier tokens with zero dead component tokens, 1 font family (`Be Vietnam Pro`), Golden Ratio 4px-grid font sizes `{12,16,20,24,32,40}px` and line-heights `{16,24,28,32,40,48}px`, 4 radius tokens, 16x16 inline SVG only; clear 3-second focal hierarchy. | Any purple hex, `box-shadow`, gradient, dark mode, off-grid font-size or line-height (e.g. `22px` `leading-snug`), emoji/Unicode chrome, native `<select>`, card-in-card nesting, or cramped/flat hierarchy. |
| 3 | **States & Responsive** | Desktop (`1440px`), tablet (`1024px`), and mobile (`375px`) render with **zero page horizontal overflow** (`documentElement.scrollWidth === clientWidth`); mobile tables reflow cleanly; touch targets `>= 44x44px` at `<= 1024px`; `Select` supports `ArrowDown`/`ArrowUp`/`Escape`; Actor filter includes Frontstage/Backstage/Support/Recovery; empty/missing optional v1.2 fields degrade gracefully. | Page horizontal scroll overflow, mobile table overflow, missing keyboard listbox nav, broken actor filtering, tiny tap targets, or broken empty/missing-field states. |
| 4 | **Benchmark Bar** | Side-by-side check against 3 top editorial/data UI references (e.g., Linear, Stripe Docs, Vercel): spacing rhythm, tabular numbers, alignment, and copy clarity hold up with no crude visual gaps. | Misaligned labels, inconsistent vertical rhythm, raw internal IDs (`inv-01`, `catalogIds`) leaking to UI. |
| 5 | **Scope & Non-Goal Hygiene** | `git diff` touches **only** files inside Allowed Scope; zero Non-Goal violations; zero stray files (`__pycache__`, hand-edited demos without regen, unrequested dependency/version bumps). | Touched forbidden files, silent scope creep, or unrequested refactors. |

---

## Part B — CX Blueprint Content Rubric (For Service Blueprint Outputs)

Aligned with [`evals/ab-log.md`](./ab-log.md). Score each axis **`0` / `0.5` / `1.0` / `1.5` / `2.0`** (Max **10.0**).  
**Pass Floor:** Total **`>= 8.0 / 10.0`** and no axis **`< 1.5`**.

1. **Experience Promise & Ineligible / Edge Outcomes** (`0–2`)
2. **Behavioral Laws (`hygiene` vs. 1–2 `signature-peak` & `positive-ending`)** (`0–2`)
3. **Wait Psychology (`0.1s / 1s / >10s`) & Hidden Back-End Seams** (`0–2`)
4. **Closed-Loop Redesign & Empowered Frontline Recovery** (`0–2`)
5. **Balanced Measurement (4 Core KPIs + CES/NPS + Drop-Off Loop) & Clean Verified HTML** (`0–2`)

---

## Required Checker Output Format

```markdown
## CHECKER VERDICT: [PASS / REJECT]

### Scores
- Axis 1: X/5 — [1-line evidence]
- ...

### Blockers (Must fix before merge)
1. [File:Line or Screenshot area] — [Exact violation & required fix]

### Taste / Polish Gaps (Compared to benchmark)
1. [Location] — [Specific quantitative fix]
```

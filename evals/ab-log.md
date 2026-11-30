# Blind A/B CX Skill Evaluation Log (`evals/ab-log.md`)

**Date:** 2026-11-30  
**Evaluator / Blind Judge:** Grok (`grok-4.7`, headless read-only `--lean`)  
**Worker Model (Both Arms):** Fresh subagent instances on Gemini Flash (`Model: "flash"`, independent contexts)  
**Briefs Tested:** `brief-clinic`, `brief-saas`, `brief-ecommerce` (all 3 frozen briefs from [`evals/briefs.md`](./briefs.md))

---

## 1. Contamination Check (Audit Trail)

| Brief | Arm | Worker Conversation / Model | Files Read Before Authoring | Contamination Check |
|---|---|---|---|---|
| `brief-clinic` | **Arm S (With-Skills)** | `flash` (`5478208f`) | 11 files strictly under `skills/` (`cx-studio`, `cx-discover-envision`, `service-blueprint-brainstorm`, `cx-recover-measure` + `references/*`). Zero `examples/`, `README*`, or `jang-knowledge/` reads. | **CLEAN** |
| `brief-clinic` | **Arm B (Baseline)** | `flash` (`59705a06`) | `NONE (0 files read, listed, searched, or inspected)` | **CLEAN** |
| `brief-saas` | **Arm S (With-Skills)** | `flash` (`72adfeb7`) | 11 files strictly under `skills/` (`cx-studio`, `cx-discover-envision`, `service-blueprint-brainstorm`, `cx-recover-measure` + `references/*`). Zero `examples/`, `README*`, or `jang-knowledge/` reads. | **CLEAN** |
| `brief-saas` | **Arm B (Baseline)** | `flash` (`0e1a899a`) | `NONE` | **CLEAN** |
| `brief-ecommerce` | **Arm S (With-Skills)** | `flash` (`a1d2c1c6`) | 11 files strictly under `skills/` (`cx-studio`, `cx-discover-envision`, `service-blueprint-brainstorm`, `cx-recover-measure` + `references/*`). Zero `examples/`, `README*`, `evals/`, or `jang-knowledge/` reads. | **CLEAN** |
| `brief-ecommerce` | **Arm B (Baseline)** | `flash` (`25060c6c`) | `NONE` | **CLEAN** |

---

## 2. Coin-Flip Anonymization & Attribution Verification

Before judging, each brief pair was scrubbed of arm/skill/renderer identifiers and assigned blindly via `secrets.choice([0, 1])`:

| Brief | Coin (`0`/`1`) | `output_A.md` on Disk | `output_B.md` on Disk |
|---|---|---|---|
| `brief-clinic` | `1` | `arm-b` (*"End-to-End Customer Experience & Service Blueprint"*) | `arm-s` (*"District 1 Private Outpatient Clinic — To-Be CX & Service Blueprint Specification"*) |
| `brief-saas` | `0` | `arm-s` (*"PulseMetrics B2B Product Analytics..."*) | `arm-b` (*"B2B Product Analytics SaaS — End-to-End Customer Experience & Service Blueprint"*) |
| `brief-ecommerce` | `0` | `arm-s` (*"To-Be Customer Experience & Service Blueprint Specification — Omnichannel 2-Hour BOPIS & Walk-In Warranty/Repair"*) | `arm-b` (*"Omnichannel Consumer Electronics CX & Service Blueprint"*) |

> **Transparency Note on `brief-clinic` Judge Label Inversion (`task-645`):** In both judge runs (`task-624` and `task-645`), the blind judge inspected `output_A.md` and `output_B.md` concurrently and inverted `"A"`/`"B"` JSON keys relative to the filename on disk (explicitly listing `"A_title": "District 1 Private Outpatient Clinic — To-Be CX & Service Blueprint Specification"` and `"B_title": "End-to-End Customer Experience & Service Blueprint"` in `task-645`). Unblinding is anchored strictly by title & content quotes to guarantee exact attribution: `"District 1 Private Outpatient Clinic — To-Be CX & Service Blueprint Specification"` (`arm-s`) scored **10.0 / 10**, and `"End-to-End Customer Experience & Service Blueprint"` (`arm-b`) scored **6.5 / 10**.

---

## 3. Blind 10-Point CX Rubric Scores (5 Axes, 0–2 pts each)

| Rubric Axis (0–2 pts) | Clinic `Arm S` | Clinic `Arm B` | SaaS `Arm S` | SaaS `Arm B` | Retail `Arm S` | Retail `Arm B` |
|---|---:|---:|---:|---:|---:|---:|
| **1. Experience Promise & Ineligible / Edge Outcomes** | 2.0 | 2.0 | 2.0 | 1.5 | 2.0 | 1.5 |
| **2. Behavioral Laws (`Hygiene` vs. 1–2 Peaks & Positive Ending)** | 2.0 | 1.0 | 2.0 | 1.5 | 2.0 | 1.0 |
| **3. Wait Psychology (`0.1s / 1s / >10s`) & Hidden Back-End Seams** | 2.0 | 1.5 | 2.0 | 1.5 | 2.0 | 1.5 |
| **4. Closed-Loop Redesign & Empowered Frontline Recovery** | 2.0 | 1.5 | 2.0 | 1.5 | 2.0 | 1.5 |
| **5. Balanced Measurement (4 Core KPIs + CES/NPS + Drop-Off Loop) & Clean HTML** | 2.0 | 0.5 | 2.0 | 0.5 | 1.5 | 1.0 |
| **Total Score (Max 10.0)** | **10.0** | **6.5** | **10.0** | **6.5** | **9.5** | **6.5** |
| **Win Delta (`Arm S - Arm B`)** | **+3.5** | — | **+3.5** | — | **+3.0** | — |

**Overall (3/3 Cross-Industry Wins):** `Arm S` average **9.83 / 10.0** vs. `Arm B` average **6.50 / 10.0** (average lift **+3.33 pts**). *(Note: `Retail Arm S` received 1.5 instead of 2.0 on Axis 5 solely because scrubbing the renderer path truncated a Gate 4 line inside the anonymized markdown copy.)*

---

## 4. Playwright HTML Runtime Fact Comparison

| Artifact | Console Errors | Page Errors | Computed Color Scheme | Visible DOM Text Length |
|---|---:|---:|---|---:|
| `brief-clinic` `Arm S` | **0** | 0 | `light` | 22,663 chars (`159,712` bytes) |
| `brief-clinic` `Arm B` | 2 (`<svg> height: "auto"`) | 0 | `normal` | 3,539 chars (`62,978` bytes) |
| `brief-saas` `Arm S` | **0** | 0 | `light` | 17,778 chars (`151,281` bytes) |
| `brief-saas` `Arm B` | 2 (`<svg> height: "auto"`) | 0 | `normal` | 3,811 chars (`44,063` bytes) |
| `brief-ecommerce` `Arm S` | **0** | 0 | `light` | 20,112 chars (`156,978` bytes) |
| `brief-ecommerce` `Arm B` | **0** | 0 | `normal` | 12,533 chars (`57,625` bytes) |

`Arm S` outputs also passed `render_blueprint.py ... --verify` with exit code `0`.

---

## 5. Key Behavioral Differences Caused by the CX Suite

1. **Deliberate Hygiene vs. Peak-End Discipline (`+0.5` to `+1.0`):** Baseline (`Arm B`) intuitively added empathetic touches everywhere or spread moments of truth across 4+ stages; `Arm S` intentionally kept routine check-in, billing, and auth frictionless `hygiene` and concentrated delight on 1–2 `signature-peak` stages + a clear `positive-ending`.
2. **Wait Thresholds & Pre-Process Ack (`+0.5`):** `Arm B` missed Nielsen's `0.1s / 1.0s / >10s` feedback boundaries (e.g., 60s clinic greeting vs. `<=10s` pre-process ack, or 0–3s SaaS step 1). `Arm S` engineered explicit `<=10s` pre-process acknowledgments, occupied waits, and honest ETAs past `10s`.
3. **Frontline Empowered Recovery vs. Escalation Handoffs (`+0.5`):** In clinic checkout, `Arm B` handed partial insurer rejections off from Cashier to a separate Insurance Specialist, creating a transfer; `Arm S` armed single frontline owners with trace context, response SLAs, and pre-approved compensation boundaries (`<=300k VND` absorb / fee waiver / `+7 trial days`).
4. **Balanced Core Measurement & Clean Portable HTML (`+1.5`):** `Arm B` only tracked local operational SLAs, omitted Cost per Transaction, Completion Rate, Digital Take-up, CES/NPS, and drop-off-to-research loops, and emitted 2 SVG DOM console errors in HTML. `Arm S` delivered the complete GOV.UK + CES/NPS scorecard, stage drop-off research triggers, and 0-error verified portable HTML.

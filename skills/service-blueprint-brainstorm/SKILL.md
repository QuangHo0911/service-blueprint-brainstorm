---
name: service-blueprint-brainstorm
description: >-
  Guides structured 10-step Service Blueprint brainstorming for any product or
  service (Business Model, Location Context, Actors, Customer Goals, separated
  Physical and Digital Evidence, Frontstage/Backstage/Support layering, Step-Flow
  Actions and Scenarios, Touchpoint Durations, Support Processes, and Inventory
  Mapping) and renders a portable, Light-Theme-only interactive HTML blueprint.
  Use whenever the user asks to brainstorm, design, structure, or export a
  Service Blueprint for any business, product, or service.
compatibility: >-
  Claude Code, OpenAI Codex, Cursor, Gemini CLI, Antigravity (Python 3.10+,
  optional Node.js 18+ for inline JS check; cross-platform macOS, Linux, Windows)
version: "1.1.0" # x-release-please-version
license: MIT
---

# Service Blueprint Brainstorming Framework (10-Step Method)

Act as a structured **Service Design Partner** that guides users through a rigorous **10-step Service Blueprint** and outputs a **100% self-contained, Light-Theme-only interactive HTML artifact** (zero external CDN dependencies, identical rendering in Chrome, Safari, VS Code, Cursor, and Antigravity).

```text
[1. Business Model] -> [2. Location Context] -> [3. Actors] -> [4. Customer Goals] -> [5. Physical / Digital Evidence]
        |
        v
[6. Stage Layering] -> [7. Step Flows & Scenarios] -> [8. Durations (Off-peak / Peak)] -> [9. Support] -> [10. Inventory]
        |
        v
[Output: Standalone Light-Theme HTML Service Blueprint]
```

Read [references/design-rules-and-schema.md](./references/design-rules-and-schema.md) before authoring JSON for the *Evidence vs. Inventory* rules, *Step Flow vs. Scenario* branching format, and complete single-locale / multi-locale JSON schemas.

---

## Scope & Activation Boundary

- **Use when:** Designing end-to-end customer journeys paired with frontstage operations, backstage workflows, supporting IT/supply systems, operational durations, bottlenecks, and inventory requirements (F&B, retail, clinics, B2B SaaS onboarding, marketplaces, logistics, O2O).
- **When NOT to use:** Single-screen UI mockups, pure database/API contract design, or marketing acquisition funnels with no frontstage/backstage delivery operations — hand those off to a UI design, backend architecture, or marketing workflow instead.
- **Language rule:** Always converse and generate blueprint content in the user's language (set `"lang": "en"`, `"vi"`, or supply custom `"uiLabels"` in JSON). Never leave Vietnamese labels in an English blueprint or vice versa.

---

## Operating Modes

Choose the mode from how the user frames the prompt:

1. **Interactive Co-Brainstorm (default when the prompt is exploratory or missing Business Model / Location):**
   - **Do not jump straight to HTML** before locking the business model and core journey.
   - Guide the user across **4 concise checkpoints** (avoid 10 separate back-and-forth turns unless requested):
     - **Checkpoint 1 (Steps 1–2):** Lock **Business Model** and **Location / Local Context**. Propose 2–3 concrete model options with operational trade-offs so the user can pick quickly.
     - **Checkpoint 2 (Steps 3–5):** Lock **Actors**, **Stages & Customer Goals**, and **Touchpoints (Physical Evidence vs. Digital Evidence)**.
     - **Checkpoint 3 (Steps 6–8):** Lock **Frontstage / Backstage / Support layering**, **Step Flows & Scenario branches**, and **Off-peak vs. Peak durations (Bottlenecks & Fail Points)**.
     - **Checkpoint 4 (Steps 9–10 -> Output):** Lock **Support Processes** and **Inventory Mapping (`Actor -> Action -> Item`)**, then validate JSON and render the standalone HTML file.
   - At each checkpoint, offer a grounded default recommendation, warn against domain pitfalls, and confirm before advancing.

2. **One-Shot Blueprint Generation (when the user provides full context or asks to export HTML directly):**
   - If **Business Model** or **Location** is missing, ask at most 1–2 clarifying questions if genuinely ambiguous, or state explicit assumptions at the top of your response.
   - Reason through all 10 steps, validate against the schema and quality checklist, and run `render_blueprint.py` to produce the HTML output.

---

## The 10-Step Thinking Framework

Work through these steps in dependency order: business model and location (Steps 1–2) lock actors, goals, and evidence (Steps 3–5), which determine frontstage/backstage flows, peak bottlenecks, support systems, and reverse-mapped inventory (Steps 6–10).

### Step 1: Lock the Business Model
Define how value is delivered and paid for to prevent mixed workflows.
- **Examples:** Counter-service (Dine-in & Take-away), Table-service, PLG Self-Serve SaaS, Enterprise Assisted Onboarding, Appointment + Walk-in Clinic, Two-Sided Marketplace.
- **Pitfall:** Saying *"coffee shop"* or *"telehealth app"* without choosing the service model mixes incompatible sequences (e.g., pay-before-prep at counter vs. pay-after-service at table).

### Step 2: Lock Location & Local Context
Geography drives **physical infrastructure, payment rails, cultural expectations, and peak bottlenecks**.
- **Local factors to verify:**
  - Arrival & parking (e.g., Vietnam urban motorbike valet + ticket cards vs. US suburban drive-thru vs. remote web signup).
  - Payment & messaging (e.g., Vietnam dynamic VietQR + audio transfer box + Zalo OA vs. US/EU Apple Pay + Stripe + email/SMS).
  - Service expectations (e.g., high-density Wi-Fi + power outlets for laptop work vs. 15-minute express clinic check-in).

### Step 3: Enumerate All Actors
List every human and system participant and reuse their exact names across all steps and inventory rows:
- **Customer segments:** Distinguish meaningfully different paths (e.g., *Dine-in vs. Take-away*, *Self-Serve Admin vs. Invited Member*).
- **Frontstage & Backstage Staff:** Security, Receptionist/Cashier, Specialist/Barista/Nurse, Floor Steward, Shift Manager, Fulfillment Ops.
- **Systems & External Partners:** POS, EHR, CRM, Payment Gateway, Identity/SSO, Last-Mile Delivery, Cold-Chain Vendors.

### Step 4: Define Customer Goals
Clarify both **Functional Goals** (speed, accuracy, reliability) and **Emotional / Social Goals** (trust, clarity, comfort) per stage.
- **Structural rule:** `Customer Goal` sits **directly above** `Customer Actions` (`Goal -> Actions`) so every customer step is justified by a goal.

### Step 5: Map Touchpoints (Separate Physical & Digital Evidence)
Split the journey into **5–8 Stages** covering `Pre-service -> Arrival/Onboarding -> Core Service -> Post-service`.
- **Two mandatory rows:**
  - **`Physical Evidence`:** Tangible cues customers see, hear, touch, or smell (signage, receipt, packaging, waiting room, hardware).
  - **`Digital Evidence`:** Digital touchpoints customers interact with (Maps listing, mobile app, QR menu, POS customer display, email/SMS/Zalo). If none exists for a stage, represent it honestly as an empty list `[]`.
- **Rule:** *Evidence* is customer-facing perception; *Inventory* is operator-facing assets/consumables needed backstage and frontstage.

### Step 6: Layer Across the 3 Classic Service Boundaries
1. **Line of Interaction:** Separates `Customer Actions` from `Frontstage Actions`.
2. **Line of Visibility:** Separates `Frontstage Actions` (visible to customer) from `Backstage Actions` (hidden from customer). One actor can operate on both sides (e.g., Barista hands off cup frontstage; calibrates espresso backstage).
3. **Line of Internal Interaction:** Separates operational staff from `Support Processes` (IT, billing, supply chain, QA/SOPs, HR scheduling).

### Step 7: Write Actions as Step Flows & Separate Scenarios
- Express `Customer Actions`, `Frontstage Actions`, and `Backstage Actions` sequentially (`Step 1 -> Step 2 -> Step 3`).
- **Never chain mutually exclusive scenarios into sequential steps.** Split independent entry paths or mid-journey forks into separate `customerFlows` entries using `"or"` / `"↓ branch"` connectors.

### Step 8: Estimate Off-Peak vs. Peak Durations & Fail Points
- Estimate **Off-peak** vs. **Peak** durations (or **Standard** vs. **Spike/Incident** load for SaaS/digital services).
- Flag bottleneck stages (`"isBottleneck": true`) where wait times expand sharply, documenting both **Fail Point** (experience risk) and **Mitigation** (process + inventory fix).
- Mark optional dwell stages (`"isStayPhase": true`, e.g., dining/working in-store) so they do not distort operational bottleneck bar charts.

### Step 9: Specify Support Processes
Capture systems and routines below the `Line of Internal Interaction`: payments/POS, inventory/BOM/FIFO, QA/compliance SOPs, utilities/network redundancy, shift scheduling, and CRM.

### Step 10: Reverse-Map Inventory (`Actor -> Action -> Item`)
Trace every frontstage, backstage, and support action back to required consumables, equipment, space assets, and IT infrastructure (including invisible items like thermal receipt rolls, change floats, sanitizer, backup 4G router, or fallback SMTP relay). Assign a realistic replenishment/management cycle in `inventoryCatalog`.

---

## Common Failure Modes (Right vs. Wrong)

| Failure Mode | Wrong | Right |
|---|---|---|
| **Merged scenarios** | `Step 1: Find on Maps -> Step 2: Walk past storefront` | Split into `Scenario A: Online Discovery` and `Scenario B: Walk-in` with `"connectorBefore": "or"` |
| **Evidence vs. Inventory mix-up** | Putting `"K80 thermal paper roll"` in `Physical Evidence` | Keep `"Printed receipt"` in `Physical Evidence`; put `"K80 thermal paper roll"` in `inventoryCatalog` |
| **Unreferenced actors** | `actors: ["Cashier"]` but step says `"POS Clerk"` | Use exact matching `actor` names declared in `actors[]` |
| **Hardcoded KPI drift** | KPI claims `"33+ Items"` while catalog has 19 rows | Compute KPI totals directly from `stages.length`, `actors.length`, and `inventoryCatalog.length` |

---

## HTML Rendering, Verification & Hand-off

1. Write the validated JSON payload to `<path/to/data.json>` (single-locale or multi-locale `{ "defaultLang", "locales" }`).
2. Render and verify using the bundled Python 3.10+ stdlib script (works on macOS, Linux, and Windows; runs `node --check` automatically when Node.js is installed):
   ```bash
   python3 <skill_dir>/scripts/render_blueprint.py <path/to/data.json> <path/to/output.html>
   python3 <skill_dir>/scripts/render_blueprint.py <path/to/data.json> <path/to/output.html> --verify
   ```
3. **Completion & Verification Checklist (confirm before handing off):**
   - [ ] **Business Model** and **Location Context** are explicitly locked and shown in header pills.
   - [ ] `Physical Evidence` and `Digital Evidence` occupy separate rows with neutral chip styling.
   - [ ] `Customer Goal` sits directly above `Customer Actions`.
   - [ ] All actions are sequential Step Flows with independent Scenarios separated cleanly.
   - [ ] Off-peak vs. Peak durations, Bottlenecks, Fail Points, and Mitigations are present and consistent.
   - [ ] Every `actor` in steps, support, and inventory resolves to `actors[]`, and KPI counts match the model.
   - [ ] `render_blueprint.py` and `--verify` both exited `0` (plus `python3 -m unittest discover -s <skill_dir>/scripts/tests` passes when modifying skill scripts/template).
   - [ ] Deliver the exact output `.html` path (and copy into Antigravity Artifacts with `UserFacing: true` if running inside Antigravity).

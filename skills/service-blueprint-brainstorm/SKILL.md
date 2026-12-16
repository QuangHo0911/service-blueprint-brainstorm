---
name: service-blueprint-brainstorm
description: CX-first interactive Service Blueprinting skill that transforms customer discovery and an Experience Promise into a structured end-to-end blueprint, closed-loop failure mitigations, operational inventory, and a portable Light-Theme-only CX Handbook HTML via render_blueprint.py. Use when mapping customer flows, Physical/Digital Evidence, Frontstage/Backstage/Support lanes, Off-peak vs. Peak durations, and inventory. Do not use for skipping discovery when customer goals are unknown, or for visual UI styling outside service journeys.
compatibility: Portable across Claude Code, Codex, and Antigravity on macOS, Linux, and Windows. Pairs with cx-studio, cx-discover-envision, and cx-recover-measure. Requires Python 3.9+ for scripts/render_blueprint.py.
version: "1.3.0" # x-release-please-version
license: MIT
---

# Service Blueprint Brainstorm (CX-First Edition)

Turn an Experience Promise and customer journey into an operationally grounded, seam-free **Service Blueprint & CX Handbook** exported as a zero-dependency Light-Theme HTML artifact.

Consult:
- [references/service-blueprint-ontology.json](references/service-blueprint-ontology.json) — canonical OWL 2 DL / JSON-LD domain ontology of Service Blueprint classes, properties, named relationships, boundary lines, formal axioms, and competency questions. Read before authoring or auditing blueprint JSON.
- [references/design-system-ontology.json](references/design-system-ontology.json) — canonical 9-primitive Design System Ontology (component, 3-tier token, slot, pattern, rule, hierarchy, flow, gate, ruling) governing shadcn/ui + Tailwind CSS v4, Primary Blue `#2563eb`, and 16px Golden Ratio (1.618) 4px-grid typography.
- [references/cx-blueprinting-and-seams.md](references/cx-blueprinting-and-seams.md) — outside-in seam hiding, wait engineering, and closed-loop To-Be redesign rules.
- [references/design-rules-and-schema.md](references/design-rules-and-schema.md) — strict `Evidence` vs. `Inventory` separation, `customerFlows` branching rules, v1.1 core + optional v1.2 CX Handbook JSON schema, and color/parity contracts.

## When Not to Use

- Do not use to invent an Experience Promise before customer discovery is framed (`cx-discover-envision` owns discovery first).
- Do not use for isolated visual UI mockups or component styling with no multi-stage service journey.

## Interactive Workflow

### Phase 1: Confirm CX Brief & Experience Promise (Outside-In First)
Before locking stages or operational lanes, confirm (from user input or prior `cx-discover-envision` output):
1. **Product, Model & Peak Window:** Exact business model, location, Off-peak vs. Peak Hours context.
2. **Experience Promise & Scenarios:** 1-sentence Experience Promise, target personas (including non-standard/ineligible outcomes), and mutually exclusive entry scenarios (`connectorBefore`).
3. **CX Stage Roles:** Mark each stage as `hygiene` (minimize effort to zero friction), `signature-peak` (1–2 deliberate memorable highlights), or `positive-ending` (clean, warm closure), plus target emotional curve (`1–5`).

*Checkpoint:* Confirm stages, Peak-End allocation, and Experience Promise with the user before detailing operations.

### Phase 2: Co-Brainstorm Every Stage Outside-In
Build each stage from the customer downward:
1. **Customer Layer:** `goal`, `physicalEvidence`, `digitalEvidence` (only customer-perceived artifacts), `customerFlows` (sequential steps or forked branches via `"or"` / `"↓ branch"`), plus `emotion` (`1–5`), `emotionNote`, `peakEndTag`, and `waitDesign` (`preProcessAck`, `occupiedStrategy`, `explanationCopy`, `completionFeedback`).
2. **Line of Visibility & Frontstage:** Visible employee/UI actions (`frontstageSteps`) linked cleanly to `actors[]`.
3. **Line of Interaction & Backstage / Support:** Hidden prep, QA, and unified system orchestration (`backstageSteps`, `support`) so customers never bridge back-end silos or repeat info.
4. **Closed-Loop Bottleneck & Recovery Integration:** For every `failPoint` and Peak bottleneck (`isBottleneck: true`), integrate **concrete To-Be upgrades** directly into `frontstageSteps` / `backstageSteps` / `support` / `inventoryMapping` *and* attach an empowered frontline `recoveryPlaybook` (paired with `cx-recover-measure`).
5. **Strict Operational Inventory:** Populate `inventoryCatalog` (unique IDs such as `"inv-01"`) and stage `inventoryMapping` with realistic consumables, equipment, space, and IT tools—preserving the `Evidence` vs. `Inventory` distinction.

*Checkpoint:* Summarize bottlenecks, closed-loop To-Be fixes, `cxScorecard`, and `validationPlan` with the user (or ask clarifying questions if hardware/cost assumptions affect feasibility).

### Phase 3: Render & Verify Portable HTML Handbook
1. Write `<slug>.json` matching [references/design-rules-and-schema.md](references/design-rules-and-schema.md). (Use single-locale object or multi-locale `{ "defaultLang": "...", "locales": { ... } }`.)
2. Render and validate with the bundled script:
   ```bash
   python3 scripts/render_blueprint.py <input.json> <output.html> --verify
   ```
3. Run the automated test suite after any template or script edits:
   ```bash
   PYTHONDONTWRITEBYTECODE=1 python3 -m unittest discover -s scripts/tests -v
   ```

## Quality Gates (Soft Gate + Hard Gate)

Every Service Blueprint creation or edit MUST pass both the **Soft Gate** (semantic, UX, visual, and responsive audit) and the **Hard Gate** (automated blocking checks in `render_blueprint.py` + `unittest`):

### Soft Gate Checklist (`SG-01` → `SG-08`)
- **SG-01 (Outside-In CX & Evidence Separation):** Customer goals, `physicalEvidence`/`digitalEvidence` (customer-perceived only), branching `customerFlows` (`connectorBefore`), and closed-loop fail-point mitigations are wired into stages, actors, and inventory.
- **SG-02 (KPI Truth & Semantic Accents):** KPIs match exact counts (`Stages`, `Lanes`, `Actors`, `Inventory`); sibling KPIs share unified `H3 (20px)` tabular role; `accent="dynamic"` maps Off-peak to `primary` Blue and Peak to `warning` Amber; `accent="warning"` renders `warning` Amber.
- **SG-03 (100% Design System Adoption):** Never bypass `blueprint-template.html` or `ui/src/components/ui/*` primitives; zero card-in-card nesting; zero off-grid typography (`leading-snug`) or spacing (`3px`/half-steps).
- **SG-04 (Zero Page Horizontal Overflow):** Verified at `1440×900`, `1024×768`, and `375×812` that `document.documentElement.scrollWidth === document.documentElement.clientWidth` on all tabs and mobile tables reflow cleanly.
- **SG-05 (Full Interactive Parity):** Actor filter highlights Frontstage, Backstage, Support, and Recovery; `Select` supports `ArrowDown`/`ArrowUp`/`Home`/`End`/`Escape`; Matrix stage range updates accurately across scroll/tab/locale changes; touch targets `>= 44×44px` at `<= 1024px`.
- **SG-06 (No Console Errors & Clean Typography):** Live browser load reports `0` console/page errors, clean AA contrast, and no broken hyphenation in Topbar `<h1>`.
- **SG-07 (Ontology & Storybook Sync):** Any UI/token change stays synced with `references/design-system-ontology.json`, compiled `resources/blueprint-template.html`, and `docs/design-system/index.html`.
- **SG-08 (No Unconfirmed CapEx & Clean Outputs):** Never invent expensive CapEx hardware without user confirmation; never hand-edit rendered HTML outputs.

### Hard Quality Rules (`DS-01` → `DS-10` & `IG-01` → `IG-05`)

- **No Dark-Mode Contamination:** `blueprint-template.html` is strictly `color-scheme: light`. Never add dark-mode overrides or external CDN dependencies.
- **Design System Hard Gate (`DS-01` → `DS-10`, auto-enforced by `render_blueprint.py`):** Every blueprint creation or edit MUST pass all 10 Design System Hard Gates enforced automatically inside `render_blueprint.py`: Light-Theme Primary Blue `#2563eb` with zero purple/gradients/box-shadow/CDN (`DS-01`), strict 3-tier token aliasing with zero raw `#hex` outside `:root` (`DS-02`), Golden Ratio 1.618 4px-grid font sizes `{12, 16, 20, 24, 32, 40}px` AND 4px-grid line-heights `{16, 24, 28, 32, 40, 48}px` with `"Be Vietnam Pro"` (`DS-03`), strict 4 non-zero radii (`DS-04`), accessible shadcn/ui controls & 16×16 SVG icons (`DS-05`), balanced CSS delimiters (`DS-06`), 3 ontology-ordered boundary lines (`DS-07`), `IG-05` + `design-system-ontology.json` token sync (`DS-08`), Matrix `position: relative` containment + mobile `<= 640px` table block reflow + `>= 44px` `.cx-curve-node` touch targets (`DS-09`), and zero `--primitive-*` leaks outside `:root` + zero dead Tier-3 component tokens (`DS-10`). Never hand-write custom HTML/CSS outside `render_blueprint.py` and `blueprint-template.html`.
- **Strict Inventory Allocation Gate (`IG-01` → `IG-05`):**
  - **IG-01 (Atomic Item):** Every entry in `inventoryMapping[].items[]` and `inventoryCatalog[].item` must be **1 independent item/tool/account**—never bundle multiple items with `,`, `;`, ` & `, ` + `, ` và `, ` and `, or ` kèm ` (even inside parentheses). Slash alternatives for the same single role (e.g., `Laptop / iPad`, `Chổi quét sân/vỉa hè`) are allowed.
  - **IG-02 (Stage Actor Alignment):** Every `inventoryMapping[].actor` must actually execute an action in that stage's `frontstageSteps`, `backstageSteps`, or `support`.
  - **IG-03 (1-to-1 Traceability):** Every `inventoryMapping` entry must declare `catalogIds` matching `items` 1-to-1, with zero orphan IDs in `inventoryCatalog`.
  - **IG-04 (Cross-Locale Parity):** Multi-locale bundles must match item counts and `catalogIds` per stage mapping.
  - **IG-05 (No Inventory IDs in HTML UI):** Internal IDs (`inv-01`, `catalogIds`) stay strictly in JSON data for validation—never display them in rendered HTML UI chrome or inside human-facing item names.
- **No Unwired Fail-Point Fixes:** Never describe a mitigation or recovery idea in `failPoints[]` without wiring its operational steps, actor owner, and inventory items into the To-Be stages.
- **Mandatory Verification:** Always finish by running `render_blueprint.py <input.json> <output.html> --verify` and confirming exit code `0`.

## Handoff

After verification passes, hand off the verified HTML and blueprint JSON to `cx-recover-measure` (if recovery playbooks or KPI scorecard fields were not yet attached) or present the completed To-Be CX Handbook alongside its `--verify` exit status.

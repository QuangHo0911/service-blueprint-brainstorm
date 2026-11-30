# Service Blueprint Design Rules & JSON Schema Reference

Reference guide for `service-blueprint-brainstorm` covering core conceptual boundaries, anti-hallucination formatting rules, and the exact JSON input schema for `scripts/render_blueprint.py`.

---

## 1. Core Design Rules

### A. `Evidence` vs. `Inventory Item`
| Criterion | Evidence (Physical / Digital) | Inventory Item |
|---|---|---|
| **Perspective** | **Customer** (what the customer sees, touches, hears, or smells to judge quality) | **Operations** (consumables, equipment, space assets, and IT tools an Actor needs to execute an Action) |
| **Blueprint placement** | Top two touchpoint lanes (`Physical Evidence` & `Digital Evidence`) | Operational layer mapped to Frontstage, Backstage & Support |
| **Evidence-only examples** | Ambient scent, background music, AC comfort, 4.8-star Google Maps rating | *(Not stocked in inventory)* |
| **Inventory-only examples** | *(Below Line of Visibility — hidden from customer)* | K80 thermal paper rolls, cup date stickers, opening cash float, backup 4G SIM, sanitizer |
| **Overlap zone** | Take-away cup (clean print, sturdy feel?), buzzer pager (clean, intuitive?) | Take-away cup (Par level, unit cost?), buzzer pager (16–20 units, charging dock count?) |

### B. Sequential `Step Flow` & `Scenario` Branching
1. Always write actions sequentially: `Step 1 -> Step 2 -> Step 3...` in `customerFlows`, `frontstageSteps`, and `backstageSteps`.
2. Never chain two mutually exclusive situations into sequential steps. Split them into separate objects inside `customerFlows`:
   - **Independent entry scenarios** (e.g., *Online Discovery* vs. *Walk-in*): set `"connectorBefore": "or"` (or `"hoặc"` in Vietnamese) on Scenario B.
   - **Mid-stage fork** (e.g., shared arrival then branching into *Dine-in* vs. *Take-away*):
     - Shared block: `"connectorBefore": null`
     - Branch A: `"connectorBefore": "↓ branch"` (or `"↓ rẽ nhánh"`)
     - Branch B: `"connectorBefore": "or"` (or `"hoặc"`)

#### Right vs. Wrong `customerFlows` Example
```json
// WRONG: Chaining two mutually exclusive scenarios in one flow
{
  "customerFlows": [
    {
      "label": null,
      "connectorBefore": null,
      "steps": [
        { "num": 1, "text": "Searches Google Maps reviews." },
        { "num": 2, "text": "Walks past storefront by chance and enters." }
      ]
    }
  ]
}

// RIGHT: Split independent paths with connectorBefore
{
  "customerFlows": [
    {
      "label": "Scenario A: Online Discovery",
      "connectorBefore": null,
      "color": "c1",
      "steps": [{ "num": 1, "text": "Checks Google Maps ratings, menu, and parking notes." }]
    },
    {
      "label": "Scenario B: Walk-in",
      "connectorBefore": "or",
      "color": "c4",
      "steps": [{ "num": 1, "text": "Spots storefront signage and steps in." }]
    }
  ]
}
```

### C. Visual Portability & Light-Theme Contract
- **Light-Theme Only:** `color-scheme: light` with high-contrast neutral surfaces and zero dark-mode overrides or host CSS variables.
- **Unified Neutral Evidence Chips:** Both `Physical Evidence` and `Digital Evidence` render neutral light chips (`--content` / `--card`) differentiated only by lane dot color (`--dot-physical` / `--dot-digital`) so they do not compete with colored Actor or Scenario badges.
- **Goal-to-Action Alignment:** `Customer Goal` sits directly above `Customer Actions` with a downward arrow (`↓`).

---

## 2. Input JSON Schema (`data.json`)

`scripts/render_blueprint.py` supports two input shapes:

1. **Single-Locale Blueprint** (auto-wrapped into `{ "defaultLang": lang, "locales": { lang: data } }`):
   Pass a single blueprint object with `"lang": "en"` (or `"vi"`, etc.). Include optional `"uiLabels"` to localize chrome into any language beyond built-in `en` and `vi`.
2. **Multi-Locale Blueprint** (enables the `VI | EN` switcher in the toolbar):
   ```json
   {
     "defaultLang": "vi",
     "locales": {
       "vi": { "...blueprint object..." },
       "en": { "...blueprint object..." }
     }
   }
   ```
   When multiple locales are provided, `render_blueprint.py` enforces **cross-locale parity**: identical stage count, ordered stage `id`s and `code`s, `actors` count, `inventoryCatalog` count, and `failPoints` count.

### Blueprint Object Schema

```json
{
  "lang": "en",
  "title": "Service Blueprint — [Product or Service Name]",
  "subtitle": "Concise summary of service model, target customer, and scope.",
  "businessModel": "e.g., Counter-Service (Dine-in & Take-away)",
  "location": "e.g., Ho Chi Minh City, Vietnam",
  "offPeakLabel": "Off-peak",
  "peakLabel": "Peak Hours",
  "peakDescription": "e.g., 7:30–9:30 AM, 12:30–2:00 PM",
  "timeUnit": "min",
  "stayPhaseNote": "Optional note explaining optional dwell stages where isStayPhase is true.",
  "uiLabels": {
    "badgeBlueprint": "Service Blueprint"
  },
  "kpis": [
    {
      "label": "Blueprint Structure",
      "valueOffPeak": "7 Stages • 9 Lanes",
      "valuePeak": "7 Stages • 9 Lanes",
      "accent": "default"
    },
    {
      "label": "Express Flow",
      "valueOffPeak": "6 – 11 min",
      "valuePeak": "16 – 30 min",
      "accent": "dynamic"
    }
  ],
  "actors": [
    { "name": "Cashier", "label": "Cashier / Order", "color": "c1" },
    { "name": "System", "label": "IT / Support Systems", "color": "c6" }
  ],
  "stages": [
    {
      "id": 1,
      "code": "S1",
      "name": "1. Stage Name",
      "en": "Short Subtitle",
      "goal": "Customer goal that motivates the actions below.",
      "timeOffPeak": "2 – 5 min",
      "timePeak": "2 – 5 min",
      "maxOff": 5,
      "maxPeak": 5,
      "isStayPhase": false,
      "isBottleneck": false,
      "physicalEvidence": ["Storefront signage"],
      "digitalEvidence": ["Google Maps listing"],
      "customerFlows": [
        {
          "label": "Scenario A: Online Discovery",
          "connectorBefore": null,
          "color": "c1",
          "steps": [
            { "num": 1, "text": "Step 1..." },
            { "num": 2, "text": "Step 2..." }
          ]
        }
      ],
      "frontstageSteps": [
        { "step": "Step 1", "actor": "Cashier", "text": "Visible frontstage action..." }
      ],
      "backstageSteps": [
        { "step": "Step 1", "actor": "Cashier", "text": "Hidden backstage action..." }
      ],
      "support": [
        { "actor": "System", "text": "Supporting platform or SOP..." }
      ],
      "failPoint": "Key breakdown risk at this stage.",
      "mitigation": "Specific process or inventory mitigation.",
      "inventoryMapping": [
        {
          "actor": "Cashier",
          "action": "Specific action",
          "items": ["Item 1", "Item 2"],
          "catalogIds": ["inv-01"]
        }
      ]
    }
  ],
  "inventoryCatalog": [
    {
      "id": "inv-01",
      "item": "Inventory item name",
      "cat": "Category",
      "actor": "Cashier",
      "action": "Action supported",
      "stage": "S1 • Stage Name",
      "cycle": "Replenishment / inspection cycle"
    }
  ],
  "failPoints": [
    {
      "stage": "S5 • Prep",
      "title": "Bottleneck title",
      "impact": "Customer or operational impact",
      "fix": "Actionable fix integrated into To-Be stage flow"
    }
  ],

  "// OPTIONAL v1.2 CX HANDBOOK LAYERS (100% backward-compatible with v1.1)": "",
  "experiencePromise": {
    "headline": "One-sentence To-Be promise customers experience end-to-end.",
    "pillars": ["Effortless Hygiene", "1-2 Signature Peaks", "Empowered Recovery"],
    "antiPatterns": ["Never force repeated info across counters or channels."]
  },
  "targetPersonas": [
    {
      "name": "Commuter / Edge Case",
      "jtbd": "Complete task rapidly with transparent ETA.",
      "edgeOutcome": "Clear fallback or respectful redirect when ineligible/out-of-stock."
    }
  ],
  "cxScorecard": [
    {
      "metric": "Completion Rate",
      "category": "GOV.UK Core KPI",
      "baseline": "82%",
      "target": ">= 96%",
      "cadence": "Weekly",
      "owner": "Service Lead"
    }
  ],
  "validationPlan": [
    {
      "stage": "S5",
      "dropOffSignal": "Queue abandon > 4% or Peak wait > 7 min",
      "researchQuestion": "Why do waiting guests feel uncertain before drink handoff?",
      "method": "5-user intercept interviews + time-motion check",
      "cadence": "Bi-weekly"
    }
  ]
}
```

### Optional v1.2 Per-Stage CX Fields (inside `stages[]`)
Every `stage` in `stages[]` may optionally include:
- `"cxRole"`: `"hygiene"` | `"signature-peak"` | `"positive-ending"`
- `"emotion"`: integer `1`–`5` (visualizes the interactive CX Emotion Curve in the Blueprint matrix; optional `emotionPeak` or `emotionNote` string)
- `"peakEndTag"`: short badge label highlighting Peak-End intent (e.g., `"Signature Peak #1"`, `"Positive Ending"`)
- `"waitDesign"`:
  ```json
  {
    "preProcessAck": "Immediate greeting / ticket confirmation <= 10s",
    "occupiedStrategy": "Live tasting counter or progress view while waiting",
    "explanationCopy": "Honest ETA shown above 10s delays",
    "completionFeedback": "Chime + app alert when ready"
  }
  ```
- `"recoveryPlaybook"`:
  ```json
  {
    "trigger": "Observable failure trigger at this stage",
    "owner": "Role name matching actors[]",
    "sla": "<= 60s on-site",
    "action": "Low-effort first-contact fix with zero transfers",
    "compensation": "Clear goodwill / remake boundary"
  }
  ```

### Valid Tokens & Integrity Checks
- **Allowed `color` values:** `c1` (Blue), `c2` (Emerald), `c3` (Cyan), `c4` (Purple), `c5` (Orange), `c6` (Slate), `primary`, `success`, `warning`, `error`.
- **Allowed KPI `accent` values:** `default`, `primary`, `warning`, `dynamic` (automatically switches from `primary` in off-peak to `warning` in peak mode).
- **Allowed `cxRole` values (when provided):** `hygiene`, `signature-peak`, `positive-ending`.
- **Allowed `emotion` values (when provided):** integer `1` through `5`.
- **Referential integrity enforced by `render_blueprint.py`:**
  - `stage.id` and `stage.code` must be unique within a blueprint (`stage.id` accepts integer or non-empty string).
  - Every `actor` in `frontstageSteps`, `backstageSteps`, `support`, `inventoryMapping`, `inventoryCatalog`, and `recoveryPlaybook.owner` must match an entry in `actors[]`.
  - If `inventoryCatalog` items define `id` and `inventoryMapping` defines `catalogIds`, every `catalogId` must exist in `inventoryCatalog`.
  - Cross-locale parity applies to `cxScorecard` and `validationPlan` counts when present across multiple locales.

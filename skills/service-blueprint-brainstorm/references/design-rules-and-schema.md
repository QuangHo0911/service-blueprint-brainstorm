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

### C. Visual Portability, 3-Tier Blue Tokens & shadcn/ui Contract (v3 Ontology-Governed)
- **Light-Theme Only & 3-Tier Token Aliasing (`design-system-ontology.json`):** `color-scheme: light` with strict `Primitive -> Semantic -> Component` CSS custom properties (`ui/src/styles/tokens.css`, compiled into `blueprint-template.html`). Neutral Zinc ramp (`#fafafa` canvas / `#ffffff` card / `#f4f4f5` muted) paired with Primary Blue (`#2563eb` primary / `#1d4ed8` hover / `#eff6ff` accent / `#bfdbfe` border), semantic `#b91c1c` (bottleneck/recovery), `#b45309` (Peak/warning), `#15803d` (healthy/physical), hairline `1px` separation, zero gradients, zero box shadows, zero purple chrome, and zero external CDN requests.
- **Strictly 1 Font Family & Golden Ratio 4px-Grid Type Roles (`DS-03`):** Strictly one `--font-sans` token aliasing `--primitive-font-sans` (`"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif`) with zero monospace fonts anywhere in CSS or JS chrome; numeric data uses `font-variant-numeric: tabular-nums`. Six roles derived from `max(12, round(16 * 1.618^(n/2) / 4) * 4)` with 4px-grid Vietnamese-safe line-heights: `Display` (`40px / 48px`), `Heading 1` (`32px / 40px`), `Heading 2` (`24px / 32px`), `Heading 3` (`20px / 28px`, also unified KPI value role), `Body` (`16px / 24px` baseline), `Caption` (`12px / 16px` floor). Zero off-grid font sizes (`13px`, `14px`, `18px`, `28px`).
- **Design System Hard Gate (`DS-01` → `DS-08`):** Automatically enforced on every `render_blueprint.py` render and `--verify` call to guarantee 100% compliance with Light-Theme Primary Blue, 3-tier tokens, 4px-grid Golden Ratio typography, 4 non-zero radii, accessible shadcn/ui controls, balanced CSS delimiters, ordered boundary lines, and `design-system-ontology.json` sync.
- **shadcn/ui Components + Tailwind CSS v4 Single-File Compilation:** Built from React + TypeScript + Tailwind CSS v4 + Radix-backed shadcn/ui components (`Button`, `Badge`, `Card`, `Input`, `Table`, `Tabs`, `Toggle`, `ToggleGroup`, `DropdownMenu`, `Select`, `Sheet`, `Toast`) in `ui/` and compiled as an offline classic IIFE bundle into `blueprint-template.html` (keeping `render_blueprint.py` 100% Python stdlib). Strictly 4 non-zero border-radius tokens (`4px`, `8px`, `12px`, `9999px`) with concentric nesting (`4px` inside `8px`), zero native `<select>` elements, and zero card-in-card wrappers.
- **16x16 SVG Icon Discipline & Gate Compliance:** Uniform-stroke (`stroke-width="1.5"`) inline `<SvgIcon />` components only (zero emojis or decorative Unicode like `★`, `✓`, `▼`, `↓`, `←`, `→`), `>= 44×44px` touch targets at `<= 1024px`, `@media (hover: hover)` guards on all hover rules, zero `100vw` widths, `requestAnimationFrame`-throttled scroll handlers, and `scroll-margin-top` on deep-linked Sheet sections.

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
      "valueOffPeak": "7 Stages • 5 Lanes",
      "valuePeak": "7 Stages • 5 Lanes",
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
          "items": ["Atomic Item 1", "Atomic Item 2"],
          "catalogIds": ["inv-01", "inv-02"]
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
- **Allowed `color` values:** `c1` (Ink / Primary), `c2` (Forest / Success), `c3` (Teal), `c4` (Zinc / Secondary), `c5` (Primary Blue Accent), `c6` (Slate / System), `primary`, `success`, `warning`, `error` (mapped onto neutral pills with semantic dot indicators on the Light-Theme Zinc + Primary Blue `#2563eb` surface).
- **Allowed KPI `accent` values:** `default`, `primary`, `warning`, `dynamic` (automatically switches from `primary` in off-peak to `warning` in peak mode).
- **Allowed `cxRole` values (when provided):** `hygiene`, `signature-peak`, `positive-ending`.
- **Allowed `emotion` values (when provided):** integer `1` through `5`.
- **Referential integrity & Inventory Allocation Gates (`IG-01` → `IG-05`) enforced by `render_blueprint.py`:**
  - `stage.id` and `stage.code` must be unique within a blueprint (`stage.id` accepts integer or non-empty string).
  - Every `actor` in `frontstageSteps`, `backstageSteps`, `support`, `inventoryMapping`, `inventoryCatalog`, and `recoveryPlaybook.owner` must match an entry in `actors[]`.
  - **IG-01 (Atomic Inventory Item):** Every `inventoryCatalog[].item` and `stages[].inventoryMapping[].items[]` string must represent **1 independent physical/digital item**—bundling multiple items via `,`, `;`, ` & `, ` + `, ` và `, ` and `, or ` kèm ` (including comma lists inside parentheses) fails validation. Slash `/` alternatives for the same single role (e.g., `Laptop / iPad`, `Chổi quét sân/vỉa hè`) and no-space abbreviations (`F&B`, `Wi-Fi`) are permitted.
  - **IG-02 (Stage Actor Alignment):** Every `inventoryMapping[].actor` in a stage must match an actor that executes at least one step in that stage's `frontstageSteps`, `backstageSteps`, or `support`.
  - **IG-03 (1-to-1 Catalog Traceability):** Every `inventoryCatalog` record requires a unique `id`, every `inventoryMapping` entry requires `catalogIds` matching `items` 1-to-1 (`len(items) == len(catalogIds)`), and every catalog ID must be referenced by at least one stage (zero orphans).
  - **IG-04 (Cross-Locale Parity):** Multi-locale bundles enforce exact parity for `stages`, `actors`, `inventoryCatalog`, `failPoints`, `cxScorecard`, `validationPlan`, and per-stage `inventoryMapping` item counts & `catalogIds`.
  - **IG-05 (No Inventory IDs in HTML UI):** Internal inventory IDs (`inv-01`, `catalogIds`) are strictly machine metadata—never rendered in HTML UI chrome or embedded in human-facing item text.

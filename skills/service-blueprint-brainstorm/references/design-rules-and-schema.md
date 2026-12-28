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

### C. Visual Portability & Monochrome Light-Theme Contract (v2 Editorial Board + Drawer)
- **Light-Theme Only (Design System v1.2.0):** `color-scheme: light` warm-paper canvas (`#faf7f2` / `#ffffff` surface / `#f4f4f5` raised tint, synced from `~/Products/design-system` into `design/core-palette.css` + `design/ds.manifest.json`) with one accessible Navy accent (`#000080`, AAA `14.98:1` on `#faf7f2`, `16.01:1` on `#ffffff`, `13.89:1` on `#e8efff`, white on `#000080` `16.01:1`), unified semantic status tokens (`info`: `#10149f` / `#e8efff` / `#b3c7ff`; `danger`: `#881337` / `#ffe4e6` / `#fecdd3` AAA `7.97:1`; `warn`: `#92400e` / `#fef3c7` / `#fcd34d` AA `6.37:1`; `success`: `#15803d` / `#f0fdf4` / `#bbf7d0` AA `4.79:1`), hairline `1px` separation, zero legacy vermilion/`#fafafa` hexes (`#b83f0a`, `#993207`, `#fff5ef`, `#f2c4ae`, `#fafafa`), zero legacy status hexes (`#b45309`, `#b91c1c`, `#fffbeb`, `#fde68a`, `#fef2f2`, `#fecaca`), zero gradients, zero box shadows, zero purple chrome (`#7c3aed`, `#6d28d9`, `#f5f3ff`, `#ddd6fe`, `#8b5cf6`, `#a855f7`), and zero external CDN requests.
- **Strictly 1 Offline Font Family & 6-Step Modular Type Scale:** Strictly one `--font-sans` font stack (`'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`) embedded offline via base64 variable woff2 `@font-face` rules from `design/fonts/inter-offline.css` (Vietnamese + Latin subsets, SIL OFL 1.1; see `design/fonts/OFL.txt`) with zero external font requests, zero `Be Vietnam Pro` / `Roboto` / `JetBrains Mono` / `Lora`, and zero monospace fonts anywhere in CSS or JS chrome; headings use `--ls-heading: -0.04em`, body/numbers use `--ls-body: 0em` with `font-variant-numeric: tabular-nums`. Modular scale: `--fs-xs` (`0.75rem` / `12px`), `--fs-sm` (`0.875rem` / `14px`), `--fs-base` (`1rem` / `16px` body and `<input type="search">` to prevent iOS Safari auto-zoom), `--fs-lg` (`1.25rem` / `20px`), `--fs-xl` (`1.5rem` / `24px`), `--fs-2xl` (`1.75rem` / `28px`).
- **Full-Width Layout (`RULE-004`):** `.wrap` spans edge-to-edge (`width: 100%; max-width: none; margin-inline: 0;`) with strictly `24px` (`var(--sp-6)`) left and right padding across **all** viewports (`360px` through `1920px+`). No `max-width` cap (no `1344px`), no `margin-inline: auto` centering, and no `@media` override changing `.wrap` horizontal padding from `24px`.
- **Calm Topbar, Promise Strip & Airy 6-Lane Matrix + Slide-Over Drawer:** Topbar pairs H1 (stripping redundant `"Service Blueprint — "` prefix) and single-line `businessModel · location` metadata with 3 borderless typographic KPIs, compact `Export` portal menu, and `VI | EN` toggle. Optional v1.2 `experiencePromise` renders a single-line `.promise-strip` with a `Brief & Personas` button opening the Slide-Over Drawer (`#detail-drawer`, `inert` background lock, focus trap, `Escape`/backdrop close). The matrix renders 6 distilled lanes (`Emotion & Peak-End` SVG spline curve, `Touchpoints & KPI`, `Customer Journey`, `Frontstage`, `Backstage & Recovery`, `Support & Inventory` — omitting Row 1 on v1.1 for 5 lanes) with an `[Overview | Full]` density toggle (default `Overview`, `@media print` auto-expands `Full`).
- **Custom Accessible Controls (`native 0`) & Concentric Radius (`radius 0`):** All dropdowns use custom accessible `.ds-select` listbox components via `#ds-select-portal` (zero native `<select>` elements and zero native `title="..."` tooltips). Strictly 4 non-zero border-radius tokens (`4px`, `8px`, `12px`, `9999px`) with concentric nesting (`4px` inside `8px` with `3px` padding + `1px` border), zero card-in-card wrappers, and `padding: 0` on `.matrix-card.blueprint-scroll` so sticky lane headers sit flush against the left border with zero peeking content on horizontal scroll.
- **16x16 SVG Icon Discipline & Gate Compliance:** Uniform-stroke (`stroke-width="1.5"`) inline `svgIcon(...)` icons only (zero emojis or decorative Unicode like `★`, `✓`, `▼`, `↓`, `←`, `→`), `>= 44×44px` touch targets at `<= 1024px`, `@media (hover: hover)` guards on all hover rules, base-10 z-index scale (`10/20/30/40/50`), zero `100vw` widths, `requestAnimationFrame`-throttled scroll handlers, and `scroll-margin-top` on deep-linked sections.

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
- **Allowed `color` values:** `c1` (Ink / Primary), `c2` (Forest / Success), `c3` (Teal), `c4` (Zinc / Secondary), `c5` (Navy Accent), `c6` (Slate / System), `primary`, `success`, `warning`, `error` (mapped onto neutral pills with semantic dot indicators on the warm-paper + single Navy accent surface).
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

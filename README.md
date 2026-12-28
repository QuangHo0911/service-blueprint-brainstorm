# Service Blueprint Brainstorm Skill

[![Version](https://img.shields.io/badge/version-v1.3.0)](https://github.com/QuangHo0911/service-blueprint-brainstorm/releases/tag/v1.2.0) <!-- x-release-please-version -->
[![License: MIT](https://img.shields.io/badge/license-MIT-16a34a)](./LICENSE)
[![Platforms](https://img.shields.io/badge/works%20with-Claude%20%7C%20Codex%20%7C%20Cursor%20%7C%20Gemini%20CLI%20%7C%20Antigravity-0f172a)](#installation)

**English** | [Tiếng Việt](./README.vi.md)

> Turn any AI coding agent into an end-to-end **CX Design & Service Blueprinting Partner**. Go outside-in from **Experience Promise**, **Peak-End + Customer Effort Laws**, and **Wait Psychology** into a seam-free **Service Blueprint**, frontline **Recovery Playbooks**, balanced **CX Scorecard**, and a **100% self-contained Light-Theme HTML CX Handbook**.

---

## Live Interactive Demos

| Industry | Scope | Source JSON | Standalone HTML |
| :--- | :--- | :--- | :--- |
| **Urban Coffee Shop (VN/EN)** | To-Be Best-CX Counter-Service (Dine-in & Take-away) | [`examples/cafe-vn-en.json`](./examples/cafe-vn-en.json) | [`examples/service-blueprint-cafe-vn-en.html`](./examples/service-blueprint-cafe-vn-en.html) |
| **B2B PLG SaaS Onboarding (EN)** | Self-serve trial-to-paid + `0.1s/1s/10s` waits + Enterprise redirect | [`examples/saas-onboarding-en.json`](./examples/saas-onboarding-en.json) | [`examples/service-blueprint-saas-onboarding-en.html`](./examples/service-blueprint-saas-onboarding-en.html) |

![Service Blueprint Demo — Vietnamese Urban Coffee Shop](./docs/demo-service-blueprint-en.png)

---

## The 4-Skill CX Suite

| Skill | Role | What It Produces |
| :--- | :--- | :--- |
| **[`cx-studio`](./skills/cx-studio/SKILL.md)** | Orchestrator | Runs the 4-stage CX pipeline & gates end-to-end |
| **[`cx-discover-envision`](./skills/cx-discover-envision/SKILL.md)** | Outside-In Discovery | 3-level CX scope, Experience Promise, `hygiene` vs. 1–2 `signature-peak` stages + positive ending, edge/ineligible outcomes |
| **[`service-blueprint-brainstorm`](./skills/service-blueprint-brainstorm/SKILL.md)** | Operational Blueprint & Renderer | Seam-free Evidence / Frontstage / Backstage / Support / Wait Design / Inventory + `render_blueprint.py` (`--verify`) |
| **[`cx-recover-measure`](./skills/cx-recover-measure/SKILL.md)** | Recovery & Measurement | Low-effort <=60s frontline `recoveryPlaybook`, 4 Core Service KPIs + CES/NPS Scorecard, drop-off `validationPlan` |

### What the Interactive CX Handbook HTML Includes
1. **Experience Promise Banner & Personas:** Displays the headline promise, pillars, and non-standard/ineligible user outcomes.
2. **Blueprint Matrix:** Horizontal multi-lane matrix with **CX Role & Emotion Curve (`1–5`)**, **Off-peak / Peak** toggle, **Actor filter**, **Fail Point highlighter**, and **Stage Inspector** (`Wait & Response Design` + `Empowered Recovery Playbook`).
3. **Inventory Explorer:** Searchable, filterable catalog mapped cleanly to Actors & Actions.
4. **Time & Bottlenecks:** Off-peak vs. Peak visual comparison bars and integrated failure mitigations.
5. **CX Scorecard & Validation:** Core KPI scorecard table, stage drop-off -> user research loop, frontline Recovery Playbook directory, and client-side **Print / PDF, CSV, Markdown & JSON exports**.

*(100% backward-compatible: v1.1 blueprints without optional CX Handbook fields render cleanly with zero extra clutter. Styled with shared Design System v1.2.0: `#faf7f2` warm-paper canvas, `#000080` Navy accent, unified semantic status palette, and offline embedded `Inter` Vietnamese + Latin variable font — zero external CDN requests.)*

---

## Installation

### 1. Claude Code
```bash
/plugin marketplace add QuangHo0911/service-blueprint-brainstorm
/plugin install service-blueprint-brainstorm@quangho-skills
```

### 2. OpenAI Codex
```bash
$skill-installer https://github.com/QuangHo0911/service-blueprint-brainstorm/tree/main/skills/service-blueprint-brainstorm
```

### 3. Cursor
1. Open **Cursor Settings → Customize → Plugins / Skills → Add from GitHub Repository**
2. Paste: `https://github.com/QuangHo0911/service-blueprint-brainstorm`

### 4. Gemini CLI
```bash
gemini extensions install https://github.com/QuangHo0911/service-blueprint-brainstorm
```

### 5. Antigravity
```bash
agy plugin install https://github.com/QuangHo0911/service-blueprint-brainstorm
```

### 6. Universal CLI (`skills.sh`)
```bash
npx skills add QuangHo0911/service-blueprint-brainstorm
```

---

## How to Prompt

### Mode 1 — Interactive Co-Brainstorm (Step-by-Step)
Use when you are still shaping the service and want the agent to guide you through 4 checkpoints before exporting HTML:
```text
Use service-blueprint-brainstorm to co-brainstorm a Service Blueprint step by step for [your product or service].
Once we finalize all 10 steps, export the standalone Light-Theme HTML file.
```

### Mode 2 — One-Shot Blueprint Generation
Use when you already know your business model and location and want the HTML immediately:
```text
Use service-blueprint-brainstorm to design and export a standalone Light-Theme HTML Service Blueprint:
- Product / Service: [e.g., Dental Clinic]
- Business Model: [e.g., Appointment-based + Walk-in]
- Location: [e.g., District 1, Ho Chi Minh City, Vietnam]
- Key Branches: [e.g., Routine Cleaning vs. Orthodontic Follow-up]
```

---

## Repository Structure

```text
service-blueprint-brainstorm/
├── README.md / README.vi.md
├── LICENSE                                         # MIT License
├── plugin.json                                     # Antigravity plugin manifest
├── gemini-extension.json                           # Gemini CLI extension manifest
├── .claude-plugin/                                 # Claude Code plugin & marketplace manifests
├── .cursor-plugin/                                 # Cursor plugin manifest
├── docs/demo-service-blueprint-en.png              # Demo screenshot
├── examples/
│   ├── cafe-vn-en.json                             # Canonical bilingual To-Be CX coffee shop source
│   ├── service-blueprint-cafe-vn-en.html           # Generated bilingual CX Handbook HTML demo
│   ├── saas-onboarding-en.json                     # Cross-industry B2B SaaS onboarding CX source
│   └── service-blueprint-saas-onboarding-en.html   # Generated B2B SaaS CX Handbook HTML demo
└── skills/
    ├── cx-studio/                                  # End-to-end 4-stage CX orchestrator skill
    ├── cx-discover-envision/                       # Experience Promise, Peak-End & friction discovery
    ├── cx-recover-measure/                         # Recovery Playbooks, 4 Core KPIs & validation loops
    └── service-blueprint-brainstorm/               # Core CX-first blueprint skill, template & renderer
        ├── SKILL.md
        ├── resources/blueprint-template.html
        ├── scripts/
        │   ├── render_blueprint.py                 # Schema validator, parity checker & HTML renderer
        │   └── tests/test_render_blueprint.py      # Unit & integration test suite
        └── references/
            ├── cx-blueprinting-and-seams.md
            └── design-rules-and-schema.md
```

## License

Released under the [MIT License](./LICENSE). Feel free to use, adapt, and share for personal or commercial projects.

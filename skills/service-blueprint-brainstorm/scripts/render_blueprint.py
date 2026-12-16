#!/usr/bin/env python3
"""Render or verify a portable, Light-Theme-only standalone HTML Service Blueprint from JSON.

Usage:
    python3 render_blueprint.py <input_data.json> <output.html> [--verify]
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

REQUIRED_TOP_KEYS = (
    "title",
    "businessModel",
    "location",
    "actors",
    "stages",
    "inventoryCatalog",
    "failPoints",
)

REQUIRED_STAGE_KEYS = (
    "id",
    "code",
    "name",
    "goal",
    "timeOffPeak",
    "timePeak",
    "physicalEvidence",
    "digitalEvidence",
    "customerFlows",
    "frontstageSteps",
    "backstageSteps",
    "support",
    "inventoryMapping",
)

VALID_COLORS = frozenset(
    {"c1", "c2", "c3", "c4", "c5", "c6", "primary", "success", "warning", "error"}
)
VALID_KPI_ACCENTS = frozenset({"default", "primary", "warning", "dynamic"})
VALID_CX_ROLES = frozenset({"hygiene", "signature-peak", "positive-ending"})

PAYLOAD_MARKER_RX = re.compile(
    r"/\* === BLUEPRINT_PAYLOAD_START === \*/.*?/\* === BLUEPRINT_PAYLOAD_END === \*/",
    re.DOTALL,
)
SCRIPT_BLOCK_RX = re.compile(r"<script(?:\s[^>]*)?>(.*?)</script>", re.DOTALL)
BUNDLED_ITEM_RX = re.compile(
    r"(?<!\d),(?!\d)|;|\s+&\s+|\s+\+\s+|\s+(?:và|and|kèm)\s+",
    re.IGNORECASE,
)
RAW_INV_ID_RX = re.compile(r"\binv-\d+\b", re.IGNORECASE)
UI_CATALOG_ID_REF_RX = re.compile(r"\bcatalogIds\b")

FORBIDDEN_PURPLE_HEX = ("#7c3aed", "#6d28d9", "#f5f3ff", "#ddd6fe", "#8b5cf6", "#a855f7")
DECORATIVE_UNICODE = ("★", "✓", "▼", "↓", "←", "→")
ALLOWED_FONT_SIZES_PX = frozenset({12, 16, 20, 24, 32, 40})
ALLOWED_LINE_HEIGHTS_PX = frozenset({16, 24, 28, 32, 40, 48})
ALLOWED_NONZERO_RADII = frozenset({"4px", "8px", "12px", "9999px"})


def _parse_root_css_vars(css: str) -> dict[str, str]:
    vars_map: dict[str, str] = {}
    for block in re.findall(r":root(?:\s*,\s*:host)?\s*\{(.*?)\}", css, flags=re.DOTALL):
        for name, val in re.findall(r"(--[a-zA-Z0-9-]+)\s*:\s*([^;{}]+)(?:;|$)", block):
            vars_map[name.strip()] = val.strip()
    return vars_map


def _resolve_css_var(value: str, vars_map: dict[str, str], max_depth: int = 8) -> str:
    cur = value.strip()
    for _ in range(max_depth):
        m = re.fullmatch(r"var\(\s*(--[a-zA-Z0-9-]+)\s*\)", cur)
        if not m:
            break
        nxt = vars_map.get(m.group(1))
        if nxt is None:
            break
        cur = nxt.strip()
    return cur


def _css_length_to_px(val: str) -> float | None:
    v = val.strip().lower()
    if v.endswith("px"):
        try:
            return float(v[:-2])
        except ValueError:
            return None
    if v.endswith("rem"):
        try:
            return float(v[:-3]) * 16.0
        except ValueError:
            return None
    return None


def _flatten_ontology_tokens(section: dict[str, Any]) -> dict[str, dict[str, Any]]:
    flat: dict[str, dict[str, Any]] = {}
    for key, val in section.items():
        if isinstance(val, dict) and "cssVar" in val:
            flat[key] = val
        elif isinstance(val, dict):
            for sub_key, sub_val in val.items():
                if isinstance(sub_val, dict) and "cssVar" in sub_val:
                    flat[sub_key] = sub_val
    return flat


def check_design_system_gates(
    html_text: str,
    ontology_path: Path | None = None,
) -> list[str]:
    """Enforce Design System Hard Gates (DS-01 -> DS-10) on every rendered blueprint HTML."""
    errors: list[str] = []
    style_m = re.search(r"<style>(.*?)</style>", html_text, re.DOTALL)
    if not style_m:
        return ["DS-01 Design System gate failed: missing inline <style> block"]

    css = re.sub(r"/\*.*?\*/", "", style_m.group(1), flags=re.DOTALL)
    root_vars = _parse_root_css_vars(css)
    chrome = PAYLOAD_MARKER_RX.sub("", html_text)
    chrome_lower = chrome.lower()

    # DS-01: Light-Theme Only, Primary Blue (#2563eb), zero forbidden visual anti-patterns
    if not re.search(r"color-scheme\s*:\s*light", css):
        errors.append("DS-01 failed: missing 'color-scheme: light'")
    if _resolve_css_var("var(--primary)", root_vars).lower() != "#2563eb":
        errors.append("DS-01 failed: '--primary' must resolve to Primary Blue '#2563eb'")
    for purple in FORBIDDEN_PURPLE_HEX:
        if purple in chrome_lower:
            errors.append(f"DS-01 failed: forbidden purple hex '{purple}' detected")
    for banned in ("linear-gradient(", "radial-gradient(", "backdrop-filter", "box-shadow", "100vw"):
        if banned in css:
            errors.append(f"DS-01 failed: forbidden CSS rule '{banned}' detected")
    if re.findall(r'(?:src|href)=["\']https?:', html_text):
        errors.append("DS-01 failed: external HTTP(S) CDN/asset request detected")

    # DS-02: Strict 3-tier tokens present & zero raw #hex outside :root
    for req_var in (
        "--primitive-blue-600",
        "--primary",
        "--btn-primary-bg",
        "--type-body-size",
        "--btn-default-fs",
    ):
        if req_var not in root_vars:
            errors.append(f"DS-02 failed: missing 3-tier token '{req_var}' in :root")
    non_root_css = re.sub(
        r"@media print\s*\{.*?\}\s*\}",
        "",
        re.sub(r":root(?:\s*,\s*:host)?\s*\{.*?\}", "", css, flags=re.DOTALL),
        flags=re.DOTALL,
    )
    raw_hexes = re.findall(r"#[0-9a-fA-F]{3,8}\b", non_root_css)
    if raw_hexes:
        errors.append(f"DS-02 failed: raw #hex literal(s) outside :root: {raw_hexes[:5]}")

    # DS-03: Golden Ratio 1.618 + 4px-grid Typography Gate (12, 16, 20, 24, 32, 40px)
    font_val = _resolve_css_var("var(--font-sans)", root_vars).lower()
    if "be vietnam pro" not in font_val or "inter" in font_val or "roboto" in font_val:
        errors.append(f"DS-03 failed: '--font-sans' must use 'Be Vietnam Pro' (got '{font_val}')")
    for mono in ("monospace", "--font-mono", "ui-monospace", "sf mono", "menlo", "consolas"):
        if mono in chrome_lower:
            errors.append(f"DS-03 failed: forbidden monospace reference '{mono}' in UI chrome")
    bad_sizes: set[str] = set()
    for raw_fs in re.findall(r"font-size\s*:\s*([^;{}]+)", css):
        resolved = _resolve_css_var(raw_fs, root_vars)
        px = _css_length_to_px(resolved)
        if px is None:
            continue
        if abs(px - round(px)) > 1e-6 or int(round(px)) not in ALLOWED_FONT_SIZES_PX:
            bad_sizes.add(f"{raw_fs.strip()}->{resolved} ({px:g}px)")
    if bad_sizes:
        errors.append(
            "DS-03 failed: font-size(s) outside 4px-grid Golden Ratio scale "
            f"{sorted(ALLOWED_FONT_SIZES_PX)}: {sorted(bad_sizes)}"
        )

    bad_lhs: set[str] = set()
    for raw_lh in re.findall(r"line-height\s*:\s*([^;{}]+)", css):
        raw_clean = raw_lh.strip()
        if raw_clean in ("inherit", "normal"):
            continue
        resolved = _resolve_css_var(raw_clean, root_vars)
        px = _css_length_to_px(resolved)
        if px is not None:
            if abs(px - round(px)) > 1e-6 or int(round(px)) not in ALLOWED_LINE_HEIGHTS_PX:
                bad_lhs.add(f"{raw_clean}->{resolved} ({px:g}px)")
        elif re.fullmatch(r"\d+(?:\.\d+)?", resolved):
            num_val = float(resolved)
            if abs(num_val) > 1e-6 and abs(num_val - 1.5) > 1e-6 and abs(num_val - 1.0) > 1e-6:
                bad_lhs.add(f"{raw_clean} (unitless {resolved} breaks 4px line-height grid)")
    if bad_lhs:
        errors.append(
            "DS-03 failed: line-height(s) outside 4px-grid scale "
            f"{sorted(ALLOWED_LINE_HEIGHTS_PX)}: {sorted(bad_lhs)}"
        )

    # DS-04: Strict 4 non-zero border radii (4px, 8px, 12px, 9999px)
    bad_radii: set[str] = set()
    for raw_r in re.findall(r"border-radius\s*:\s*([^;{}]+)", css):
        resolved = _resolve_css_var(raw_r, root_vars)
        if resolved in ("0", "0px"):
            continue
        if resolved not in ALLOWED_NONZERO_RADII:
            bad_radii.add(f"{raw_r.strip()}->{resolved}")
    if bad_radii:
        errors.append(
            f"DS-04 failed: border-radius value(s) outside {sorted(ALLOWED_NONZERO_RADII)}: {sorted(bad_radii)}"
        )

    # DS-05: Accessible shadcn/ui controls & SVG icon discipline
    if "<select" in chrome_lower:
        errors.append("DS-05 failed: native <select> detected in UI chrome; use shadcn Select")
    if re.search(r'\bonclick\s*=\s*["\']', html_text, re.IGNORECASE):
        errors.append("DS-05 failed: inline HTML onclick attribute detected")
    if 'height="auto"' in html_text:
        errors.append("DS-05 failed: SVG height=\"auto\" detected (violates RULE-001)")
    for glyph in DECORATIVE_UNICODE:
        if glyph in chrome:
            errors.append(f"DS-05 failed: decorative Unicode '{glyph}' detected in UI chrome")
    if ":focus-visible" not in css:
        errors.append("DS-05 failed: missing ':focus-visible' rule")
    if "prefers-reduced-motion" not in css:
        errors.append("DS-05 failed: missing 'prefers-reduced-motion' rule")
    if not re.search(r"@media\s*\(\s*hover\s*:\s*hover\s*\)", css):
        errors.append("DS-05 failed: missing '@media (hover: hover)' guard")
    if "scroll-margin-top" not in css:
        errors.append("DS-05 failed: missing 'scroll-margin-top' on drawer sections")

    # DS-06: Balanced CSS delimiters (RULE-004)
    for open_ch, close_ch in (("{", "}"), ("(", ")"), ("[", "]")):
        if css.count(open_ch) != css.count(close_ch):
            errors.append(
                f"DS-06 failed: unbalanced CSS delimiter '{open_ch}' ({css.count(open_ch)}) "
                f"vs '{close_ch}' ({css.count(close_ch)})"
            )

    # DS-07: Ontology-ordered structural boundary lines
    for tok in ("--line-interaction", "--line-visibility", "--line-internal"):
        if tok not in chrome:
            errors.append(f"DS-07 failed: missing boundary CSS token '{tok}'")
    for label in ("Line of Interaction", "Line of Visibility", "Line of Internal Interaction"):
        if label not in chrome:
            errors.append(f"DS-07 failed: missing boundary label '{label}'")
    positions: list[int] = []
    for boundary in ("line-of-interaction", "line-of-visibility", "line-of-internal-interaction"):
        m = re.search(rf'["\']?data-boundary["\']?\s*[:=]\s*["\']{re.escape(boundary)}["\']', chrome)
        if not m:
            errors.append(f"DS-07 failed: missing boundary marker '{boundary}'")
        else:
            positions.append(m.start())
    if len(positions) == 3 and positions != sorted(positions):
        errors.append("DS-07 failed: boundary dividers out of ontology order")

    # DS-08: IG-05 UI ID gate + design-system-ontology.json token sync
    ig05_err = check_no_inventory_ids_in_ui(html_text)
    if ig05_err:
        errors.append(f"DS-08 failed: {ig05_err}")

    onto_file = ontology_path or (
        Path(__file__).resolve().parent.parent / "references" / "design-system-ontology.json"
    )
    if onto_file.is_file():
        try:
            onto = json.loads(onto_file.read_text(encoding="utf-8"))
            all_onto_tokens = {
                **_flatten_ontology_tokens(onto["tokens"]["primitive"]),
                **_flatten_ontology_tokens(onto["tokens"]["semantic"]),
                **_flatten_ontology_tokens(onto["tokens"]["component"]),
            }
            missing_vars = [
                tok["cssVar"]
                for tok in all_onto_tokens.values()
                if tok["cssVar"] not in root_vars
            ]
            if missing_vars:
                errors.append(
                    f"DS-08 failed: ontology token(s) missing in compiled <style>: {missing_vars[:8]}"
                )
        except Exception as exc:
            errors.append(f"DS-08 failed: unable to read design-system-ontology.json: {exc}")

    # DS-09: Matrix layout containment, mobile table reflow, and touch targets (INT-01, INT-03, INT-08)
    matrix_card_m = re.search(r"\.bp-matrix-card\s*\{([^}]*)\}", css, flags=re.DOTALL)
    if not matrix_card_m or not re.search(r"position\s*:\s*relative", matrix_card_m.group(1)):
        errors.append("DS-09 failed: '.bp-matrix-card' must declare 'position: relative' to contain .sr-only")
    if not matrix_card_m or not re.search(r"max-width\s*:\s*100%", matrix_card_m.group(1)):
        errors.append("DS-09 failed: '.bp-matrix-card' must declare 'max-width: 100%'")

    grid_wrap_m = re.search(r"\.bp-grid-wrap\s*\{([^}]*)\}", css, flags=re.DOTALL)
    if not grid_wrap_m or not re.search(r"position\s*:\s*relative", grid_wrap_m.group(1)):
        errors.append("DS-09 failed: '.bp-grid-wrap' must declare 'position: relative'")
    if not grid_wrap_m or not re.search(r"(?<![-\w])width\s*:\s*100%", grid_wrap_m.group(1)):
        errors.append("DS-09 failed: '.bp-grid-wrap' must declare 'width: 100%'")

    resp_tbl_m = re.search(
        r"\.bp-responsive-table\s*,\s*\.bp-responsive-table\s+tbody\s*\{([^}]*)\}",
        css,
        flags=re.DOTALL,
    )
    if (
        not resp_tbl_m
        or not re.search(r"display\s*:\s*block", resp_tbl_m.group(1))
        or not re.search(r"(?<![-\w])width\s*:\s*100%", resp_tbl_m.group(1))
    ):
        errors.append(
            "DS-09 failed: mobile <= 640px '.bp-responsive-table, .bp-responsive-table tbody' must set 'display: block; width: 100%'"
        )

    if not re.search(r"\.cx-curve-node[^{]*\{[^}]*min-height\s*:\s*44px", css, flags=re.DOTALL):
        errors.append("DS-09 failed: '.cx-curve-node' must declare >= 44px touch target at <= 1024px")

    # DS-10: Zero Tier-1 primitive leaks outside :root & zero dead Tier-3 component tokens
    primitive_leaks = re.findall(r"var\(\s*--primitive-[a-zA-Z0-9-]+\s*\)", non_root_css)
    if primitive_leaks:
        errors.append(
            f"DS-10 failed: Tier-1 primitive token(s) referenced outside :root: {sorted(set(primitive_leaks))[:5]}"
        )

    if onto_file.is_file():
        try:
            onto = json.loads(onto_file.read_text(encoding="utf-8"))
            comp_tokens = _flatten_ontology_tokens(onto["tokens"]["component"])
            dead_comp_tokens = [
                tok["cssVar"]
                for tok in comp_tokens.values()
                if f"var({tok['cssVar']})" not in non_root_css and f"var({tok['cssVar']})" not in chrome
            ]
            if dead_comp_tokens:
                errors.append(
                    f"DS-10 failed: dead Tier-3 component token(s) never referenced in UI: {dead_comp_tokens[:8]}"
                )
        except Exception as exc:
            errors.append(f"DS-10 failed: unable to inspect component tokens: {exc}")

    return errors


def check_atomic_inventory_item(text: str) -> str | None:
    """Return the offending separator if an inventory item bundles multiple items, else None."""
    match = BUNDLED_ITEM_RX.search(text)
    if match:
        return match.group(0).strip() or match.group(0)
    return None


def check_no_inventory_ids_in_ui(html_text: str) -> str | None:
    """IG-05: Ensure rendered HTML UI chrome never displays internal inventory IDs."""
    chrome = PAYLOAD_MARKER_RX.sub("", html_text)
    if UI_CATALOG_ID_REF_RX.search(chrome):
        return (
            "IG-05 HTML UI gate failed: template/HTML UI chrome references 'catalogIds' "
            "(internal inventory IDs must not be rendered in HTML UI)"
        )
    raw_id = RAW_INV_ID_RX.search(chrome)
    if raw_id:
        return (
            f"IG-05 HTML UI gate failed: raw inventory ID '{raw_id.group(0)}' found in HTML UI chrome "
            "(internal inventory IDs must not be rendered in HTML UI)"
        )
    return None


def _is_non_empty_str(val: Any) -> bool:
    return isinstance(val, str) and bool(val.strip())


def _is_valid_stage_id(val: Any) -> bool:
    if isinstance(val, bool):
        return False
    if isinstance(val, int):
        return True
    return _is_non_empty_str(val)


def _is_non_negative_number(val: Any) -> bool:
    return not isinstance(val, bool) and isinstance(val, (int, float)) and val >= 0


def _matches_declared_actor(actor_name: str, actors: list[dict[str, Any]]) -> bool:
    lower = actor_name.strip().lower()
    if not lower:
        return True
    for actor in actors:
        aname = str(actor.get("name", "")).strip().lower()
        aid = str(actor.get("id", "")).strip().lower()
        if lower == aname or (aid and lower == aid):
            return True
    if len(lower) < 2:
        return False
    for actor in actors:
        aname = str(actor.get("name", "")).strip().lower()
        if len(aname) >= 2 and (lower in aname or aname in lower):
            return True
    return False


def normalize_payload(raw: Any) -> tuple[dict[str, Any] | None, list[str]]:
    """Normalize single-locale or multi-locale input JSON into {defaultLang, locales}."""
    if not isinstance(raw, dict):
        return None, ["Root JSON value must be an object"]

    if "locales" in raw:
        locales = raw.get("locales")
        if not isinstance(locales, dict) or not locales:
            return None, ["'locales' must be a non-empty object mapping locale codes to blueprints"]
        clean_locales: dict[str, dict[str, Any]] = {}
        errors: list[str] = []
        for code, doc in locales.items():
            if not _is_non_empty_str(code):
                errors.append("Locale key in 'locales' must be a non-empty string")
                continue
            if not isinstance(doc, dict):
                errors.append(f"locales['{code}'] must be a JSON object")
                continue
            clean_locales[code.strip().lower()] = doc
        if errors:
            return None, errors
        default_lang = str(raw.get("defaultLang") or next(iter(clean_locales))).strip().lower()
        if default_lang not in clean_locales:
            return None, [
                f"defaultLang '{default_lang}' is not present in locales ({', '.join(clean_locales)})"
            ]
        return {"defaultLang": default_lang, "locales": clean_locales}, []

    lang = str(raw.get("lang") or "en").strip().lower() or "en"
    return {"defaultLang": lang, "locales": {lang: raw}}, []


def validate_blueprint(data: dict[str, Any], prefix: str = "") -> list[str]:
    """Validate a single blueprint locale dictionary."""
    errors: list[str] = []
    p = f"[{prefix}] " if prefix else ""

    for key in REQUIRED_TOP_KEYS:
        if key not in data:
            errors.append(f"{p}Missing top-level key: '{key}'")

    for key in ("title", "businessModel", "location"):
        if key in data and not _is_non_empty_str(data[key]):
            errors.append(f"{p}'{key}' must be a non-empty string")

    for list_key in ("inventoryCatalog", "failPoints"):
        if list_key in data and not isinstance(data[list_key], list):
            errors.append(f"{p}'{list_key}' must be a list")

    kpis = data.get("kpis")
    if kpis is not None:
        if not isinstance(kpis, list):
            errors.append(f"{p}'kpis' must be a list when provided")
        else:
            for k_idx, kpi in enumerate(kpis):
                if not isinstance(kpi, dict) or not _is_non_empty_str(kpi.get("label")):
                    errors.append(f"{p}kpis[{k_idx}] must be an object with a non-empty 'label'")
                elif "accent" in kpi and kpi["accent"] not in VALID_KPI_ACCENTS:
                    errors.append(
                        f"{p}kpis[{k_idx}] invalid accent '{kpi['accent']}' "
                        f"(allowed: {', '.join(sorted(VALID_KPI_ACCENTS))})"
                    )

    actors = data.get("actors")
    valid_actors: list[dict[str, Any]] = []
    if not isinstance(actors, list) or not actors:
        errors.append(f"{p}'actors' must be a non-empty list")
    else:
        for a_idx, actor in enumerate(actors):
            if not isinstance(actor, dict) or not _is_non_empty_str(actor.get("name")):
                errors.append(f"{p}actors[{a_idx}] must be an object with a non-empty 'name'")
                continue
            color = actor.get("color")
            if color is not None and color not in VALID_COLORS:
                errors.append(f"{p}actors[{a_idx}] invalid color '{color}'")
            valid_actors.append(actor)

    catalog_ids: set[str] = set()
    if isinstance(data.get("inventoryCatalog"), list):
        for c_idx, item in enumerate(data["inventoryCatalog"]):
            if not isinstance(item, dict):
                errors.append(f"{p}inventoryCatalog[{c_idx}] must be an object")
                continue
            item_name = item.get("item")
            if not _is_non_empty_str(item_name):
                errors.append(f"{p}inventoryCatalog[{c_idx}] must have a non-empty 'item'")
            else:
                bad_sep = check_atomic_inventory_item(item_name)
                if bad_sep is not None:
                    errors.append(
                        f"{p}IG-01 inventoryCatalog[{c_idx}] non-atomic item '{item_name}' "
                        f"(separator '{bad_sep}' — split into separate atomic items)"
                    )
                raw_id_m = RAW_INV_ID_RX.search(item_name)
                if raw_id_m is not None:
                    errors.append(
                        f"{p}IG-05 inventoryCatalog[{c_idx}] leaks raw inventory ID '{raw_id_m.group(0)}' "
                        f"inside display text '{item_name}'"
                    )
            if not _is_non_empty_str(item.get("id")):
                errors.append(f"{p}IG-03 inventoryCatalog[{c_idx}] missing required non-empty 'id'")
            else:
                cid = item["id"].strip()
                if cid in catalog_ids:
                    errors.append(f"{p}Duplicate inventoryCatalog id '{cid}'")
                catalog_ids.add(cid)
            actor_name = item.get("actor", "")
            if valid_actors and _is_non_empty_str(actor_name) and not _matches_declared_actor(actor_name, valid_actors):
                errors.append(f"{p}inventoryCatalog[{c_idx}] references unknown actor '{actor_name}'")

    referenced_catalog_ids: set[str] = set()

    stages = data.get("stages")
    if not isinstance(stages, list) or not stages:
        errors.append(f"{p}'stages' must be a non-empty list")
    else:
        seen_ids: set[str] = set()
        seen_codes: set[str] = set()
        for i, st in enumerate(stages):
            if not isinstance(st, dict):
                errors.append(f"{p}Stage[{i}] must be an object")
                continue
            code_label = st.get("code", "?")
            for key in REQUIRED_STAGE_KEYS:
                if key not in st:
                    errors.append(f"{p}Stage[{i}] ({code_label}) missing key: '{key}'")

            sid = st.get("id")
            if "id" in st:
                if not _is_valid_stage_id(sid):
                    errors.append(f"{p}Stage[{i}] ({code_label}) 'id' must be an int or non-empty string")
                else:
                    sid_key = str(sid)
                    if sid_key in seen_ids:
                        errors.append(f"{p}Duplicate stage id: '{sid}'")
                    seen_ids.add(sid_key)

            scode = st.get("code")
            if "code" in st:
                if not _is_non_empty_str(scode):
                    errors.append(f"{p}Stage[{i}] 'code' must be a non-empty string")
                else:
                    if scode in seen_codes:
                        errors.append(f"{p}Duplicate stage code: '{scode}'")
                    seen_codes.add(scode)

            for num_key in ("maxOff", "maxPeak"):
                if num_key in st and st[num_key] is not None and not _is_non_negative_number(st[num_key]):
                    errors.append(f"{p}Stage[{i}] ({code_label}) '{num_key}' must be a non-negative number")

            if "cxRole" in st and st["cxRole"] is not None:
                if st["cxRole"] not in VALID_CX_ROLES:
                    errors.append(
                        f"{p}Stage[{i}] ({code_label}) invalid cxRole '{st['cxRole']}' "
                        f"(allowed: {', '.join(sorted(VALID_CX_ROLES))})"
                    )

            if "emotion" in st and st["emotion"] is not None:
                emo = st["emotion"]
                if isinstance(emo, bool) or not isinstance(emo, int) or emo < 1 or emo > 5:
                    errors.append(f"{p}Stage[{i}] ({code_label}) 'emotion' must be an integer 1..5")

            if "waitDesign" in st and st["waitDesign"] is not None and not isinstance(st["waitDesign"], dict):
                errors.append(f"{p}Stage[{i}] ({code_label}) 'waitDesign' must be an object")

            if "recoveryPlaybook" in st and st["recoveryPlaybook"] is not None:
                rp = st["recoveryPlaybook"]
                if not isinstance(rp, dict):
                    errors.append(f"{p}Stage[{i}] ({code_label}) 'recoveryPlaybook' must be an object")
                else:
                    for req_rp in ("trigger", "owner", "sla", "action"):
                        if not _is_non_empty_str(rp.get(req_rp)):
                            errors.append(
                                f"{p}Stage[{i}] ({code_label}) recoveryPlaybook missing '{req_rp}'"
                            )
                    if valid_actors and _is_non_empty_str(rp.get("owner")) and not _matches_declared_actor(rp["owner"], valid_actors):
                        errors.append(
                            f"{p}Stage[{i}] ({code_label}) recoveryPlaybook.owner references unknown actor '{rp['owner']}'"
                        )

            if "failPointsList" in st and st["failPointsList"] is not None:
                fpl = st["failPointsList"]
                if not isinstance(fpl, list) or not fpl:
                    errors.append(f"{p}Stage[{i}] ({code_label}) 'failPointsList' must be a non-empty list when provided")
                else:
                    for fp_idx, fp_item in enumerate(fpl):
                        if not isinstance(fp_item, dict):
                            errors.append(f"{p}Stage[{i}] ({code_label}) failPointsList[{fp_idx}] must be an object")
                            continue
                        for req_fp in ("title", "failPoint", "mitigation"):
                            if not _is_non_empty_str(fp_item.get(req_fp)):
                                errors.append(
                                    f"{p}Stage[{i}] ({code_label}) failPointsList[{fp_idx}] missing '{req_fp}'"
                                )
                        rec = fp_item.get("recovery")
                        if rec is not None:
                            if not isinstance(rec, dict):
                                errors.append(f"{p}Stage[{i}] ({code_label}) failPointsList[{fp_idx}].recovery must be an object")
                            else:
                                for req_r in ("owner", "sla", "action"):
                                    if not _is_non_empty_str(rec.get(req_r)):
                                        errors.append(
                                            f"{p}Stage[{i}] ({code_label}) failPointsList[{fp_idx}].recovery missing '{req_r}'"
                                        )
                                if valid_actors and _is_non_empty_str(rec.get("owner")) and not _matches_declared_actor(rec["owner"], valid_actors):
                                    errors.append(
                                        f"{p}Stage[{i}] ({code_label}) failPointsList[{fp_idx}].recovery.owner references unknown actor '{rec['owner']}'"
                                    )

            flows = st.get("customerFlows")
            if not isinstance(flows, list) or not flows:
                errors.append(f"{p}Stage[{i}] ({code_label}) 'customerFlows' must be a non-empty list")
            else:
                for f_idx, fl in enumerate(flows):
                    if not isinstance(fl, dict):
                        errors.append(f"{p}Stage[{i}] customerFlows[{f_idx}] must be an object")
                        continue
                    fl_color = fl.get("color")
                    if fl_color is not None and fl_color not in VALID_COLORS:
                        errors.append(f"{p}Stage[{i}] customerFlows[{f_idx}] invalid color '{fl_color}'")
                    steps = fl.get("steps")
                    if not isinstance(steps, list) or not steps:
                        errors.append(
                            f"{p}Stage[{i}] customerFlows[{f_idx}] must have a non-empty 'steps' list"
                        )
                    else:
                        for s_idx, step in enumerate(steps):
                            if not isinstance(step, dict) or not _is_non_empty_str(step.get("text")):
                                errors.append(
                                    f"{p}Stage[{i}] customerFlows[{f_idx}].steps[{s_idx}] must have non-empty 'text'"
                                )

            if valid_actors:
                stage_acting_actors: list[dict[str, Any]] = []
                for lane_key in ("frontstageSteps", "backstageSteps", "support"):
                    lane_entries = st.get(lane_key)
                    if isinstance(lane_entries, list):
                        for le in lane_entries:
                            if isinstance(le, dict) and _is_non_empty_str(le.get("actor")):
                                stage_acting_actors.append({"name": le["actor"].strip()})

                for arr_key in ("frontstageSteps", "backstageSteps", "support", "inventoryMapping"):
                    entries = st.get(arr_key)
                    if not isinstance(entries, list):
                        if arr_key in st:
                            errors.append(f"{p}Stage[{i}] ({code_label}) '{arr_key}' must be a list")
                        continue
                    for e_idx, entry in enumerate(entries):
                        if not isinstance(entry, dict):
                            errors.append(f"{p}Stage[{i}] {arr_key}[{e_idx}] must be an object")
                            continue
                        actor_val = entry.get("actor", "")
                        if _is_non_empty_str(actor_val) and not _matches_declared_actor(actor_val, valid_actors):
                            errors.append(
                                f"{p}Stage[{i}] ({code_label}) {arr_key}[{e_idx}] references unknown actor '{actor_val}'"
                            )
                        if arr_key == "inventoryMapping":
                            if (
                                _is_non_empty_str(actor_val)
                                and stage_acting_actors
                                and not _matches_declared_actor(actor_val, stage_acting_actors)
                            ):
                                errors.append(
                                    f"{p}Stage[{i}] ({code_label}) IG-02 actor mismatch: "
                                    f"inventoryMapping[{e_idx}] actor '{actor_val}' has no action in "
                                    "frontstageSteps/backstageSteps/support of this stage"
                                )
                            items_list = entry.get("items")
                            if not isinstance(items_list, list) or not items_list:
                                errors.append(
                                    f"{p}Stage[{i}] ({code_label}) inventoryMapping[{e_idx}].items "
                                    "must be a non-empty list"
                                )
                            else:
                                for item_idx, it_val in enumerate(items_list):
                                    if not _is_non_empty_str(it_val):
                                        errors.append(
                                            f"{p}Stage[{i}] ({code_label}) inventoryMapping[{e_idx}].items[{item_idx}] "
                                            "must be a non-empty string"
                                        )
                                    else:
                                        bad_sep = check_atomic_inventory_item(it_val)
                                        if bad_sep is not None:
                                            errors.append(
                                                f"{p}Stage[{i}] ({code_label}) IG-01 inventoryMapping[{e_idx}].items[{item_idx}] "
                                                f"non-atomic item '{it_val}' (separator '{bad_sep}' — split into separate atomic items)"
                                            )
                                        raw_id_m = RAW_INV_ID_RX.search(it_val)
                                        if raw_id_m is not None:
                                            errors.append(
                                                f"{p}Stage[{i}] ({code_label}) IG-05 inventoryMapping[{e_idx}].items[{item_idx}] "
                                                f"leaks raw inventory ID '{raw_id_m.group(0)}' inside display text '{it_val}'"
                                            )
                            cids = entry.get("catalogIds")
                            if not isinstance(cids, list) or not cids:
                                errors.append(
                                    f"{p}Stage[{i}] ({code_label}) IG-03 inventoryMapping[{e_idx}] "
                                    "must declare non-empty 'catalogIds' matching 'items' 1-to-1"
                                )
                            else:
                                if isinstance(items_list, list) and len(cids) != len(items_list):
                                    errors.append(
                                        f"{p}Stage[{i}] ({code_label}) IG-03 inventoryMapping[{e_idx}] "
                                        f"1-to-1 mismatch: {len(items_list)} items vs {len(cids)} catalogIds"
                                    )
                                seen_entry_cids: set[str] = set()
                                for cid in cids:
                                    if not _is_non_empty_str(cid) or cid not in catalog_ids:
                                        errors.append(
                                            f"{p}Stage[{i}] ({code_label}) inventoryMapping[{e_idx}] unknown catalogId '{cid}'"
                                        )
                                    else:
                                        if cid in seen_entry_cids:
                                            errors.append(
                                                f"{p}Stage[{i}] ({code_label}) IG-03 inventoryMapping[{e_idx}] "
                                                f"duplicate catalogId '{cid}'"
                                            )
                                        seen_entry_cids.add(cid)
                                        referenced_catalog_ids.add(cid)

        orphan_catalog_ids = sorted(catalog_ids - referenced_catalog_ids)
        if orphan_catalog_ids:
            errors.append(
                f"{p}IG-03 orphan inventoryCatalog ids not referenced by any stage: "
                f"{', '.join(orphan_catalog_ids)}"
            )

    if "experiencePromise" in data and data["experiencePromise"] is not None:
        ep = data["experiencePromise"]
        if not isinstance(ep, dict) or not _is_non_empty_str(ep.get("headline")):
            errors.append(f"{p}'experiencePromise' must be an object with a non-empty 'headline'")
        else:
            for ep_list_key in ("pillars", "antiPatterns"):
                if ep_list_key in ep and ep[ep_list_key] is not None:
                    vals = ep[ep_list_key]
                    if not isinstance(vals, list) or not all(_is_non_empty_str(v) for v in vals):
                        errors.append(
                            f"{p}experiencePromise.{ep_list_key} must be a list of non-empty strings"
                        )

    if "targetPersonas" in data and data["targetPersonas"] is not None:
        personas = data["targetPersonas"]
        if not isinstance(personas, list):
            errors.append(f"{p}'targetPersonas' must be a list when provided")
        else:
            for p_idx, persona in enumerate(personas):
                if (
                    not isinstance(persona, dict)
                    or not _is_non_empty_str(persona.get("name"))
                    or not _is_non_empty_str(persona.get("jtbd"))
                ):
                    errors.append(
                        f"{p}targetPersonas[{p_idx}] must have non-empty 'name' and 'jtbd'"
                    )

    if "cxScorecard" in data and data["cxScorecard"] is not None:
        scorecard = data["cxScorecard"]
        if not isinstance(scorecard, list):
            errors.append(f"{p}'cxScorecard' must be a list when provided")
        else:
            for m_idx, row in enumerate(scorecard):
                if (
                    not isinstance(row, dict)
                    or not _is_non_empty_str(row.get("metric"))
                    or not _is_non_empty_str(row.get("target"))
                ):
                    errors.append(
                        f"{p}cxScorecard[{m_idx}] must have non-empty 'metric' and 'target'"
                    )

    if "validationPlan" in data and data["validationPlan"] is not None:
        vplan = data["validationPlan"]
        if not isinstance(vplan, list):
            errors.append(f"{p}'validationPlan' must be a list when provided")
        else:
            for v_idx, item in enumerate(vplan):
                if (
                    not isinstance(item, dict)
                    or not _is_non_empty_str(item.get("stage"))
                    or not _is_non_empty_str(item.get("dropOffSignal"))
                    or not _is_non_empty_str(item.get("researchQuestion"))
                ):
                    errors.append(
                        f"{p}validationPlan[{v_idx}] must have non-empty 'stage', 'dropOffSignal', and 'researchQuestion'"
                    )

    return errors


def validate_payload(payload: dict[str, Any]) -> list[str]:
    """Validate normalized multi-locale payload and cross-locale parity."""
    errors: list[str] = []
    locales: dict[str, dict[str, Any]] = payload["locales"]
    for code, doc in locales.items():
        errors.extend(validate_blueprint(doc, prefix=code if len(locales) > 1 else ""))

    if errors or len(locales) <= 1:
        return errors

    codes = list(locales.keys())
    base_code = codes[0]
    base = locales[base_code]
    base_stage_sig = [(str(s["id"]), s["code"]) for s in base["stages"]]

    for other_code in codes[1:]:
        other = locales[other_code]
        other_stage_sig = [(str(s["id"]), s["code"]) for s in other["stages"]]
        if base_stage_sig != other_stage_sig:
            errors.append(
                f"Cross-locale stage mismatch between '{base_code}' {base_stage_sig} "
                f"and '{other_code}' {other_stage_sig}"
            )
        for field in ("actors", "inventoryCatalog", "failPoints"):
            if len(base[field]) != len(other[field]):
                errors.append(
                    f"Cross-locale '{field}' count mismatch: '{base_code}'={len(base[field])} "
                    f"vs '{other_code}'={len(other[field])}"
                )
        for opt_list in ("targetPersonas", "cxScorecard", "validationPlan"):
            base_len = len(base.get(opt_list) or [])
            other_len = len(other.get(opt_list) or [])
            if base_len != other_len:
                errors.append(
                    f"Cross-locale '{opt_list}' count mismatch: '{base_code}'={base_len} vs '{other_code}'={other_len}"
                )
        if bool(base.get("experiencePromise")) != bool(other.get("experiencePromise")):
            errors.append(
                f"Cross-locale 'experiencePromise' presence mismatch between '{base_code}' and '{other_code}'"
            )
        if base_stage_sig == other_stage_sig:
            for s_idx, (bst, ost) in enumerate(zip(base["stages"], other["stages"])):
                bm_list = bst.get("inventoryMapping") or []
                om_list = ost.get("inventoryMapping") or []
                code = bst.get("code", f"S{s_idx + 1}")
                if len(bm_list) != len(om_list):
                    errors.append(
                        f"IG-04 cross-locale inventoryMapping count mismatch at {code}: "
                        f"'{base_code}'={len(bm_list)} vs '{other_code}'={len(om_list)}"
                    )
                    continue
                for m_idx, (bm, om) in enumerate(zip(bm_list, om_list)):
                    b_items = bm.get("items") or []
                    o_items = om.get("items") or []
                    if len(b_items) != len(o_items):
                        errors.append(
                            f"IG-04 cross-locale inventoryMapping[{m_idx}].items count mismatch at {code}: "
                            f"'{base_code}'={len(b_items)} vs '{other_code}'={len(o_items)}"
                        )
                    if bm.get("catalogIds") != om.get("catalogIds"):
                        errors.append(
                            f"IG-04 cross-locale inventoryMapping[{m_idx}].catalogIds mismatch at {code}: "
                            f"'{base_code}'={bm.get('catalogIds')} vs '{other_code}'={om.get('catalogIds')}"
                        )
                bfpl = bst.get("failPointsList") or []
                ofpl = ost.get("failPointsList") or []
                if len(bfpl) != len(ofpl):
                    errors.append(
                        f"Cross-locale failPointsList count mismatch at {code}: "
                        f"'{base_code}'={len(bfpl)} vs '{other_code}'={len(ofpl)}"
                    )

    return errors


def validate_data(data: dict[str, Any]) -> list[str]:
    """Public validation entry point supporting both single- and multi-locale dicts."""
    payload, norm_errors = normalize_payload(data)
    if norm_errors or payload is None:
        return norm_errors
    return validate_payload(payload)


def serialize_payload_for_script(payload: dict[str, Any]) -> str:
    """Safely serialize JSON for inline <script> embedding."""
    raw = json.dumps(payload, ensure_ascii=False, indent=2)
    return raw.replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029")


def render_html(payload: dict[str, Any], template_html: str) -> str:
    """Inject validated payload into the HTML template."""
    if not PAYLOAD_MARKER_RX.search(template_html):
        raise ValueError("Template payload markers not found.")
    safe_json = serialize_payload_for_script(payload)
    indented_json = safe_json.replace("\n", "\n    ")
    replacement = (
        "/* === BLUEPRINT_PAYLOAD_START === */\n"
        f"    const BLUEPRINT_PAYLOAD = {indented_json};\n"
        "    /* === BLUEPRINT_PAYLOAD_END === */"
    )
    return PAYLOAD_MARKER_RX.sub(lambda _: replacement, template_html, count=1)


def check_inline_js(html_text: str) -> str | None:
    """Verify syntax of every inline <script> block using node --check if available."""
    blocks = [b.strip() for b in SCRIPT_BLOCK_RX.findall(html_text) if b.strip()]
    if not blocks:
        return "Missing inline <script> block"
    for idx, block in enumerate(blocks):
        try:
            proc = subprocess.run(
                ["node", "--check"],
                input=block,
                text=True,
                capture_output=True,
                check=False,
            )
        except FileNotFoundError:
            return None
        if proc.returncode != 0:
            return f"JS syntax check failed in script block #{idx + 1}:\n{proc.stderr}"
    return None


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Render or verify a standalone Light-Theme HTML Service Blueprint from JSON."
    )
    parser.add_argument("input_json", help="Path to input Service Blueprint JSON file")
    parser.add_argument("output_html", help="Path to output standalone HTML file")
    parser.add_argument(
        "--verify",
        action="store_true",
        help="Verify that output HTML exists and is byte-identical to rendered output without writing",
    )
    args = parser.parse_args(argv)

    input_path = Path(args.input_json).expanduser().resolve()
    output_path = Path(args.output_html).expanduser().resolve()
    template_path = Path(__file__).resolve().parent.parent / "resources" / "blueprint-template.html"

    if not input_path.is_file():
        print(f"Error: Input JSON not found: {input_path}", file=sys.stderr)
        return 1
    if not template_path.is_file():
        print(f"Error: Template HTML not found: {template_path}", file=sys.stderr)
        return 1

    try:
        raw_data = json.loads(input_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        print(f"Error: Invalid JSON in {input_path}: {exc}", file=sys.stderr)
        return 1

    payload, norm_errors = normalize_payload(raw_data)
    if norm_errors or payload is None:
        print("Schema validation failed:", file=sys.stderr)
        for err in norm_errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    errors = validate_payload(payload)
    if errors:
        print("Schema validation failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    template_html = template_path.read_text(encoding="utf-8")
    try:
        rendered = render_html(payload, template_html)
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1

    js_err = check_inline_js(rendered)
    if js_err:
        print(js_err, file=sys.stderr)
        return 1

    ui_id_err = check_no_inventory_ids_in_ui(rendered)
    if ui_id_err:
        print(ui_id_err, file=sys.stderr)
        return 1

    ds_errors = check_design_system_gates(rendered)
    if ds_errors:
        print("Design System Hard Gate failed (DS-01..DS-10):", file=sys.stderr)
        for derr in ds_errors:
            print(f"  - {derr}", file=sys.stderr)
        return 1

    if args.verify:
        if not output_path.is_file():
            print(f"Verification failed: Output HTML not found: {output_path}", file=sys.stderr)
            return 1
        existing = output_path.read_text(encoding="utf-8")
        if existing != rendered:
            print(
                f"Verification failed: {output_path} differs from rendered {input_path}. "
                "Re-run without --verify to regenerate.",
                file=sys.stderr,
            )
            return 1
        print(f"OK: Verified {output_path} matches {input_path}")
        return 0

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(rendered, encoding="utf-8")
    print(f"OK: Rendered standalone Light-Theme Service Blueprint -> {output_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""Design-standard static gates for blueprint-template.html and rendered demos."""

from __future__ import annotations

import json
import re
import subprocess
import unittest
from pathlib import Path

TESTS_DIR = Path(__file__).resolve().parent
SKILL_ROOT = TESTS_DIR.parent.parent
REPO_ROOT = SKILL_ROOT.parent.parent
TEMPLATE_PATH = SKILL_ROOT / "resources" / "blueprint-template.html"
DEMO_JSON_PATHS = (
    REPO_ROOT / "examples" / "cafe-vn-en.json",
    REPO_ROOT / "examples" / "saas-onboarding-en.json",
)
DEMO_HTML_PATHS = (
    REPO_ROOT / "examples" / "service-blueprint-cafe-vn-en.html",
    REPO_ROOT / "examples" / "service-blueprint-saas-onboarding-en.html",
)

FORBIDDEN_PURPLE_HEX = ("#7c3aed", "#6d28d9", "#f5f3ff", "#ddd6fe", "#8b5cf6", "#a855f7")
DECORATIVE_UNICODE = ("★", "✓", "▼", "↓", "←", "→")


def _parse_root_vars(css: str) -> dict[str, str]:
    vars_map: dict[str, str] = {}
    for block in re.findall(r":root(?:\s*,\s*:host)?\s*\{(.*?)\}", css, flags=re.DOTALL):
        for name, val in re.findall(r"(--[a-zA-Z0-9-]+)\s*:\s*([^;{}]+)(?:;|$)", block):
            vars_map[name.strip()] = val.strip()
    return vars_map


def _resolve_var(value: str, vars_map: dict[str, str], max_depth: int = 8) -> str:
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


class UiDesignStandardTests(unittest.TestCase):
    def _extract_style(self, html_text: str) -> str:
        m = re.search(r"<style>(.*?)</style>", html_text, re.DOTALL)
        self.assertIsNotNone(m, "Missing <style> block")
        return m.group(1)

    def _strip_root_block(self, css: str) -> str:
        return re.sub(r":root(?:\s*,\s*:host)?\s*\{.*?\}", "", css, flags=re.DOTALL)

    def _strip_print_block(self, css: str) -> str:
        return re.sub(r"@media print\s*\{.*?\}\s*\}", "", css, flags=re.DOTALL)

    def _strip_css_comments(self, css: str) -> str:
        return re.sub(r"/\*.*?\*/", "", css, flags=re.DOTALL)

    def test_template_and_demos_follow_design_standard(self) -> None:
        targets = (TEMPLATE_PATH, *DEMO_HTML_PATHS)
        for path in targets:
            with self.subTest(file=path.name):
                self.assertTrue(path.is_file(), f"Missing {path}")
                text = path.read_text(encoding="utf-8")
                css = self._strip_css_comments(self._extract_style(text))
                lower = text.lower()
                root_vars = _parse_root_vars(css)

                # 1. Balanced CSS syntax (prevents parser drop of utilities/components)
                self.assertEqual(css.count("{"), css.count("}"), f"Unbalanced braces in CSS of {path.name}")
                self.assertEqual(css.count("("), css.count(")"), f"Unbalanced parentheses in CSS of {path.name}")
                self.assertEqual(css.count("["), css.count("]"), f"Unbalanced brackets in CSS of {path.name}")

                # 2. Zero purple palette / zero AI-slop tells
                for hex_code in FORBIDDEN_PURPLE_HEX:
                    self.assertNotIn(hex_code, lower, f"Forbidden purple {hex_code} found in {path.name}")

                self.assertNotIn("linear-gradient(", css, "CSS gradients are banned")
                self.assertNotIn("radial-gradient(", css, "Radial gradients are banned")
                self.assertNotIn("backdrop-filter", css, "Glassmorphism backdrop-filter is banned")
                self.assertNotIn("box-shadow", css, "CSS box-shadow is banned; use hairlines")

                # 2. Primary Blue (#2563eb) + 3-tier token presence
                self.assertIn("--primitive-blue-600", root_vars, "Missing Tier 1 --primitive-blue-600")
                self.assertIn("--primary", root_vars, "Missing Tier 2 --primary")
                self.assertIn("--btn-primary-bg", root_vars, "Missing Tier 3 --btn-primary-bg")
                self.assertEqual(
                    _resolve_var("var(--primary)", root_vars).lower(),
                    "#2563eb",
                    "Primary color token must resolve to Blue #2563eb",
                )

                # 3. Single font family (Be Vietnam Pro), Golden Ratio 4px-grid font sizes, zero monospace, zero CDN
                self.assertIn("--font-sans", root_vars, "Missing --font-sans token")
                font_val = _resolve_var("var(--font-sans)", root_vars).lower()
                self.assertIn("be vietnam pro", font_val)
                self.assertNotIn("inter", font_val)
                self.assertNotIn("roboto", font_val)

                allowed_fs_px = {12, 16, 20, 24, 32, 40}
                for raw_fs in re.findall(r"font-size\s*:\s*([^;{}]+)", css):
                    resolved_fs = _resolve_var(raw_fs, root_vars).lower()
                    if resolved_fs.endswith("px"):
                        px_val = float(resolved_fs[:-2])
                    elif resolved_fs.endswith("rem"):
                        px_val = float(resolved_fs[:-3]) * 16.0
                    else:
                        continue
                    self.assertEqual(px_val % 4, 0, f"Off-grid font-size {raw_fs}->{resolved_fs} in {path.name}")
                    self.assertIn(int(px_val), allowed_fs_px, f"Font-size {resolved_fs} outside Golden Ratio scale")

                allowed_lh_px = {16, 24, 28, 32, 40, 48}
                for raw_lh in re.findall(r"line-height\s*:\s*([^;{}]+)", css):
                    clean_lh = raw_lh.strip()
                    if clean_lh in ("inherit", "normal"):
                        continue
                    resolved_lh = _resolve_var(clean_lh, root_vars).lower()
                    if resolved_lh.endswith("px"):
                        lh_px = float(resolved_lh[:-2])
                        self.assertIn(int(round(lh_px)), allowed_lh_px, f"Off-grid line-height {raw_lh}->{resolved_lh} in {path.name}")
                    elif resolved_lh.endswith("rem"):
                        lh_px = float(resolved_lh[:-3]) * 16.0
                        self.assertIn(int(round(lh_px)), allowed_lh_px, f"Off-grid line-height {raw_lh}->{resolved_lh} in {path.name}")
                    elif re.fullmatch(r"\d+(?:\.\d+)?", resolved_lh):
                        num_lh = float(resolved_lh)
                        self.assertIn(num_lh, (0.0, 1.0, 1.5), f"Unitless off-grid line-height {raw_lh} in {path.name}")

                # Layout containment (INT-01, INT-03, INT-08): prevent .sr-only page horizontal overflow & mobile table overflow
                matrix_card_m = re.search(r"\.bp-matrix-card\s*\{([^}]*)\}", css, flags=re.DOTALL)
                self.assertIsNotNone(matrix_card_m, f"Missing .bp-matrix-card rule in {path.name}")
                self.assertRegex(matrix_card_m.group(1), r"position\s*:\s*relative")
                self.assertRegex(matrix_card_m.group(1), r"max-width\s*:\s*100%")

                grid_wrap_m = re.search(r"\.bp-grid-wrap\s*\{([^}]*)\}", css, flags=re.DOTALL)
                self.assertIsNotNone(grid_wrap_m, f"Missing .bp-grid-wrap rule in {path.name}")
                self.assertRegex(grid_wrap_m.group(1), r"position\s*:\s*relative")
                self.assertRegex(grid_wrap_m.group(1), r"(?<![-\w])width\s*:\s*100%")

                resp_tbl_m = re.search(
                    r"\.bp-responsive-table\s*,\s*\.bp-responsive-table\s+tbody\s*\{([^}]*)\}",
                    css,
                    flags=re.DOTALL,
                )
                self.assertIsNotNone(resp_tbl_m, f"Missing mobile .bp-responsive-table block in {path.name}")
                self.assertRegex(resp_tbl_m.group(1), r"display\s*:\s*block")
                self.assertRegex(resp_tbl_m.group(1), r"(?<![-\w])width\s*:\s*100%")
                self.assertRegex(css, r"\.cx-curve-node[^{]*\{[^}]*min-height\s*:\s*44px")

                # Zero Tier-1 primitive leaks outside :root
                non_root_check = self._strip_print_block(self._strip_root_block(css))
                self.assertEqual(
                    re.findall(r"var\(\s*--primitive-[a-zA-Z0-9-]+\s*\)", non_root_check),
                    [],
                    f"Tier-1 primitive token leaked outside :root in {path.name}",
                )

                chrome_parts = text.split("/* === BLUEPRINT_PAYLOAD_START === */")
                if len(chrome_parts) == 2 and "/* === BLUEPRINT_PAYLOAD_END === */" in chrome_parts[1]:
                    chrome_text = chrome_parts[0] + chrome_parts[1].split("/* === BLUEPRINT_PAYLOAD_END === */")[1]
                else:
                    chrome_text = text
                chrome_lower = chrome_text.lower()
                for forbidden_mono in ("monospace", "--font-mono", "ui-monospace", "sf mono", "menlo", "consolas"):
                    self.assertNotIn(
                        forbidden_mono,
                        chrome_lower,
                        f"Forbidden monospace reference '{forbidden_mono}' found in {path.name}",
                    )
                self.assertNotIn("<select", chrome_lower, f"Native <select> found in {path.name}; use shadcn Select")
                self.assertNotIn("100vw", css, f"Forbidden 100vw found in {path.name}")
                self.assertIn("scroll-margin-top", css)
                self.assertIsNotNone(re.search(r"@media\s*\(\s*hover\s*:\s*hover\s*\)", css))
                self.assertEqual(
                    re.findall(r'(?:src|href)=["\']https?:', text),
                    [],
                    "External HTTP(S) asset requests are forbidden",
                )

                # 4. Color tokens live only inside :root
                non_root_css = self._strip_print_block(self._strip_root_block(css))
                self.assertEqual(
                    re.findall(r"#[0-9a-fA-F]{3,8}\b", non_root_css),
                    [],
                    "Raw #hex literals found outside :root",
                )

                # 5. Strict <= 4 distinct non-zero border-radius values (resolving 3-tier var chains)
                used_radii: set[str] = set()
                for val in re.findall(r"border-radius\s*:\s*([^;{}]+)", css):
                    resolved = _resolve_var(val, root_vars)
                    if resolved not in ("0", "0px"):
                        used_radii.add(resolved)
                self.assertLessEqual(
                    len(used_radii),
                    4,
                    f"Too many non-zero border-radius values ({len(used_radii)}): {sorted(used_radii)}",
                )

                # 6. Required light-theme, focus ring, reduced-motion, no inline onclick, and valid JS syntax
                self.assertIsNotNone(re.search(r"color-scheme\s*:\s*light", css))
                self.assertIn(":focus-visible", css)
                self.assertIn("prefers-reduced-motion", css)
                self.assertIsNone(
                    re.search(r'\bonclick\s*=\s*["\']', text, re.IGNORECASE),
                    f"Inline HTML onclick attribute found in {path.name}",
                )
                self.assertNotIn('height="auto"', text)

                scripts = re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>", text, re.DOTALL)
                self.assertTrue(scripts)
                for block in scripts:
                    proc = subprocess.run(["node", "--check"], input=block, text=True, capture_output=True)
                    self.assertEqual(proc.returncode, 0, proc.stderr)

    def test_ui_chrome_uses_svg_icons_instead_of_decorative_unicode(self) -> None:
        text = TEMPLATE_PATH.read_text(encoding="utf-8")
        before_payload = text.split("/* === BLUEPRINT_PAYLOAD_START === */")[0]
        after_payload = text.split("/* === BLUEPRINT_PAYLOAD_END === */")[1]
        chrome = before_payload + after_payload
        for glyph in DECORATIVE_UNICODE:
            self.assertNotIn(
                glyph,
                chrome,
                f"Decorative unicode '{glyph}' found in UI chrome; use SvgIcon instead",
            )

    def test_ui_never_displays_inventory_ids(self) -> None:
        targets = (TEMPLATE_PATH, *DEMO_HTML_PATHS)
        for path in targets:
            with self.subTest(file=path.name):
                text = path.read_text(encoding="utf-8")
                before_payload = text.split("/* === BLUEPRINT_PAYLOAD_START === */")[0]
                after_payload = text.split("/* === BLUEPRINT_PAYLOAD_END === */")[1]
                chrome = before_payload + after_payload
                self.assertIsNone(
                    re.search(r"\bcatalogIds\b", chrome),
                    f"UI chrome in {path.name} must not render catalogIds",
                )
                self.assertIsNone(
                    re.search(r"\binv-\d+\b", chrome, re.IGNORECASE),
                    f"Raw inventory ID found in UI chrome of {path.name}",
                )

    def test_demo_jsons_have_kpi_truth_and_no_framework_leakage(self) -> None:
        for json_path in DEMO_JSON_PATHS:
            with self.subTest(file=json_path.name):
                raw = json.loads(json_path.read_text(encoding="utf-8"))
                locales = raw.get("locales") if isinstance(raw.get("locales"), dict) else {raw.get("lang", "en"): raw}
                for loc_key, doc in locales.items():
                    with self.subTest(locale=loc_key):
                        stages = doc.get("stages") or []
                        actors = doc.get("actors") or []
                        inv = doc.get("inventoryCatalog") or []
                        kpis = doc.get("kpis") or []
                        has_cx_row = any(st.get("cxRole") or st.get("emotion") is not None or st.get("peakEndTag") for st in stages)
                        expected_lanes = 6 if has_cx_row else 5

                        scope_kpi = kpis[0]
                        self.assertIn(f"{len(stages)} Stages", scope_kpi.get("valueOffPeak", ""))
                        self.assertIn(f"{expected_lanes} Lanes", scope_kpi.get("valueOffPeak", ""))
                        self.assertIn(f"{len(stages)} Stages", scope_kpi.get("valuePeak", ""))
                        self.assertIn(f"{expected_lanes} Lanes", scope_kpi.get("valuePeak", ""))

                        actor_kpi = kpis[-1]
                        self.assertIn(f"{len(actors)} ", actor_kpi.get("valueOffPeak", ""))
                        self.assertIn(f"{len(inv)} ", actor_kpi.get("valueOffPeak", ""))

                        for row in doc.get("cxScorecard") or []:
                            self.assertNotIn("GOV.UK", row.get("category", ""))
                            self.assertNotIn("GOV.UK", row.get("metric", ""))

    def test_structural_blueprint_boundary_lines_present_and_ordered(self) -> None:
        targets = (TEMPLATE_PATH, *DEMO_HTML_PATHS)
        required_tokens = (
            "--line-interaction",
            "--line-visibility",
            "--line-internal",
        )
        ordered_boundaries = (
            "line-of-interaction",
            "line-of-visibility",
            "line-of-internal-interaction",
        )
        required_labels = (
            "Line of Interaction",
            "Line of Visibility",
            "Line of Internal Interaction",
        )
        for path in targets:
            with self.subTest(file=path.name):
                text = path.read_text(encoding="utf-8")
                before_payload = text.split("/* === BLUEPRINT_PAYLOAD_START === */")[0]
                after_payload = text.split("/* === BLUEPRINT_PAYLOAD_END === */")[1]
                chrome = before_payload + after_payload

                for token in required_tokens:
                    self.assertIn(token, chrome, f"Missing CSS token '{token}' in {path.name}")
                for label in required_labels:
                    self.assertIn(label, chrome, f"Missing boundary label '{label}' in {path.name}")

                positions: list[int] = []
                for boundary in ordered_boundaries:
                    m = re.search(rf'["\']?data-boundary["\']?\s*[:=]\s*["\']{re.escape(boundary)}["\']', chrome)
                    self.assertIsNotNone(m, f"Missing boundary divider '{boundary}' in {path.name}")
                    positions.append(m.start())
                self.assertEqual(
                    positions,
                    sorted(positions),
                    f"Boundary dividers out of ontology order in {path.name}",
                )


if __name__ == "__main__":
    unittest.main()

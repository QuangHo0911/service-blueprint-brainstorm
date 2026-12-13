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


class UiDesignStandardTests(unittest.TestCase):
    def _extract_style(self, html_text: str) -> str:
        m = re.search(r"<style>(.*?)</style>", html_text, re.DOTALL)
        self.assertIsNotNone(m, "Missing <style> block")
        return m.group(1)

    def _strip_root_block(self, css: str) -> str:
        return re.sub(r":root\s*\{.*?\}", "", css, flags=re.DOTALL)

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

                # 1. Zero purple palette / zero AI-slop tells
                for hex_code in FORBIDDEN_PURPLE_HEX:
                    self.assertNotIn(hex_code, lower, f"Forbidden purple {hex_code} found in {path.name}")

                self.assertNotIn("linear-gradient(", css, "CSS gradients are banned")
                self.assertNotIn("radial-gradient(", css, "Radial gradients are banned")
                self.assertNotIn("backdrop-filter", css, "Glassmorphism backdrop-filter is banned")
                self.assertNotIn("box-shadow", css, "CSS box-shadow is banned; use hairlines")

                # 2. Avoid overused fonts, monospace fonts, and CDN requests
                font_m = re.search(r"--font-sans:\s*([^;]+);", css)
                self.assertIsNotNone(font_m, "Missing --font-sans token")
                font_val = font_m.group(1).lower()
                self.assertIn("be vietnam pro", font_val)
                self.assertNotIn("inter", font_val)
                self.assertNotIn("roboto", font_val)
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
                self.assertNotIn("<select", chrome_lower, f"Native <select> found in {path.name}; use .ds-select")
                self.assertNotIn("100vw", css, f"Forbidden 100vw found in {path.name}")
                self.assertIn("scroll-margin-top", css)
                self.assertIn("@media (hover: hover)", css)
                self.assertEqual(
                    re.findall(r'(?:src|href)=["\']https?:', text),
                    [],
                    "External HTTP(S) asset requests are forbidden",
                )

                # 3. Color tokens live only inside :root
                non_root_css = self._strip_print_block(self._strip_root_block(css))
                self.assertEqual(
                    re.findall(r"#[0-9a-fA-F]{3,8}\b", non_root_css),
                    [],
                    "Raw #hex literals found outside :root",
                )

                # 4. Strict <= 4 distinct non-zero border-radius values
                root_m = re.search(r":root\s*\{(.*?)\}", css, re.DOTALL)
                self.assertIsNotNone(root_m)
                radius_tokens = dict(re.findall(r"(--r-[a-z0-9-]+)\s*:\s*([^;]+);", root_m.group(1)))
                used_radii: set[str] = set()
                for val in re.findall(r"border-radius\s*:\s*([^;]+);", css):
                    raw = val.strip()
                    resolved = radius_tokens.get(raw, raw)
                    if resolved not in ("0", "0px"):
                        used_radii.add(resolved)
                self.assertLessEqual(
                    len(used_radii),
                    4,
                    f"Too many non-zero border-radius values ({len(used_radii)}): {sorted(used_radii)}",
                )

                # 5. Required light-theme, focus ring, reduced-motion, and valid JS syntax
                self.assertIn("color-scheme: light", css)
                self.assertIn(":focus-visible", css)
                self.assertIn("prefers-reduced-motion", css)
                self.assertNotIn("onclick=", text)
                self.assertNotIn('height="auto"', text)

                scripts = re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>", text, re.DOTALL)
                self.assertTrue(scripts)
                for block in scripts:
                    proc = subprocess.run(["node", "--check"], input=block, text=True, capture_output=True)
                    self.assertEqual(proc.returncode, 0, proc.stderr)

    def test_ui_chrome_uses_svg_icons_instead_of_decorative_unicode(self) -> None:
        text = TEMPLATE_PATH.read_text(encoding="utf-8")
        # Exclude the JSON payload section; inspect static HTML + I18N + JS template strings
        before_payload = text.split("/* === BLUEPRINT_PAYLOAD_START === */")[0]
        after_payload = text.split("/* === BLUEPRINT_PAYLOAD_END === */")[1]
        chrome = before_payload + after_payload
        for glyph in DECORATIVE_UNICODE:
            self.assertNotIn(
                glyph,
                chrome,
                f"Decorative unicode '{glyph}' found in UI chrome; use svgIcon(...) instead",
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
            'data-boundary="line-of-interaction"',
            'data-boundary="line-of-visibility"',
            'data-boundary="line-of-internal-interaction"',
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

                positions = [chrome.find(marker) for marker in ordered_boundaries]
                for marker, pos in zip(ordered_boundaries, positions):
                    self.assertNotEqual(pos, -1, f"Missing boundary divider {marker} in {path.name}")
                self.assertEqual(
                    positions,
                    sorted(positions),
                    f"Boundary dividers out of ontology order in {path.name}",
                )


if __name__ == "__main__":
    unittest.main()

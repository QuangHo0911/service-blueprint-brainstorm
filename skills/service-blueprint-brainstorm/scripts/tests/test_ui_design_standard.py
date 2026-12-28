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
FORBIDDEN_LEGACY_HEX = ("#fafafa", "#b83f0a", "#993207", "#fff5ef", "#f2c4ae")
FORBIDDEN_LEGACY_STATUS_HEX = ("#b45309", "#b91c1c", "#fffbeb", "#fde68a", "#fef2f2", "#fecaca")
FORBIDDEN_FONT_RE = re.compile(r"(be[\s+_-]*vietnam[\s+_-]*pro|jetbrains[\s+_-]*mono|\blora\b|\broboto\b)", re.I)
REQUIRED_STATUS_TOKENS = {
    "--success": "#15803d",
    "--success-soft": "#f0fdf4",
    "--success-border": "#bbf7d0",
    "--warning": "#92400e",
    "--warning-soft": "#fef3c7",
    "--warning-border": "#fcd34d",
    "--danger": "#881337",
    "--danger-soft": "#ffe4e6",
    "--danger-border": "#fecdd3",
}
DECORATIVE_UNICODE = ("★", "✓", "▼", "↓", "←", "→")
DS_VERIFY_SCRIPT = Path.home() / "Products" / "design-system" / "scripts" / "verify_consumer.py"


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

                # 1. Zero purple palette / zero legacy vermilion & status / zero AI-slop tells
                for hex_code in FORBIDDEN_PURPLE_HEX:
                    self.assertNotIn(hex_code, lower, f"Forbidden purple {hex_code} found in {path.name}")
                for hex_code in FORBIDDEN_LEGACY_HEX:
                    self.assertNotIn(hex_code, lower, f"Forbidden legacy hex {hex_code} found in {path.name}")
                for hex_code in FORBIDDEN_LEGACY_STATUS_HEX:
                    self.assertNotIn(hex_code, lower, f"Forbidden legacy status hex {hex_code} found in {path.name}")

                self.assertNotIn("linear-gradient(", css, "CSS gradients are banned")
                self.assertNotIn("radial-gradient(", css, "Radial gradients are banned")
                self.assertNotIn("backdrop-filter", css, "Glassmorphism backdrop-filter is banned")
                self.assertNotIn("box-shadow", css, "CSS box-shadow is banned; use hairlines")

                # 2. Shared Design System v1.2.0 core palette + status tokens + offline Inter typography (zero CDN)
                root_m = re.search(r":root\s*\{(.*?)\}", css, re.DOTALL)
                self.assertIsNotNone(root_m, f"Missing :root block in {path.name}")
                root_css = root_m.group(1)
                self.assertRegex(
                    root_css,
                    r"--bg\s*:\s*#faf7f2\s*;",
                    f"{path.name} must use shared canvas --bg: #faf7f2",
                )
                self.assertRegex(
                    root_css,
                    r"--accent\s*:\s*#000080\s*;",
                    f"{path.name} must use shared primary accent --accent: #000080",
                )
                for tok_name, tok_val in REQUIRED_STATUS_TOKENS.items():
                    self.assertRegex(
                        root_css,
                        rf"{re.escape(tok_name)}\s*:\s*{re.escape(tok_val)}\s*;",
                        f"{path.name} must declare {tok_name}: {tok_val}",
                    )
                self.assertRegex(
                    root_css,
                    r"--ls-heading\s*:\s*-0\.04em\s*;",
                    f"{path.name} must declare --ls-heading: -0.04em",
                )
                self.assertRegex(
                    root_css,
                    r"--ls-body\s*:\s*0em\s*;",
                    f"{path.name} must declare --ls-body: 0em",
                )

                font_m = re.search(r"--font-sans:\s*([^;]+);", css)
                self.assertIsNotNone(font_m, "Missing --font-sans token")
                font_val = font_m.group(1).lower()
                self.assertRegex(font_val, r"\binter\b", f"{path.name} --font-sans must use Inter")
                self.assertIsNone(
                    FORBIDDEN_FONT_RE.search(font_val),
                    f"Forbidden font found in --font-sans of {path.name}: {font_val}",
                )
                for font_decl in re.findall(r"(?:--font-[\w-]+|font-family)\s*:\s*([^;}]+)", css, re.I):
                    self.assertIsNone(
                        FORBIDDEN_FONT_RE.search(font_decl),
                        f"Forbidden font declaration in {path.name}: {font_decl}",
                    )
                self.assertRegex(
                    css,
                    r"@font-face\s*\{[^}]*font-family\s*:\s*['\"]Inter['\"][^}]*data:font/woff2;base64,",
                    f"{path.name} must embed offline Inter woff2 base64 @font-face",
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
                self.assertNotIn("<select", chrome_lower, f"Native <select> found in {path.name}; use .ds-select")
                self.assertNotIn("100vw", css, f"Forbidden 100vw found in {path.name}")
                self.assertIn("scroll-margin-top", css)
                self.assertIn("@media (hover: hover)", css)
                self.assertEqual(
                    re.findall(r'(?:src|href)=["\']https?:', text, re.I),
                    [],
                    "External HTTP(S) asset requests are forbidden",
                )
                self.assertEqual(
                    re.findall(r"""url\(\s*['"]?https?:""", css, re.I),
                    [],
                    "External HTTP(S) CSS url() requests are forbidden",
                )

                # 3. Color tokens live only inside :root
                non_root_css = self._strip_print_block(self._strip_root_block(css))
                self.assertEqual(
                    re.findall(r"#[0-9a-fA-F]{3,8}\b", non_root_css),
                    [],
                    "Raw #hex literals found outside :root",
                )

                # 4. Strict <= 4 distinct non-zero border-radius values
                radius_tokens = dict(re.findall(r"(--r-[a-z0-9-]+)\s*:\s*([^;]+);", root_css))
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

    def test_matrix_scroll_container_has_zero_padding_for_flush_sticky_column(self) -> None:
        targets = (TEMPLATE_PATH, *DEMO_HTML_PATHS)
        for path in targets:
            with self.subTest(file=path.name):
                css = self._strip_css_comments(self._extract_style(path.read_text(encoding="utf-8")))
                m = re.search(r"\.matrix-card\s*\{([^}]*)\}", css)
                self.assertIsNotNone(m, f"Missing .matrix-card rule in {path.name}")
                pad_m = re.search(r"padding\s*:\s*([^;]+);", m.group(1))
                self.assertIsNotNone(pad_m, f"Missing explicit padding on .matrix-card in {path.name}")
                self.assertIn(
                    pad_m.group(1).strip(),
                    ("0", "0px"),
                    f".matrix-card must use padding: 0 so sticky .lane-label sits flush left in {path.name}",
                )

    def test_shared_design_system_v120_sync_and_consumer_gate(self) -> None:
        design_dir = REPO_ROOT / "design"
        for rel in ("core-palette.css", "ds.manifest.json", "fonts/inter-offline.css", "fonts/OFL.txt"):
            self.assertTrue((design_dir / rel).is_file(), f"Missing synced DS file design/{rel}")

        manifest = json.loads((design_dir / "ds.manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest.get("version"), "1.2.0", "design/ds.manifest.json must be v1.2.0")

        palette = (design_dir / "core-palette.css").read_text(encoding="utf-8")
        self.assertRegex(palette, r"--bg\s*:\s*#faf7f2\s*;")
        self.assertRegex(palette, r"--c-brand-accent\s*:\s*#000080\s*;")
        self.assertRegex(palette, r"--c-status-info\s*:\s*var\(--navy-900\)\s*;")
        self.assertRegex(palette, r"--c-status-warn\s*:\s*#92400e\s*;")
        self.assertRegex(palette, r"--c-status-danger\s*:\s*#881337\s*;")
        self.assertRegex(palette, r"--c-status-success\s*:\s*#15803d\s*;")
        self.assertRegex(palette, r"--font-sans\s*:[^;]*\bInter\b")
        for hx in (*FORBIDDEN_PURPLE_HEX, *FORBIDDEN_LEGACY_HEX, *FORBIDDEN_LEGACY_STATUS_HEX):
            self.assertNotIn(hx, palette.lower(), f"Forbidden hex {hx} found in design/core-palette.css")

        if DS_VERIFY_SCRIPT.is_file():
            proc = subprocess.run(
                [
                    "python3",
                    str(DS_VERIFY_SCRIPT),
                    "--repo",
                    "service-blueprint-brainstorm",
                    "--path",
                    str(REPO_ROOT),
                ],
                text=True,
                capture_output=True,
            )
            self.assertEqual(
                proc.returncode,
                0,
                f"design-system verify_consumer.py failed:\n{proc.stdout}\n{proc.stderr}",
            )

    @staticmethod
    def _iter_css_rule_blocks(css: str) -> list[tuple[str | None, str, str]]:
        """Return (media_query_or_None, selector, declarations) across top-level and @media blocks."""
        blocks: list[tuple[str | None, str, str]] = []

        def _walk(src: str, media: str | None) -> None:
            i, n = 0, len(src)
            while i < n:
                brace = src.find("{", i)
                if brace == -1:
                    break
                header = src[i:brace].strip()
                depth = 1
                j = brace + 1
                while j < n and depth > 0:
                    if src[j] == "{":
                        depth += 1
                    elif src[j] == "}":
                        depth -= 1
                    j += 1
                body = src[brace + 1 : j - 1]
                if header.startswith("@media"):
                    _walk(body, header)
                elif header.startswith("@"):
                    pass
                else:
                    blocks.append((media, header, body))
                i = j

        _walk(css, None)
        return blocks

    def test_wrap_is_full_width_with_strict_24px_side_padding(self) -> None:
        targets = [TEMPLATE_PATH, *DEMO_HTML_PATHS]
        output_dir = REPO_ROOT / "output"
        if output_dir.is_dir():
            targets.extend(sorted(output_dir.rglob("*.html")))

        wrap_sel_rx = re.compile(r"(?:^|[\s,{])\.wrap(?=$|[\s,{.:#\[>~+])")

        def _resolve_len(raw: str, tokens: dict[str, str]) -> str:
            val = raw.strip().lower()
            m_var = re.fullmatch(r"var\((--[a-z0-9-]+)\)", val)
            if m_var:
                return tokens.get(m_var.group(1), val).strip().lower()
            return val

        for path in targets:
            with self.subTest(file=str(path.relative_to(REPO_ROOT))):
                self.assertTrue(path.is_file(), f"Missing {path}")
                css = self._strip_css_comments(self._extract_style(path.read_text(encoding="utf-8")))
                self.assertIsNone(
                    re.search(r"max-width\s*:\s*1344px\b", css, re.I),
                    f"Forbidden max-width: 1344px found in {path.name}",
                )
                root_m = re.search(r":root\s*\{(.*?)\}", css, re.DOTALL)
                self.assertIsNotNone(root_m, f"Missing :root block in {path.name}")
                tokens = dict(re.findall(r"(--[a-z0-9-]+)\s*:\s*([^;]+);", root_m.group(1), re.I))
                self.assertEqual(
                    tokens.get("--sp-6", "").strip().lower(),
                    "24px",
                    f"--sp-6 must equal 24px in {path.name}",
                )

                wrap_blocks = [
                    (media, sel, body)
                    for media, sel, body in self._iter_css_rule_blocks(css)
                    if wrap_sel_rx.search(sel)
                ]
                self.assertTrue(wrap_blocks, f"Missing .wrap CSS rule in {path.name}")

                base_pad_left: str | None = None
                base_pad_right: str | None = None

                for media, sel, body in wrap_blocks:
                    loc = f"{path.name} ({media or 'base'} {sel})"
                    decls = [
                        (p.strip().lower(), v.strip())
                        for p, v in re.findall(r"([a-z-]+)\s*:\s*([^;]+);", body, re.I)
                    ]
                    for prop, raw_val in decls:
                        low_val = raw_val.lower()
                        if prop == "max-width":
                            resolved = _resolve_len(raw_val, tokens)
                            self.assertIn(
                                resolved,
                                ("none", "100%"),
                                f"{loc} must not cap max-width ({raw_val})",
                            )
                        elif prop in ("margin-inline", "margin-left", "margin-right", "margin"):
                            self.assertNotIn(
                                "auto",
                                low_val.split(),
                                f"{loc} must not center via {prop}: {raw_val}",
                            )
                        elif prop in ("padding-left", "padding-inline-start"):
                            resolved = _resolve_len(raw_val, tokens)
                            self.assertEqual(
                                resolved,
                                "24px",
                                f"{loc} {prop} must be 24px (got {raw_val} -> {resolved})",
                            )
                            if media is None:
                                base_pad_left = resolved
                        elif prop in ("padding-right", "padding-inline-end"):
                            resolved = _resolve_len(raw_val, tokens)
                            self.assertEqual(
                                resolved,
                                "24px",
                                f"{loc} {prop} must be 24px (got {raw_val} -> {resolved})",
                            )
                            if media is None:
                                base_pad_right = resolved
                        elif prop == "padding-inline":
                            parts = [_resolve_len(tok, tokens) for tok in raw_val.split()]
                            self.assertTrue(1 <= len(parts) <= 2, f"{loc} invalid padding-inline: {raw_val}")
                            left_v = parts[0]
                            right_v = parts[-1]
                            self.assertEqual(left_v, "24px", f"{loc} padding-inline start must be 24px (got {raw_val})")
                            self.assertEqual(right_v, "24px", f"{loc} padding-inline end must be 24px (got {raw_val})")
                            if media is None:
                                base_pad_left = left_v
                                base_pad_right = right_v
                        elif prop == "padding":
                            parts = [_resolve_len(tok, tokens) for tok in raw_val.split()]
                            self.assertTrue(1 <= len(parts) <= 4, f"{loc} invalid padding: {raw_val}")
                            if len(parts) == 1:
                                right_v = left_v = parts[0]
                            elif len(parts) in (2, 3):
                                right_v = left_v = parts[1]
                            else:
                                right_v, left_v = parts[1], parts[3]
                            self.assertEqual(left_v, "24px", f"{loc} padding-left must be 24px (got {raw_val})")
                            self.assertEqual(right_v, "24px", f"{loc} padding-right must be 24px (got {raw_val})")
                            if media is None:
                                base_pad_left = left_v
                                base_pad_right = right_v

                self.assertEqual(
                    base_pad_left,
                    "24px",
                    f"{path.name} base .wrap must explicitly declare 24px left padding",
                )
                self.assertEqual(
                    base_pad_right,
                    "24px",
                    f"{path.name} base .wrap must explicitly declare 24px right padding",
                )


if __name__ == "__main__":
    unittest.main()

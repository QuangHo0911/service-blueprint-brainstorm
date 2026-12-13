#!/usr/bin/env python3
"""Automated integrity, 3-tier token aliasing, and CSS sync tests for design-system-ontology.json."""

from __future__ import annotations

import json
import re
import unittest
from pathlib import Path
from typing import Any

TESTS_DIR = Path(__file__).resolve().parent
SKILL_DIR = TESTS_DIR.parent.parent
REPO_ROOT = SKILL_DIR.parent.parent
ONTOLOGY_PATH = SKILL_DIR / "references" / "design-system-ontology.json"
TOKENS_CSS_PATH = REPO_ROOT / "ui" / "src" / "styles" / "tokens.css"
TEMPLATE_PATH = SKILL_DIR / "resources" / "blueprint-template.html"

FORBIDDEN_PURPLE_HEX = ("#7c3aed", "#6d28d9", "#f5f3ff", "#ddd6fe", "#8b5cf6", "#a855f7")


def _flatten_tier(section: dict[str, Any]) -> dict[str, dict[str, Any]]:
    flat: dict[str, dict[str, Any]] = {}
    for key, val in section.items():
        if isinstance(val, dict) and "cssVar" in val:
            flat[key] = val
        elif isinstance(val, dict):
            for sub_key, sub_val in val.items():
                if isinstance(sub_val, dict) and "cssVar" in sub_val:
                    flat[sub_key] = sub_val
    return flat


class DesignSystemOntologyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.ontology: dict[str, Any] = json.loads(ONTOLOGY_PATH.read_text(encoding="utf-8"))
        cls.primitives = _flatten_tier(cls.ontology["tokens"]["primitive"])
        cls.semantics = _flatten_tier(cls.ontology["tokens"]["semantic"])
        cls.components_tokens = _flatten_tier(cls.ontology["tokens"]["component"])
        cls.all_token_keys = set(cls.primitives) | set(cls.semantics) | set(cls.components_tokens)

        cls.component_ids = {c["id"] for c in cls.ontology["components"]}
        cls.screen_ids = {s["id"] for s in cls.ontology["screens"]}
        cls.pattern_ids = {p["id"] for p in cls.ontology["patterns"]}
        cls.slot_ids = {s["id"] for s in cls.ontology["slots"]}
        cls.rule_ids = {r["id"] for r in cls.ontology["rules"]}
        cls.hierarchy_ids = {h["id"] for h in cls.ontology["hierarchies"]}
        cls.flow_ids = {f["id"] for f in cls.ontology["flows"]}
        cls.gate_ids = {g["id"] for g in cls.ontology["gates"]}
        cls.ruling_ids = {r["id"] for r in cls.ontology["rulings"]}

    def test_jsonld_header_and_all_nine_ontology_sections(self) -> None:
        self.assertIn("@context", self.ontology)
        self.assertEqual(self.ontology.get("@type"), "owl:Ontology")
        meta = self.ontology.get("ontologyMeta", {})
        self.assertEqual(meta.get("owlProfile"), "OWL 2 DL")
        self.assertEqual(meta.get("themeMode"), "light-only")
        self.assertEqual(meta.get("primaryColor"), "#2563eb")

        for required_key in (
            "components",
            "tokens",
            "patterns",
            "slots",
            "rules",
            "hierarchies",
            "flows",
            "gates",
            "rulings",
            "slotUsages",
        ):
            self.assertIn(required_key, self.ontology, f"Missing ontology section '{required_key}'")
            self.assertTrue(self.ontology[required_key], f"Empty ontology section '{required_key}'")

    def test_three_tier_token_aliasing_is_strict(self) -> None:
        # Tier 1: Primitives must declare raw values and no forbidden purple hex
        self.assertGreater(len(self.primitives), 0)
        for key, tok in self.primitives.items():
            self.assertIn("value", tok, f"Primitive token '{key}' missing raw 'value'")
            self.assertNotIn("aliasOf", tok, f"Primitive token '{key}' must not alias another token")
            val_lower = str(tok["value"]).lower()
            for purple in FORBIDDEN_PURPLE_HEX:
                self.assertNotIn(purple, val_lower, f"Forbidden purple {purple} in '{key}'")

        # Tier 2: Semantic tokens must alias ONLY Tier 1 Primitive tokens
        self.assertGreater(len(self.semantics), 0)
        for key, tok in self.semantics.items():
            target = tok.get("aliasOf")
            self.assertIn(
                target,
                self.primitives,
                f"Semantic token '{key}' must alias a primitive token (got '{target}')",
            )
            self.assertNotIn("value", tok, f"Semantic token '{key}' must not hardcode raw 'value'")

        # Primary color must resolve to Blue #2563eb
        primary_alias = self.semantics["semantic.primary"]["aliasOf"]
        self.assertEqual(self.primitives[primary_alias]["value"].lower(), "#2563eb")

        # Typography scale: 16px baseline * 1.618^(n/2), 4px grid rounded, min 12px
        ts_meta = self.ontology["ontologyMeta"]["typographyScale"]
        self.assertEqual(ts_meta["baselinePx"], 16)
        self.assertAlmostEqual(ts_meta["ratio"], 1.618, places=3)
        self.assertEqual(ts_meta["roundingGridPx"], 4)
        self.assertEqual(ts_meta["minFontSizePx"], 12)
        expected_sizes = set(ts_meta["allowedSizesPx"])
        self.assertEqual(expected_sizes, {12, 16, 20, 24, 32, 40})

        actual_fs_px: set[int] = set()
        for key, tok in self.primitives.items():
            if key.startswith("primitive.fs."):
                px = tok["px"]
                self.assertGreaterEqual(px, 12, f"Font size '{key}' below 12px floor")
                self.assertEqual(px % 4, 0, f"Font size '{key}' ({px}px) not divisible by 4")
                actual_fs_px.add(px)
            elif key.startswith("primitive.lh."):
                px = tok["px"]
                self.assertGreaterEqual(px, 16, f"Line height '{key}' below 16px floor")
                self.assertEqual(px % 4, 0, f"Line height '{key}' ({px}px) not divisible by 4")
        self.assertEqual(actual_fs_px, expected_sizes)

        # Tier 3: Component tokens must alias ONLY Tier 2 Semantic tokens (never skip to primitive)
        self.assertGreater(len(self.components_tokens), 0)
        for key, tok in self.components_tokens.items():
            target = tok.get("aliasOf")
            self.assertIn(
                target,
                self.semantics,
                f"Component token '{key}' must alias a semantic token (got '{target}')",
            )
            self.assertIn(
                tok.get("component"),
                self.component_ids,
                f"Component token '{key}' references unknown component '{tok.get('component')}'",
            )

    def test_nine_layer_referential_integrity(self) -> None:
        # Patterns reference valid screens
        for pat in self.ontology["patterns"]:
            self.assertIn(pat["screen"], self.screen_ids)

        # Slots reference valid patterns, screens, components, and tokens
        for slot in self.ontology["slots"]:
            self.assertIn(slot["pattern"], self.pattern_ids)
            self.assertIn(slot["screen"], self.screen_ids)
            for cid in slot["allowedComponents"]:
                self.assertIn(cid, self.component_ids)
            for tid in slot["requiredTokens"]:
                self.assertIn(tid, self.all_token_keys)

        # Components reference valid tokens and files
        for cmp_def in self.ontology["components"]:
            for tid in cmp_def["tokens"]:
                self.assertIn(tid, self.all_token_keys)
            if cmp_def.get("file"):
                self.assertTrue(
                    (REPO_ROOT / cmp_def["file"]).is_file(),
                    f"Component '{cmp_def['id']}' file missing: {cmp_def['file']}",
                )

        # Slot usages bind all 9 concepts cleanly
        usage_ids: set[str] = set()
        for usage in self.ontology["slotUsages"]:
            uid = usage["id"]
            self.assertNotIn(uid, usage_ids, f"Duplicate slotUsage id '{uid}'")
            usage_ids.add(uid)

            self.assertIn(usage["component"], self.component_ids)
            self.assertIn(usage["slot"], self.slot_ids)
            self.assertIn(usage["pattern"], self.pattern_ids)
            self.assertIn(usage["hierarchy"]["hierarchyId"], self.hierarchy_ids)
            self.assertIn(usage["flow"]["flowId"], self.flow_ids)
            self.assertIn(usage["gate"], self.gate_ids)
            self.assertIn(usage["ruling"], self.ruling_ids)

            for rid in usage["rules"]:
                self.assertIn(rid, self.rule_ids)

            tok_groups = usage["token"]
            for axis in ("color", "radius", "spacing"):
                self.assertTrue(tok_groups.get(axis), f"Usage '{uid}' missing token.{axis}")
                for tid in tok_groups[axis]:
                    self.assertIn(tid, self.all_token_keys, f"Usage '{uid}' unknown token '{tid}'")

        # Hierarchies and Flows reference valid usage IDs
        for h in self.ontology["hierarchies"]:
            self.assertIn(h["slot"], self.slot_ids)
            ranks = [item["rank"] for item in h["order"]]
            self.assertEqual(ranks, sorted(ranks), f"Hierarchy '{h['id']}' ranks not ordered")
            for item in h["order"]:
                self.assertIn(item["usageId"], usage_ids)

        for fl in self.ontology["flows"]:
            self.assertTrue(fl["endGoal"])
            for st in fl["steps"]:
                self.assertIn(st["screen"], self.screen_ids)
                self.assertIn(st["triggerUsageId"], usage_ids)

        # Gates declare permissions, recordStatus, and componentStates
        for gate in self.ontology["gates"]:
            self.assertTrue(gate.get("permissions"))
            self.assertTrue(gate.get("recordStatus"))
            states = gate.get("componentStates", {})
            for req_state in ("default", "loading", "empty", "error"):
                self.assertIn(req_state, states, f"Gate '{gate['id']}' missing state '{req_state}'")

        # Rulings declare decision metadata & supersedes
        for ruling in self.ontology["rulings"]:
            for field in ("id", "title", "decidedBy", "decidedAt", "scope", "supersedes"):
                self.assertTrue(ruling.get(field), f"Ruling '{ruling.get('id')}' missing '{field}'")

    def test_tokens_synced_with_css_and_compiled_template(self) -> None:
        tokens_css = TOKENS_CSS_PATH.read_text(encoding="utf-8")
        template_html = TEMPLATE_PATH.read_text(encoding="utf-8")
        style_m = re.search(r"<style>(.*?)</style>", template_html, re.DOTALL)
        self.assertIsNotNone(style_m)
        compiled_css = style_m.group(1)

        all_defs = {**self.primitives, **self.semantics, **self.components_tokens}
        for key, tok in all_defs.items():
            css_var = tok["cssVar"]
            self.assertIn(f"{css_var}:", tokens_css, f"Token '{key}' ({css_var}) missing in tokens.css")
            self.assertIn(
                f"{css_var}:",
                compiled_css,
                f"Token '{key}' ({css_var}) missing in compiled blueprint-template.html",
            )


if __name__ == "__main__":
    unittest.main()

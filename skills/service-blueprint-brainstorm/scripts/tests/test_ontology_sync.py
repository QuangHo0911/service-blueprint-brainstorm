#!/usr/bin/env python3
"""Automated integrity and sync tests for service-blueprint-ontology.json (OWL 2 DL / JSON-LD)."""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path
from typing import Any

SCRIPTS_DIR = Path(__file__).resolve().parent.parent
SKILL_DIR = SCRIPTS_DIR.parent
REPO_ROOT = SKILL_DIR.parent.parent
ONTOLOGY_PATH = SKILL_DIR / "references" / "service-blueprint-ontology.json"

sys.path.insert(0, str(SCRIPTS_DIR))
import render_blueprint as rb  # noqa: E402


class OntologySyncTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.ontology: dict[str, Any] = json.loads(ONTOLOGY_PATH.read_text(encoding="utf-8"))
        cls.classes_by_id: dict[str, dict[str, Any]] = {
            c["id"]: c for c in cls.ontology["classes"]
        }
        cls.value_spaces_by_id: dict[str, dict[str, Any]] = {
            vs["id"]: vs for vs in cls.ontology.get("semanticValueSpaces", [])
        }
        cls.all_sbo_types: set[str] = set(cls.classes_by_id) | set(cls.value_spaces_by_id)
        cls.axiom_ids: set[str] = {ax["id"] for ax in cls.ontology.get("axioms", [])}

    def test_jsonld_header_and_metadata(self) -> None:
        self.assertIn("@context", self.ontology)
        self.assertEqual(self.ontology.get("@type"), "owl:Ontology")
        meta = self.ontology.get("ontologyMeta", {})
        self.assertTrue(meta.get("id"))
        self.assertTrue(meta.get("version"))
        self.assertEqual(meta.get("owlProfile"), "OWL 2 DL")

    def test_graph_referential_integrity(self) -> None:
        layer_ids = {layer["id"] for layer in self.ontology["layers"]}

        self.assertEqual(
            len(self.classes_by_id),
            len(self.ontology["classes"]),
            "Duplicate class IDs in service-blueprint-ontology.json",
        )

        for cls_node in self.ontology["classes"]:
            if "layer" in cls_node and cls_node["layer"] is not None:
                self.assertIn(
                    cls_node["layer"],
                    layer_ids,
                    f"Class '{cls_node['id']}' references unknown layer '{cls_node['layer']}'",
                )
            for ref_key in ("subClassOf", "disjointWith"):
                refs = cls_node.get(ref_key) or []
                if isinstance(refs, str):
                    refs = [refs]
                for ref in refs:
                    if ref.startswith("sbo:"):
                        self.assertIn(
                            ref,
                            self.all_sbo_types,
                            f"Class '{cls_node['id']}' {ref_key} references unknown type '{ref}'",
                        )

        for line in self.ontology["boundaryLines"]:
            for side in ("above", "below"):
                for ref in line["separates"][side]:
                    self.assertIn(
                        ref,
                        self.all_sbo_types,
                        f"BoundaryLine '{line['id']}' ({side}) references unknown class '{ref}'",
                    )

        seen_rel_ids: set[str] = set()
        for rel in self.ontology["relationships"]:
            self.assertNotIn(rel["id"], seen_rel_ids, f"Duplicate relationship id '{rel['id']}'")
            seen_rel_ids.add(rel["id"])
            for endpoint in ("domain", "range"):
                target = rel[endpoint]
                if isinstance(target, str) and target.startswith("sbo:"):
                    self.assertIn(
                        target,
                        self.all_sbo_types,
                        f"Relationship '{rel['id']}' {endpoint} references unknown type '{target}'",
                    )
            for ax_id in rel.get("enforcedBy", []):
                self.assertIn(
                    ax_id,
                    self.axiom_ids,
                    f"Relationship '{rel['id']}' references unknown axiom '{ax_id}'",
                )

        for ax in self.ontology.get("axioms", []):
            for target in ax.get("appliesTo", []):
                if target.startswith("sbo:"):
                    self.assertIn(
                        target,
                        self.all_sbo_types,
                        f"Axiom '{ax['id']}' appliesTo unknown type '{target}'",
                    )

        for cq in self.ontology.get("competencyQuestions", []):
            for target in cq.get("targetClasses", []):
                if target.startswith("sbo:"):
                    self.assertIn(
                        target,
                        self.all_sbo_types,
                        f"CQ '{cq['id']}' targetClasses references unknown type '{target}'",
                    )

    def test_peak_end_value_space_matches_renderer(self) -> None:
        peak_end = self.value_spaces_by_id.get("sbo:PeakEndRole")
        self.assertIsNotNone(peak_end, "sbo:PeakEndRole missing from semanticValueSpaces")
        individuals = peak_end.get("individuals", [])
        self.assertEqual(
            len(individuals),
            len(rb.VALID_CX_ROLES),
            "sbo:PeakEndRole individuals count must match render_blueprint.VALID_CX_ROLES",
        )

    def test_entry_points_reference_ontology(self) -> None:
        for rel_path in (
            "AGENTS.md",
            "skills/service-blueprint-brainstorm/SKILL.md",
            "skills/cx-studio/SKILL.md",
        ):
            content = (REPO_ROOT / rel_path).read_text(encoding="utf-8")
            self.assertIn(
                "service-blueprint-ontology.json",
                content,
                f"Entry point '{rel_path}' must reference service-blueprint-ontology.json",
            )


if __name__ == "__main__":
    unittest.main()

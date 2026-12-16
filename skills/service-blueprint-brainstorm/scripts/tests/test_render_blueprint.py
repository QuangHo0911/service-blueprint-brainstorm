#!/usr/bin/env python3
"""Unit and integration tests for render_blueprint.py."""

from __future__ import annotations

import copy
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = SCRIPTS_DIR.parent.parent.parent
sys.path.insert(0, str(SCRIPTS_DIR))

import render_blueprint as rb  # noqa: E402


def make_sample_blueprint(lang: str = "en", stage_id: int | str = 1) -> dict:
    return {
        "lang": lang,
        "title": "Service Blueprint — SaaS Onboarding",
        "subtitle": "Self-serve B2B workspace setup flow.",
        "businessModel": "PLG SaaS",
        "location": "Global (Remote)",
        "offPeakLabel": "Standard",
        "peakLabel": "Launch Day",
        "peakDescription": "Month-end spikes",
        "timeUnit": "min",
        "stayPhaseNote": "",
        "kpis": [
            {
                "label": "Blueprint Structure",
                "valueOffPeak": "1 Stage • 9 Lanes",
                "valuePeak": "1 Stage • 9 Lanes",
                "accent": "default",
            }
        ],
        "actors": [
            {"name": "Onboarding Specialist", "label": "Onboarding Specialist", "color": "c1"},
            {"name": "Billing System", "label": "Billing System", "color": "c6"},
        ],
        "stages": [
            {
                "id": stage_id,
                "code": "S1",
                "name": "1. Workspace Setup",
                "en": "Activation",
                "goal": "Create a working team space under 5 minutes.",
                "timeOffPeak": "2 – 4 min",
                "timePeak": "5 – 8 min",
                "maxOff": 4,
                "maxPeak": 8,
                "isStayPhase": False,
                "isBottleneck": True,
                "physicalEvidence": [],
                "digitalEvidence": ["Signup form", "Welcome email"],
                "customerFlows": [
                    {
                        "label": "Scenario A: Direct Signup",
                        "connectorBefore": None,
                        "color": "c1",
                        "steps": [{"num": 1, "text": "Verify email and invite teammates."}],
                    }
                ],
                "frontstageSteps": [
                    {
                        "step": "Step 1",
                        "actor": "Onboarding Specialist",
                        "text": "Send interactive setup checklist.",
                    }
                ],
                "backstageSteps": [
                    {
                        "step": "Step 1",
                        "actor": "Onboarding Specialist",
                        "text": "Review workspace health alerts.",
                    }
                ],
                "support": [
                    {"actor": "Billing System", "text": "Provision trial tenant & webhook."}
                ],
                "failPoint": "Verification email lands in spam.",
                "mitigation": "Configure DMARC/SPF and offer magic-link fallback.",
                "inventoryMapping": [
                    {
                        "actor": "Billing System",
                        "action": "Provision trial workspace",
                        "items": ["Transactional email relay", "Tenant DB template"],
                        "catalogIds": ["inv-1", "inv-2"],
                    }
                ],
            }
        ],
        "inventoryCatalog": [
            {
                "id": "inv-1",
                "item": "Transactional email relay",
                "cat": "Infrastructure",
                "actor": "Billing System",
                "action": "Send instant verification code",
                "stage": "S1",
                "cycle": "99.9% SLA",
            },
            {
                "id": "inv-2",
                "item": "Tenant DB template",
                "cat": "Infrastructure",
                "actor": "Billing System",
                "action": "Provision isolated trial schema",
                "stage": "S1",
                "cycle": "Versioned per release",
            },
        ],
        "failPoints": [
            {
                "stage": "S1",
                "title": "OTP Delay",
                "impact": "Drop-off before workspace creation.",
                "fix": "Add backup SMTP provider.",
            }
        ],
    }


class RenderBlueprintTests(unittest.TestCase):
    def setUp(self) -> None:
        self.template_path = SCRIPTS_DIR.parent / "resources" / "blueprint-template.html"
        self.template_html = self.template_path.read_text(encoding="utf-8")

    def test_single_locale_en_render_and_verify(self) -> None:
        data = make_sample_blueprint(lang="en")
        with tempfile.TemporaryDirectory() as tmp:
            in_json = Path(tmp) / "en.json"
            out_html = Path(tmp) / "en.html"
            in_json.write_text(json.dumps(data), encoding="utf-8")

            rc = rb.main([str(in_json), str(out_html)])
            self.assertEqual(rc, 0)
            html_out = out_html.read_text(encoding="utf-8")
            self.assertIn('"defaultLang": "en"', html_out)
            self.assertNotIn('onclick="selectStage(', html_out)
            self.assertNotIn("Lọc Actor:", html_out.split("<script>")[0])
            self.assertEqual(rb.main([str(in_json), str(out_html), "--verify"]), 0)

            # Mutating output must fail --verify
            out_html.write_text(html_out + "\n<!-- drift -->", encoding="utf-8")
            self.assertEqual(rb.main([str(in_json), str(out_html), "--verify"]), 1)

    def test_single_locale_vi_render(self) -> None:
        data = make_sample_blueprint(lang="vi")
        with tempfile.TemporaryDirectory() as tmp:
            in_json = Path(tmp) / "vi.json"
            out_html = Path(tmp) / "vi.html"
            in_json.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            self.assertEqual(rb.main([str(in_json), str(out_html)]), 0)
            html_out = out_html.read_text(encoding="utf-8")
            self.assertIn('"defaultLang": "vi"', html_out)

    def test_multi_locale_render(self) -> None:
        payload = {
            "defaultLang": "vi",
            "locales": {
                "vi": make_sample_blueprint(lang="vi"),
                "en": make_sample_blueprint(lang="en"),
            },
        }
        with tempfile.TemporaryDirectory() as tmp:
            in_json = Path(tmp) / "both.json"
            out_html = Path(tmp) / "both.html"
            in_json.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
            self.assertEqual(rb.main([str(in_json), str(out_html)]), 0)
            html_out = out_html.read_text(encoding="utf-8")
            self.assertIn('"vi":', html_out)
            self.assertIn('"en":', html_out)

    def test_string_stage_id_and_script_injection_safety(self) -> None:
        data = make_sample_blueprint(lang="en", stage_id="stage-checkout")
        data["title"] = 'Test </script><script>alert("xss")</script> "quotes" \u2028\u2029'
        with tempfile.TemporaryDirectory() as tmp:
            in_json = Path(tmp) / "xss.json"
            out_html = Path(tmp) / "xss.html"
            in_json.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            self.assertEqual(rb.main([str(in_json), str(out_html)]), 0)
            html_out = out_html.read_text(encoding="utf-8")
            self.assertNotIn("</script><script>alert", html_out)
            self.assertIn("<\\/script>", html_out)
            self.assertNotIn('onclick="selectStage(', html_out)
            self.assertIsNone(rb.check_inline_js(html_out))

    def test_validation_rejects_bad_inputs(self) -> None:
        # 1. Missing required key
        bad_missing = make_sample_blueprint()
        del bad_missing["actors"]
        self.assertTrue(any("actors" in e for e in rb.validate_data(bad_missing)))

        # 2. Duplicate stage id
        bad_dup = make_sample_blueprint()
        st2 = copy.deepcopy(bad_dup["stages"][0])
        st2["code"] = "S2"
        bad_dup["stages"].append(st2)
        self.assertTrue(any("Duplicate stage id" in e for e in rb.validate_data(bad_dup)))

        # 3. Invalid color enum
        bad_color = make_sample_blueprint()
        bad_color["actors"][0]["color"] = "neon-pink"
        self.assertTrue(any("invalid color" in e for e in rb.validate_data(bad_color)))

        # 4. Unreferenced actor
        bad_actor = make_sample_blueprint()
        bad_actor["stages"][0]["frontstageSteps"][0]["actor"] = "Ghost Role"
        self.assertTrue(any("unknown actor" in e for e in rb.validate_data(bad_actor)))

        # 5. Unknown catalogId
        bad_cid = make_sample_blueprint()
        bad_cid["stages"][0]["inventoryMapping"][0]["catalogIds"] = ["inv-999"]
        self.assertTrue(any("unknown catalogId" in e for e in rb.validate_data(bad_cid)))

        # 6. Cross-locale inventory parity mismatch
        bad_parity = {
            "defaultLang": "vi",
            "locales": {
                "vi": make_sample_blueprint(lang="vi"),
                "en": make_sample_blueprint(lang="en"),
            },
        }
        bad_parity["locales"]["en"]["inventoryCatalog"] = [bad_parity["locales"]["en"]["inventoryCatalog"][0]]
        bad_parity["locales"]["en"]["stages"][0]["inventoryMapping"][0]["items"] = ["Transactional email relay"]
        bad_parity["locales"]["en"]["stages"][0]["inventoryMapping"][0]["catalogIds"] = ["inv-1"]
        self.assertTrue(any("Cross-locale 'inventoryCatalog'" in e for e in rb.validate_data(bad_parity)))

    def test_inventory_allocation_gates_ig01_to_ig04(self) -> None:
        # IG-01: Reject bundled multi-item strings (comma, &, +, và/and/kèm, hidden list in parens)
        for bad_label in (
            "Chổi quét sân/vỉa hè, đồ hốt rác & túi rác ngoài trời",
            "Nước xịt kính & cây gạt kính",
            "Máy in bill + cuộn giấy K80",
            "Bình tưới và kéo tỉa cây",
            "Thẻ rung kèm đế sạc",
            "Bộ vệ sinh (chổi, khăn, thang)",
            "Broom and dustpan",
        ):
            bad_doc = make_sample_blueprint()
            bad_doc["inventoryCatalog"][0]["item"] = bad_label
            errs = rb.validate_data(bad_doc)
            self.assertTrue(any("IG-01" in e for e in errs), f"Expected IG-01 failure for '{bad_label}', got {errs}")

        # IG-01: Allow single-role alternatives with '/' and abbreviations like F&B / Wi-Fi
        ok_doc = make_sample_blueprint()
        ok_doc["inventoryCatalog"][0]["item"] = "Chổi quét sân/vỉa hè"
        ok_doc["inventoryCatalog"][1]["item"] = "Laptop / iPad công việc (Wi-Fi F&B)"
        ok_doc["stages"][0]["inventoryMapping"][0]["items"] = [
            "Chổi quét sân/vỉa hè",
            "Laptop / iPad công việc (Wi-Fi F&B)",
        ]
        self.assertEqual(rb.validate_data(ok_doc), [])

        # IG-02: Reject inventoryMapping actor that does not act in the stage
        bad_actor_stage = make_sample_blueprint()
        bad_actor_stage["actors"].append({"name": "Auditor", "label": "Auditor", "color": "c4"})
        bad_actor_stage["stages"][0]["inventoryMapping"][0]["actor"] = "Auditor"
        errs = rb.validate_data(bad_actor_stage)
        self.assertTrue(any("IG-02" in e for e in errs), f"Expected IG-02 failure, got {errs}")

        # IG-03: Reject 1-to-1 items vs catalogIds mismatch & orphan catalog items
        bad_ratio = make_sample_blueprint()
        bad_ratio["stages"][0]["inventoryMapping"][0]["catalogIds"] = ["inv-1"]
        errs = rb.validate_data(bad_ratio)
        self.assertTrue(any("IG-03" in e and "1-to-1 mismatch" in e for e in errs))
        self.assertTrue(any("IG-03" in e and "orphan" in e for e in errs))

        # IG-04: Reject cross-locale stage inventoryMapping items/catalogIds drift
        bad_locale_map = {
            "defaultLang": "vi",
            "locales": {
                "vi": make_sample_blueprint(lang="vi"),
                "en": make_sample_blueprint(lang="en"),
            },
        }
        bad_locale_map["locales"]["en"]["stages"][0]["inventoryMapping"][0]["catalogIds"] = ["inv-2", "inv-1"]
        errs = rb.validate_data(bad_locale_map)
        self.assertTrue(any("IG-04" in e for e in errs), f"Expected IG-04 failure, got {errs}")

        # IG-05: Reject internal inventory IDs rendered in UI chrome or leaked into display names
        bad_name = make_sample_blueprint()
        bad_name["inventoryCatalog"][0]["item"] = "inv-01 Transactional email relay"
        self.assertTrue(any("IG-05" in e for e in rb.validate_data(bad_name)))

        bad_ui_html = "<div>${m.catalogIds.join(', ')}</div>"
        self.assertIsNotNone(rb.check_no_inventory_ids_in_ui(bad_ui_html))
        bad_ui_raw = "<span>inv-01</span>"
        self.assertIsNotNone(rb.check_no_inventory_ids_in_ui(bad_ui_raw))
        self.assertIsNone(rb.check_no_inventory_ids_in_ui(self.template_html))

    def test_committed_cafe_example_in_sync_with_json(self) -> None:
        json_path = REPO_ROOT / "examples" / "cafe-vn-en.json"
        html_path = REPO_ROOT / "examples" / "service-blueprint-cafe-vn-en.html"
        self.assertTrue(json_path.is_file())
        self.assertTrue(html_path.is_file())
        self.assertEqual(rb.main([str(json_path), str(html_path), "--verify"]), 0)

    def test_committed_saas_example_in_sync_with_json(self) -> None:
        json_path = REPO_ROOT / "examples" / "saas-onboarding-en.json"
        html_path = REPO_ROOT / "examples" / "service-blueprint-saas-onboarding-en.html"
        self.assertTrue(json_path.is_file())
        self.assertTrue(html_path.is_file())
        self.assertEqual(rb.main([str(json_path), str(html_path), "--verify"]), 0)

    def test_v12_cx_handbook_fields_and_validation(self) -> None:
        doc = make_sample_blueprint(lang="en")
        doc["experiencePromise"] = {
            "headline": "Reach value under 5 min.",
            "pillars": ["Effortless Hygiene", "1 Signature Peak"],
        }
        doc["targetPersonas"] = [
            {"name": "Team Lead", "jtbd": "Launch team workspace", "edgeOutcome": "Enterprise SSO redirect"}
        ]
        doc["cxScorecard"] = [
            {"metric": "Completion Rate", "category": "GOV.UK Core KPI", "baseline": "60%", "target": ">= 85%"}
        ]
        doc["validationPlan"] = [
            {
                "stage": "S1",
                "dropOffSignal": "Bounce > 12%",
                "researchQuestion": "Why do teams drop before email verify?",
            }
        ]
        doc["stages"][0]["cxRole"] = "signature-peak"
        doc["stages"][0]["emotion"] = 5
        doc["stages"][0]["waitDesign"] = {"preProcessAck": "<= 0.1s", "completionFeedback": "ETA shown >10s"}
        doc["stages"][0]["recoveryPlaybook"] = {
            "trigger": "OTP delayed",
            "owner": "Onboarding Specialist",
            "sla": "<= 60s",
            "action": "Send backup magic link",
            "compensation": "+7 trial days",
        }
        self.assertEqual(rb.validate_data(doc), [])

        with tempfile.TemporaryDirectory() as tmp:
            in_json = Path(tmp) / "v12.json"
            out_html = Path(tmp) / "v12.html"
            in_json.write_text(json.dumps(doc), encoding="utf-8")
            self.assertEqual(rb.main([str(in_json), str(out_html), ]), 0)
            html_out = out_html.read_text(encoding="utf-8")
            self.assertIn("experiencePromise", html_out)
            self.assertIn("tab-scorecard", html_out)
            self.assertEqual(rb.main([str(in_json), str(out_html), "--verify"]), 0)

        # Reject invalid cxRole, emotion bool/range, and unknown recovery owner
        bad_role = copy.deepcopy(doc)
        bad_role["stages"][0]["cxRole"] = "delight-overload"
        self.assertTrue(any("invalid cxRole" in e for e in rb.validate_data(bad_role)))

        bad_emo = copy.deepcopy(doc)
        bad_emo["stages"][0]["emotion"] = True
        self.assertTrue(any("emotion" in e for e in rb.validate_data(bad_emo)))

        bad_rec = copy.deepcopy(doc)
        bad_rec["stages"][0]["recoveryPlaybook"]["owner"] = "Unknown Owner"
        self.assertTrue(any("unknown actor" in e for e in rb.validate_data(bad_rec)))

        bad_v12_parity = {
            "defaultLang": "vi",
            "locales": {"vi": copy.deepcopy(doc), "en": make_sample_blueprint(lang="en")},
        }
        errs = rb.validate_data(bad_v12_parity)
        self.assertTrue(any("cxScorecard" in e for e in errs))
        self.assertTrue(any("experiencePromise" in e for e in errs))

    def test_design_system_hard_gates_ds01_to_ds10(self) -> None:
        # Clean compiled template must pass all DS-01..DS-10 gates
        self.assertEqual(rb.check_design_system_gates(self.template_html), [])

        # DS-01: Reject purple hex / box-shadow
        bad_shadow = self.template_html.replace("</style>", ".bad{box-shadow:0 1px 2px #000}</style>", 1)
        errs_shadow = rb.check_design_system_gates(bad_shadow)
        self.assertTrue(any("DS-01" in e for e in errs_shadow), errs_shadow)
        self.assertTrue(any("DS-02" in e for e in errs_shadow), errs_shadow)

        # DS-03: Reject off-grid font sizes (13px / 14px not divisible by 4) and off-grid line-heights (22px / 1.375)
        bad_fs = self.template_html.replace("</style>", ".bad{font-size:13px}</style>", 1)
        errs_fs = rb.check_design_system_gates(bad_fs)
        self.assertTrue(any("DS-03" in e for e in errs_fs), errs_fs)

        bad_lh = self.template_html.replace("</style>", ".bad{line-height:22px}</style>", 1)
        errs_lh = rb.check_design_system_gates(bad_lh)
        self.assertTrue(any("DS-03" in e and "line-height" in e for e in errs_lh), errs_lh)

        # DS-04: Reject non-standard border-radius (6px)
        bad_rad = self.template_html.replace("</style>", ".bad{border-radius:6px}</style>", 1)
        errs_rad = rb.check_design_system_gates(bad_rad)
        self.assertTrue(any("DS-04" in e for e in errs_rad), errs_rad)

        # DS-09: Reject missing position:relative on .bp-matrix-card
        bad_pos = re.sub(
            r"(\.bp-matrix-card\s*\{[^}]*)position\s*:\s*relative\s*;?",
            r"\1",
            self.template_html,
            count=1,
            flags=re.DOTALL,
        )
        errs_pos = rb.check_design_system_gates(bad_pos)
        self.assertTrue(any("DS-09" in e for e in errs_pos), errs_pos)

        # DS-10: Reject Tier-1 primitive leak outside :root
        bad_prim = self.template_html.replace("</style>", ".bad{color:var(--primitive-blue-600)}</style>", 1)
        errs_prim = rb.check_design_system_gates(bad_prim)
        self.assertTrue(any("DS-10" in e for e in errs_prim), errs_prim)

        # DS-06: Reject unbalanced CSS parentheses
        bad_paren = self.template_html.replace("</style>", ".bad{color:var(--primary}</style>", 1)
        errs_paren = rb.check_design_system_gates(bad_paren)
        self.assertTrue(any("DS-06" in e for e in errs_paren), errs_paren)


if __name__ == "__main__":
    unittest.main()

#!/usr/bin/env python3
"""Unit and integration tests for render_blueprint.py."""

from __future__ import annotations

import copy
import json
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
                        "catalogIds": ["inv-1"],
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
            }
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
        bad_parity["locales"]["en"]["inventoryCatalog"] = []
        self.assertTrue(any("Cross-locale 'inventoryCatalog'" in e for e in rb.validate_data(bad_parity)))

    def test_committed_cafe_example_in_sync_with_json(self) -> None:
        json_path = REPO_ROOT / "examples" / "cafe-vn-en.json"
        html_path = REPO_ROOT / "examples" / "service-blueprint-cafe-vn-en.html"
        self.assertTrue(json_path.is_file())
        self.assertTrue(html_path.is_file())
        self.assertEqual(rb.main([str(json_path), str(html_path), "--verify"]), 0)


if __name__ == "__main__":
    unittest.main()

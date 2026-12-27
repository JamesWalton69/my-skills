import json
from pathlib import Path
import tempfile
import unittest
import sys
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from score_niches import WEIGHTS, score_niche
from validate_paths import validate_destination
from validate_state import validate

class Helpers(unittest.TestCase):
    def test_score(self):
        scores = dict.fromkeys(WEIGHTS, 80)
        self.assertEqual(score_niche(scores)["score"], 80)
        scores["demand"] = None
        result = score_niche(scores)
        self.assertEqual(result["coverage_percent"], 80)
        self.assertIsNone(result["score"])
        self.assertFalse(result["recommendation_eligible"])
        scores["demand"] = 101
        with self.assertRaises(ValueError):
            score_niche(scores)
    def test_path(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp).resolve()
            brand = root / "Brand"
            self.assertEqual(validate_destination(root, brand, "README.md"), brand / "README.md")
            for path in ("../Other/README.md", str(root / "README.md")):
                with self.assertRaises(ValueError):
                    validate_destination(root, brand, path)
            with self.assertRaises(ValueError):
                validate_destination(root, root, "README.md")
    def test_optional_services(self):
        state = json.loads((ROOT / "templates" / "setup-state.json").read_text())
        self.assertTrue(validate(state))
        service = state["optional_services"]["object_storage"]
        service["status"] = "completed"
        with self.assertRaises(ValueError):
            validate(state)
        service["requested"] = True
        self.assertTrue(validate(state))
        service["secret_access_key"] = "placeholder"
        with self.assertRaises(ValueError):
            validate(state)
        del state["optional_services"]
        self.assertTrue(validate(state))  # v2 compatibility
    def test_browser_context(self):
        state = json.loads((ROOT / "templates" / "setup-state.json").read_text())
        self.assertTrue(validate(state))
        browser = state["browser_context"]
        browser["kind"] = "host_integrated"
        browser["cache_reset_status"] = "completed"
        self.assertTrue(validate(state))
        browser["privacy_protection_status"] = "invisible"
        with self.assertRaises(ValueError):
            validate(state)
        del state["browser_context"]
        self.assertTrue(validate(state))  # earlier state compatibility

    def test_state(self):
        state = json.loads((ROOT / "templates" / "setup-state.json").read_text())
        self.assertTrue(validate(state))
        state["accounts"]["instagram"]["password"] = "placeholder"
        with self.assertRaises(ValueError):
            validate(state)

if __name__ == "__main__":
    unittest.main()

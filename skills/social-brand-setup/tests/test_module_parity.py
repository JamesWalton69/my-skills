"""Check bundled and standalone instructions match when sibling skills are installed."""
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]

class ModuleParity(unittest.TestCase):
    def test_children(self):
        for name, ref in (("hark-pro-setup", "hark-pro.md"),
                          ("object-storage-setup", "object-storage.md")):
            with self.subTest(skill=name):
                sibling = ROOT.parent / name / "SKILL.md"
                bundled = (ROOT / "references" / "platforms" / ref).read_text(encoding="utf-8")
                self.assertIn("## Invocation modes (mandatory)", bundled)
                if not sibling.exists():
                    continue  # parent-only install is supported
                parts = sibling.read_text(encoding="utf-8").split("---\n", 2)
                self.assertEqual(len(parts), 3)
                self.assertEqual(parts[2].strip(), bundled.strip())

if __name__ == "__main__":
    unittest.main()

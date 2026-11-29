import os
import re
import unittest

import _util  # noqa: F401
from ghostlap_blender import assets


class TestManifest(unittest.TestCase):
    def test_every_category_covered(self):
        have = {a.category for a in assets.MANIFEST}
        missing = [c for c in assets.REQUIRED_CATEGORIES if c not in have]
        self.assertEqual(missing, [], "manifest is missing categories")

    def test_entries_well_formed(self):
        files = set()
        for a in assets.MANIFEST:
            self.assertIn(a.licence, assets.ALLOWED_LICENCES, a.file)
            self.assertTrue(a.url.startswith("https://"), a.file)
            self.assertTrue(a.source_page.startswith("https://"), a.file)
            self.assertRegex(a.sha256, r"^[0-9a-f]{64}$", a.file)
            self.assertGreater(a.size, 0, a.file)
            self.assertTrue(a.title.strip() and a.author.strip(), a.file)
            self.assertNotIn("..", a.file)
            self.assertLessEqual(a.file.count("/"), 1, a.file)
            self.assertNotIn(a.file, files, "duplicate file name")
            files.add(a.file)

    def test_hdri_and_textures_are_high_resolution(self):
        for a in assets.MANIFEST:
            if a.category == "hdri":
                self.assertRegex(a.file, r"(8k|16k)", "hero HDRIs must be 8k or 16k")
            if a.category in ("asphalt", "asphalt_worn", "concrete_barrier"):
                self.assertRegex(a.file, r"(4k|8k)", f"{a.file}: hero surfaces need >= 4k textures")

    @unittest.skipUnless(os.environ.get("GHOSTLAP_CHECK_DOWNLOADS") == "1", "set GHOSTLAP_CHECK_DOWNLOADS=1 after fetch_assets.py")
    def test_downloaded_files_match(self):
        import hashlib

        for a in assets.MANIFEST:
            p = assets.paths.ASSETS_DIR / a.file
            self.assertTrue(p.exists(), a.file)
            self.assertEqual(p.stat().st_size, a.size, a.file)
            self.assertEqual(hashlib.sha256(p.read_bytes()).hexdigest(), a.sha256, a.file)
        credits = (assets.paths.ASSETS_DIR / "CREDITS.md").read_text(encoding="utf-8")
        for a in assets.MANIFEST:
            self.assertIn(a.source_page, credits)
            self.assertTrue(re.search(re.escape(a.author), credits), a.author)


if __name__ == "__main__":
    unittest.main()

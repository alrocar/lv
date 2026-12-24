from pathlib import Path
import struct
import unittest

ROOT = Path(__file__).resolve().parents[1]
PORTRAIT = ROOT / "wp-content/uploads/2014/08/laura-circle.png"


def png_ihdr(path):
    data = path.read_bytes()
    if data[:8] != b"\x89PNG\r\n\x1a\n" or data[12:16] != b"IHDR":
        raise AssertionError(f"{path.name} is not a PNG with an IHDR chunk")
    width, height, bit_depth, color_type = struct.unpack(">IIBB", data[16:26])
    return width, height, bit_depth, color_type


class PortraitTests(unittest.TestCase):
    def test_laura_portrait_is_a_full_rectangular_photo(self):
        width, height, bit_depth, color_type = png_ihdr(PORTRAIT)
        self.assertEqual((width, height), (461, 535))
        self.assertEqual(bit_depth, 8)
        # Color type 2 is RGB. An alpha cutout (type 6) clips the top of the head.
        self.assertEqual(color_type, 2)

    def test_homepage_and_about_keep_the_portrait_dimensions(self):
        for name in ("index.html", "logopeda-laura-vidal-pastor/index.html"):
            source = (ROOT / name).read_text(encoding="utf-8")
            self.assertIn('src="/wp-content/uploads/2014/08/laura-circle.png"', source, name)
            self.assertIn('width="461"', source, name)
            self.assertIn('height="535"', source, name)


if __name__ == "__main__":
    unittest.main()

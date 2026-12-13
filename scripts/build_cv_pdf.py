"""
Builds the public CV (assets/Noah_Jamal_Nabila_CV.pdf) from scripts/cv/cv.html.

The HTML is the single source: edit it, then run

    python3 scripts/build_cv_pdf.py

Needs Google Chrome or Chromium on PATH (print-to-PDF, headless) and network
access for the Google Fonts the page links. The public CV deliberately has no
phone number, referee details, or client-sensitive figures.
"""
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "scripts" / "cv" / "cv.html"
OUT = ROOT / "assets" / "Noah_Jamal_Nabila_CV.pdf"


def main():
    chrome = next((c for c in ("google-chrome", "chromium", "chromium-browser") if shutil.which(c)), None)
    if not chrome:
        sys.exit("Chrome or Chromium not found on PATH.")
    subprocess.run(
        [chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--no-pdf-header-footer",
         "--virtual-time-budget=15000", f"--print-to-pdf={OUT}", SRC.as_uri()],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()

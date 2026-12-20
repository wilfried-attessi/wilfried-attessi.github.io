"""Run python _src/build.py after changing page.html. No external packages needed."""
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
source = (root / "_src" / "page.html").read_text(encoding="utf-8")
for index, name in enumerate(("index.html", "fr.html")):
    rendered = re.sub(r"\[\[(.*?)\|(.*?)\]\]", lambda m: m.group(1 + index), source)
    assert "[[" not in rendered and "]]" not in rendered
    (root / name).write_text(rendered.rstrip() + "\n", encoding="utf-8")

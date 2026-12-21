"""Run python _src/build.py after changing page.html. No external packages needed."""
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
source = (root / "_src" / "page.html").read_text(encoding="utf-8")
for index, name in enumerate(("index.html", "fr.html")):
    rendered = re.sub(r"\[\[(.*?)\|(.*?)\]\]", lambda m: m.group(1 + index), source)
    assert "[[" not in rendered and "]]" not in rendered
    (root / name).write_text(rendered.rstrip() + "\n", encoding="utf-8")

# Link previews often drop fragments. Give each demo a standalone, canonical URL.
english = (root / "index.html").read_text(encoding="utf-8")
projects = {
    "azure": ("azure-pipeline", "Azure data pipeline", "Test how a Python pipeline handles duplicate orders, conflicting records and format errors."),
    "fraud": ("fraud-detection", "Fraud detection", "Choose a payment review budget and compare contextual scoring with ranking by amount."),
    "business": ("sql-analytics", "SQL business analytics", "Explore how gross profit and margin change across retail categories and quarters."),
}
for key, (slug, title, description) in projects.items():
    url = f"https://wilfried-attessi.github.io/{slug}.html"
    head = english.split('<script defer src="sales.js">')[0]
    head = re.sub(r"<title>.*?</title>", f"<title>{title} | Wilfried Attessi</title>", head)
    head = re.sub(r'<link rel="alternate" .*?\n', '', head)
    head = re.sub(r'<link rel="canonical" .*?>', f'<link rel="canonical" href="{url}">', head)
    for attr, value in [('name="description"', description), ('property="og:url"', url),
                        ('property="og:title"', title + " | Wilfried Attessi"),
                        ('property="og:description"', description)]:
        head = re.sub(f'<meta {attr} .*?>', f'<meta {attr} content="{value}">', head)
    article = re.search(rf'<article class="lab-case" data-project="{key}">.*?</article>',
                        english, flags=re.S).group(0)
    github = re.search(r'<a class="go" href="([^"]+)"', article).group(1)
    standalone = head + f'''<link rel="stylesheet" href="lab.css">
<script defer src="lab-data.js"></script>
<script defer src="lab.js"></script>
</head>
<body>
<nav aria-label="Portfolio"><div class="wrap bar">
  <a class="logo" href="./" aria-label="Wilfried Attessi">W<span>.</span>Attessi</a>
  <div class="actions">
    <a class="lang" hreflang="fr" lang="fr" href="fr.html#{key}" aria-label="Voir en français">FR</a>
    <a class="navcv" href="{github}">GitHub ↗</a>
  </div>
</div></nav>
<main>
  <section id="lab" aria-labelledby="lab-title"><div class="wrap">
    <p class="eyebrow">Wilfried Attessi <i>/</i> Interactive demo <i>/</i> Synthetic data</p>
    <h1 id="lab-title">{title}<em>.</em></h1>
    {article}
    <p class="summary"><a class="go" href="./#{key}">← Explore all three projects</a></p>
  </div></section>
</main>
</body>
</html>
'''
    (root / (slug + ".html")).write_text(standalone, encoding="utf-8")

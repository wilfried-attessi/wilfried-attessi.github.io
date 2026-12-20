# wilfried-attessi.github.io
Bilingual portfolio for data analytics and data engineering projects.

[Interactive lab](https://wilfried-attessi.github.io/#lab) · [Labo interactif](https://wilfried-attessi.github.io/fr.html#lab)

## Rebuild and verify

Edit `_src/page.html` and run `python _src/build.py` to generate both languages.
The lab uses only aggregate results from the three synthetic [analytics projects](https://github.com/wilfried-attessi/analytics-case-studies).

With a trusted checkout of those projects in a sibling directory, run the following from the website root.

```sh
python _src/sync_lab.py ../analytics-case-studies --check
node --test _src/test-lab.cjs _src/test-retail.cjs
```

Omit `--check` to regenerate `lab-data.js` after changes to the projects.

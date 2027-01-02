"""Generate the static English portfolio using only the Python standard library."""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "en"
COPY = json.loads((ROOT / "scripts/en.json").read_text(encoding="utf-8"))


def translate(value):
    key = " ".join(html.unescape(value).split())
    if not any(c.isalpha() for c in key):
        return value
    if key not in COPY:
        raise ValueError(f"Falta la traducción en scripts/en.json: {key}")
    return value.replace(value.strip(), html.escape(COPY[key], quote=True))


def english_page(source, original, target):
    page = source.replace('<html lang="es">', '<html lang="en">')
    page = page.replace('content="es_BO"', 'content="en_US"')
    # Translate complete text nodes and labels, including those inside templates.
    page = re.sub(r'(?<=>)[^<]+(?=<)', lambda m: translate(m[0]), page)
    page = re.sub(
        r'((?:aria-label|aria-roledescription|alt|title|data-light|data-dark|data-open|data-close|'
        r'data-shades|data-pause|data-start|data-front|data-back|data-singular|data-plural|'
        r'(?:name="description"|property="og:(?:title|description)")\s+content)=")([^"]*)"',
        lambda m: m[1] + translate(m[2]) + '"', page,
    )
    # Assets are shared with the Spanish pages, even under a hosting subdirectory.
    page = re.sub(r'([" ])assets/', r'\1../assets/', page)
    page = re.sub(r'((?:src|href)=")(?=[\w-]+\.(?:css|js|ico)\b)', r'\1../', page)
    page = re.sub(r'hreflang="es" href="[^"]+"', f'hreflang="es" href="../{original}"', page)
    page = re.sub(r'hreflang="en" href="[^"]+"', f'hreflang="en" href="{target}"', page)
    page = page.replace('href="proyectos.html', 'href="projects.html')
    page = page.replace('<span lang="es" aria-current="page">ES</span>',
                        f'<a lang="es" hreflang="es" href="../{original}" aria-label="Español">ES</a>')
    return re.sub(r'<a lang="en" [^>]*>EN</a>', '<span lang="en" aria-current="page">EN</span>', page)


def generate():
    OUT.mkdir(exist_ok=True)
    for original, target in [('index.html', 'index.html'), ('proyectos.html', 'projects.html')]:
        source = (ROOT / original).read_text(encoding="utf-8")
        page = english_page(source, original, target)
        (OUT / target).write_text(page, encoding="utf-8")

    manifest = json.loads((ROOT / 'site.webmanifest').read_text(encoding="utf-8"))
    manifest['description'] = translate(manifest['description'])
    manifest['lang'] = 'en'
    for icon in manifest['icons']:
        icon['src'] = '../' + icon['src']
    (OUT / 'site.webmanifest').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding="utf-8")


if __name__ == '__main__':
    generate()

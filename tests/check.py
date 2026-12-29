"""Offline checks for the portfolio. Run from any directory with python3 tests/check.py."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
import json
import re
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
html = (root / 'index.html').read_text()
js = (root / 'assets/js/site.js').read_text()
css = (root / 'assets/css/site.css').read_text()
canonical = 'https://seshuasai17.github.io/'
void = set('meta link br hr wbr input img source track area base col embed param'.split())


class Audit(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.elements, self.ids = [], [], set()

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        self.elements.append((tag, attrs))
        if tag not in void:
            self.stack.append(tag)
        if 'id' in attrs:
            key = attrs['id']
            assert key and key not in self.ids, key
            self.ids.add(key)

    def handle_endtag(self, tag):
        assert self.stack.pop() == tag, (self.getpos(), tag)


doc = Audit()
doc.feed(html)
assert not doc.stack, doc.stack
assets, fragments, external, pdfs = set(), set(), set(), set()
for tag, a in doc.elements:
    for key in ('for', 'aria-controls', 'aria-labelledby', 'aria-describedby', 'data-media'):
        for value in a.get(key, '').split():
            assert value in doc.ids, (key, value)
    if tag == 'img':
        assert all(attr in a for attr in ('alt', 'width', 'height')), a
        if a.get('src', '').startswith('assets/') and a.get('fetchpriority') != 'high':
            assert a.get('loading') == 'lazy', a
    if tag == 'video':
        assert a.get('preload') == 'none' and 'src' not in a and 'controls' in a
        assert a['data-src'].endswith('.mp4') and a['data-poster'] and a['data-webm'].endswith('.webm')
    if tag == 'dialog':
        assert a.get('aria-label') or a.get('aria-labelledby')
    if 'data-modal-open' in a:
        assert a['data-modal-open'] + ':{' in js
    if a.get('rel') == 'canonical':
        assert a['href'] == canonical
    for key in ('src', 'href', 'poster', 'data-src', 'data-webm', 'data-poster', 'action'):
        url = urlsplit(a.get(key, ''))
        if url.scheme:
            assert url.scheme in ('data','https','mailto')
            if url.scheme == 'https':
                external.add(url.netloc)
            continue
        if url.fragment:
            fragments.add(url.fragment)
        if url.path:
            assets.add(url.path)
            if url.path.endswith('.pdf') and 'download' in a:
                pdfs.add(url.path)
    for variant in a.get('srcset', '').split(','):
        if variant.strip():
            assets.add(variant.split()[0])
assets.update(re.findall(r'assets/[\w./-]+\.[a-zA-Z0-9]+', js))
assert not fragments - doc.ids, fragments - doc.ids
for path in assets:
    assert (root / path).is_file() and (root / path).stat().st_size, path
for key in re.findall(r"""getElementById\(['"]([^'"]+)['"]\)""",js):
    assert key in doc.ids, key
assert len(pdfs) == 2 and 'assets/professional-summary.pdf' not in assets
for path in pdfs | {'assets/professional-summary.pdf'}:
    data = (root / path).read_bytes()
    assert data.startswith(b'%PDF-') and b'%%EOF' in data[-1024:], path
for label in ['Professional CV','Europass Research CV']:
    assert 'Download '+label in html and 'Preview or print '+label in html
assert html.count('<h1 ') == 1 and html.count('rel="canonical"') == 1
assert 'data-goatcounter=' in html and 'resume-download' in js
person = json.loads(re.search(r'application/ld\+json">(.*?)</script>',html,re.S)[1])
assert person['@type'] == 'Person' and person['url'] == canonical
assert (root / person['image'].removeprefix(canonical)).is_file()
assert ET.parse(root/'sitemap.xml').findtext('.//{*}loc') == canonical
assert canonical+'sitemap.xml' in (root/'robots.txt').read_text()
assert css.count('{') == css.count('}')
print(f'PASS {len(assets)} assets, {len(fragments)} fragment targets, {len(doc.ids)} unique IDs')
print(f'PASS both CV links, legacy PDF, HTML nesting, ARIA references, Person and sitemap')
print(f'{len(external)} external hosts checked for URL syntax only')
citations = list((root/'assets/citations').glob('*.bib'))
assert len(citations) == 3
for file in citations:
    bib = file.read_text()
    assert '<pre>'+bib+'</pre>' in html, file
    assert 'author = {' in bib and 'Seshua Sai M' in bib and file.stem.split('-')[-1] in bib
print('PASS all three citation previews match the downloadable BibTeX')

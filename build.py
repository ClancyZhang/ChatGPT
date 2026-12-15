"""Create a standalone HTML distribution with an offline map and optional online photos."""
from pathlib import Path
import hashlib
import json
import re
import sys

root = Path(__file__).resolve().parent
html = (root / 'index.html').read_text(encoding='utf-8')
# Installation controls and the worker registration belong only to the hosted app.
html = re.sub(r'^[ \t]*<!-- online -->.*?<!-- /online -->\n', '', html, flags=re.S | re.M)
# Keep the project notice with the downloadable file, alongside vendor notices.
license_text = (root / 'LICENSE').read_text(encoding='utf-8').strip()
notice = (
    '<!-- Star Atlas | Original code and documentation\n'
    'Third-party code, data and images retain their own terms.\n\n'
    + license_text + '\n-->'
)
html = html.replace('<!doctype html>', '<!doctype html>\n' + notice, 1)
for sheet in ('style.css','finder.css','heritage.css'):
    html = html.replace(f'<link rel="stylesheet" href="{sheet}">',
                        '<style>\n' + (root / sheet).read_text(encoding='utf-8') + '\n</style>')
def compact_stars(source):
    # Fixed-width base 36 preserves the five catalog fields exactly. The
    # distribution stays small and requires no async decompressor or network.
    start = source.index('const stars = ')
    end = source.index(';', start)
    rows = json.loads(source[start + len('const stars = '):end])
    def pack(value, width):
        assert 0 <= value < 36 ** width
        return ''.join('0123456789abcdefghijklmnopqrstuvwxyz'[(value // 36**p) % 36]
                       for p in reversed(range(width)))
    def encode(row):
        vals = []
        for v, scale, offset, width in zip(row, (1,10000,10000,100,1000),
                                           (0,1800000,900000,200,500), (4,5,5,2,3)):
            n = round(v*scale) + offset if v is not None else 46655
            assert (v is None and width == 3) or (n-offset)/scale == v
            vals.append(pack(n,width))
        return ''.join(vals)
    payload = ''.join(map(encode, rows))
    return (source[:start] + "const stars = '" + payload + "'.match(/.{19}/g).map(s=>{"
            "const n=(i,j)=>parseInt(s.slice(i,j),36),c=n(16,19);"
            "return [n(0,4),(n(4,9)-1800000)/10000,(n(9,14)-900000)/10000,"
            "(n(14,16)-200)/100,c===46655?null:(c-500)/1000]})" + source[end:])

def inline(match):
    source = (root / match[1].split('?')[0]).read_text(encoding='utf-8')
    if match[1] == 'vendor/catalog.js':
        source = compact_stars(source)
    if match[1] in ('vendor/lunar.js','finder.js','app.js','guide.js','sky.js','i18n.js','residence.js','dwelling.js','fengshui.js','pointing.js','orientation.js','traditions.js'):
        # Trim leading indentation only where there are no multiline strings.
        assert '`' not in source and not re.search(r'\\$', source, re.M)
        source = re.sub(r'^ +', '', source, flags=re.M)
    assert '</script' not in source.lower()
    return '<script>\n' + source + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
Path(sys.argv[1] if len(sys.argv) > 1 else 'StarAtlas.html').write_text(html, encoding='utf-8')

# The site deploys prebuilt files from main. Refresh the worker only when
# building the repository download, not when testing a copy elsewhere.
if len(sys.argv)>1 and Path(sys.argv[1]).resolve() == root / 'dist/StarAtlas.html':
    sw = root / 'sw.js'
    template = re.sub(r"const REVISION = '[^']+';", "const REVISION = 'dev';", sw.read_text())
    files = re.findall(r"'([^']+)'", template.split('const FILES = [')[1].split('];')[0])
    digest = hashlib.sha256(template.encode())
    for name in files:
        digest.update(hashlib.sha256((root / name).read_bytes()).digest())
    revision = digest.hexdigest()[:16]
    sw.write_text(template.replace("const REVISION = 'dev';", f"const REVISION = '{revision}';"))

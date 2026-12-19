"""Create a standalone HTML distribution with an offline map and optional online photos."""
from pathlib import Path
import hashlib
from collections import Counter
import json
import re
import sys
import shutil

def assemble_pages():
    # Use the same public files as the offline cache plus the live feed and license.
    worker = (root / 'sw.js').read_text(encoding='utf-8')
    site = root / '_site'
    # Rebuild from a clean directory so local reruns cannot publish stale files.
    if site.is_symlink() or site.is_file():
        site.unlink()
    elif site.exists():
        shutil.rmtree(site)
    site.mkdir()
    assets = cache_files(worker) + ['sw.js', 'sky-feed.json', 'LICENSE']
    for name in assets:
        src = root / name
        if not src.resolve().is_relative_to(root) or src.is_symlink() or '..' in Path(name).parts or Path(name).is_absolute():
            raise ValueError(name)
        dst = site / name
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dst)
    print('Public files:', len(assets))

def cache_files(worker):
    return re.findall(r"'([^']+)'", worker.split('const FILES = [')[1].split('];')[0])


root = Path(__file__).resolve().parent
if sys.argv[1:] == ['--pages']:
    assemble_pages()
    sys.exit(0)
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

def pack_tables(match):
    # Reversible pair substitution for large lunar calendar string constants.
    raw = text = match[1]
    tokens = 'abcdefghijklmnopqrstuvwxyzGHIJKLMNOPQRSTUVWXYZ!#$%&()*+./?@[]^_{|}~-'
    keys = ''
    for char in tokens:
        assert char not in text
        pair, count = Counter(map(''.join, zip(text, text[1:]))).most_common(1)[0]
        if count < 5:
            break
        text = text.replace(pair, char)
        keys += char + pair
    check = text
    for i in range(len(keys)-3, -1, -3):
        check = check.replace(keys[i], keys[i+1:i+3])
    assert check == raw
    return ("((s,k)=>{for(let i=k.length-3;i>=0;i-=3)s=s.split(k[i]).join(k.slice(i+1,i+3));return s})('"
            + text + "','" + keys + "')")

def inline(match):
    source = (root / match[1].split('?')[0]).read_text(encoding='utf-8')
    if match[1] == 'vendor/lunar.js':
        source = re.sub(r"'([0-9A-F=:,;]{1300,})'", pack_tables, source)
    if match[1] == 'vendor/catalog.js':
        source = compact_stars(source)
    if match[1] in ('vendor/lunar.js','finder.js','app.js','guide.js','sky.js','i18n.js','residence.js','dwelling.js','fengshui.js','pointing.js','orientation.js','traditions.js'):
        # Trim leading indentation only where there are no multiline strings.
        assert '`' not in source and not re.search(r'\\$', source, re.M)
        source = re.sub(r'^ +', '', source, flags=re.M)
    assert '</script' not in source.lower()
    return '<script>\n' + source + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
destination = Path(sys.argv[1] if len(sys.argv) > 1 else 'StarAtlas.html')
if destination.resolve() == root / 'dist/StarAtlas.html':
    # Pack the already self-contained document. No network or remote code is
    # used to restore it. Native builds unpack at build time, before WebView.
    import base64, gzip
    raw = html.encode('utf-8')
    compressed = bytearray(gzip.compress(raw, compresslevel=9, mtime=0))
    # Python/zlib versions disagree on the gzip OS byte. Normalize it so the
    # same source produces the same download on local, CI and mobile builds.
    compressed[9] = 255
    packed = base64.b64encode(compressed).decode('ascii')
    assert gzip.decompress(base64.b64decode(packed)) == raw
    html = """<!doctype html>
<html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>星野 · Star Atlas</title>
<style>body{background:#080f1b;color:#ffe1ac;font:16px system-ui;text-align:center;margin:35vh auto}</style>
<body><p id="boot">星野 · Star Atlas</p>
<script type="application/octet-stream" id="payload">""" + packed + """</script>
<script>
(async function(){
  try {
    const binary = atob(document.getElementById('payload').textContent);
    const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const page = await new Response(stream).text();
    document.open();
    document.write(page);
    document.close();
  } catch {
    document.getElementById('boot').textContent =
      '请用新版浏览器重新打开下载文件。Please use a current browser and check your download.';
  }
})();
</script></body></html>
"""
destination.parent.mkdir(parents=True, exist_ok=True)
destination.write_text(html, encoding='utf-8')

# Refresh the worker only when
# building the repository download, not when testing a copy elsewhere.
if len(sys.argv)>1 and Path(sys.argv[1]).resolve() == root / 'dist/StarAtlas.html':
    sw = root / 'sw.js'
    template = re.sub(r"const REVISION = '[^']+';", "const REVISION = 'dev';", sw.read_text())
    files = cache_files(template)
    digest = hashlib.sha256(template.encode())
    for name in files:
        digest.update(hashlib.sha256((root / name).read_bytes()).digest())
    revision = digest.hexdigest()[:16]
    sw.write_text(template.replace("const REVISION = 'dev';", f"const REVISION = '{revision}';"))

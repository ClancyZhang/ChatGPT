"""Create a standalone HTML distribution with an offline map and optional online photos."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parent
html = (root / 'index.html').read_text(encoding='utf-8')
# Keep the project notice with the downloadable file, alongside vendor notices.
license_text = (root / 'LICENSE').read_text(encoding='utf-8').strip()
notice = (
    '<!-- Star Atlas | Original code and documentation\n'
    'Third-party code, data and images retain their own terms.\n\n'
    + license_text + '\n-->'
)
html = html.replace('<!doctype html>', '<!doctype html>\n' + notice, 1)
html = html.replace('<link rel="stylesheet" href="style.css">',
                    '<style>\n' + (root / 'style.css').read_text(encoding='utf-8') + '\n</style>')
def inline(match):
    source = (root / match[1]).read_text(encoding='utf-8')
    assert '</script' not in source.lower()
    return '<script>\n' + source + '\n</script>'
html = re.sub(r'<script src="([^"]+)"></script>', inline, html)
Path(sys.argv[1] if len(sys.argv) > 1 else 'StarAtlas.html').write_text(html, encoding='utf-8')

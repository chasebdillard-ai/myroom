import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
APP = ROOT / 'app'
OUT = ROOT / 'myroom-app.html'

html = (APP / 'index.html').read_text(encoding='utf-8')

# 0) Keep single-file offline build zero-network with embedded official SVG icon
icon_svg_b64 = base64.b64encode((APP / 'assets/myroom-icon-app.svg').read_bytes()).decode()
html = re.sub(r'<link rel="(?:manifest|apple-touch-icon|icon|shortcut icon)"[^>]*/>\s*', '', html)
html = html.replace(
    '<link rel="stylesheet" href="css/app.css"/>',
    f'<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{icon_svg_b64}"/>\n<link rel="stylesheet" href="css/app.css"/>'
)

# 1) inline CSS with fonts as data URIs
css = (APP / 'css/app.css').read_text(encoding='utf-8')
def font_sub(m):
    rel = m.group(1)
    path = (APP / 'css' / rel).resolve()
    data = base64.b64encode(path.read_bytes()).decode()
    ext = path.suffix.lower().lstrip('.')
    mime = {'ttf': 'font/ttf', 'otf': 'font/otf', 'woff': 'font/woff', 'woff2': 'font/woff2'}.get(ext, 'application/octet-stream')
    return f"url('data:{mime};base64,{data}')"

css = re.sub(r"url\('(\.\./fonts/[^']+)'\)", font_sub, css)
html = html.replace('<link rel="stylesheet" href="css/app.css"/>', '<style>\n' + css + '\n</style>')

# 2) inline JS in dependency order (as they appear in index.html)
def js_sub(m):
    src = m.group(1)
    code = (APP / src).read_text(encoding='utf-8')
    code = code.replace('</script>', '<\\/script>')
    return '<script>\n' + code + '\n</script>'

html = re.sub(r'<script src="(js/[^"]+)"></script>', js_sub, html)

OUT.write_text(html, encoding='utf-8')
size = OUT.stat().st_size
print(f'wrote {OUT} ({size:,} bytes, {size/1024/1024:.2f} MB)')

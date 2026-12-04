"""Build a self-contained, script-free design-preview copy of the homepage for hosting.

usage: python3 build_hosted_preview.py www.kenhub.com/preview.html dist/

- removes every <script> (Kenhub analytics, consent, config keys); the page is static CSS/HTML
- unwraps <noscript> so lazy-loaded images and the deferred stylesheet load without JS
- adds a fixed "design preview" banner and noindex, so it can't be mistaken for kenhub.com
- copies only the local files the page uses into dist/
"""
import os, re, shutil, sys

src, out = sys.argv[1], sys.argv[2]
base = os.path.dirname(src)
h = open(src, encoding='utf-8').read()

h = re.sub(r'<script\b.*?</script>', '', h, flags=re.S | re.I)
h = re.sub(r'<noscript\b[^>]*>(.*?)</noscript>', r'\1', h, flags=re.S | re.I)
h = h.replace('<html class="async-hide"', '<html')
h = re.sub(r'<link[^>]*rel="(?:preconnect|manifest|preload)"[^>]*>', '', h)
h = re.sub(r'<link[^>]*rel="(?:preload)"[^>]*>', '', h)

banner_css = """<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
.kh-preview-banner{position:relative;z-index:100000;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;justify-content:center;
 padding:8px 16px;background:#ffc026;color:#1d2830;font:600 13px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center}
.kh-preview-banner a{color:#1d2830;text-decoration:underline}
@media (max-width:600px){.kh-preview-banner{font-size:11px;padding:6px 12px}}
</style>"""
h = h.replace('</head>', banner_css + '\n</head>', 1)
banner = ('<div class="kh-preview-banner" role="note">Design preview: proposed homepage UI update, not the official Kenhub site. '
          '<a href="https://www.kenhub.com/">Go to kenhub.com</a></div>')
h = re.sub(r'(<body\b[^>]*>)', r'\1\n' + banner, h, count=1)

# Tiny replacement for the mobile menu toggle (Kenhub's own JS is removed)
h = h.replace('</body>', """<script>
{const b=document.querySelector('.toggle-button'),m=document.getElementById('menu');
 if(b&&m){const t=()=>{m.classList.toggle('hide');b.setAttribute('aria-expanded',!m.classList.contains('hide'))};
 b.addEventListener('click',t);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();t()}})}}
</script>
</body>""", 1)

# Collect local files referenced by the page and its stylesheets
refs = set(re.findall(r'(?:src|href)="((?:assets|thumbnails)/[^"#]+)', h))
refs |= set(re.findall(r'url\("?(assets/[^")]+)', h))
for css in [r for r in list(refs) if r.endswith('.css')]:
    c = open(os.path.join(base, css), encoding='utf-8').read()
    refs |= {'assets/' + u for u in re.findall(r'url\("?/assets/([^")]+)', c)}

os.makedirs(out, exist_ok=True)
copied, missing = 0, []
for r in sorted(refs):
    p = os.path.join(base, r)
    if os.path.isfile(p):
        os.makedirs(os.path.dirname(os.path.join(out, r)), exist_ok=True)
        shutil.copyfile(p, os.path.join(out, r)); copied += 1
    else:
        missing.append(r)
# application css refers to fonts/images as /assets/...: make them relative to the css file
for css in [r for r in refs if r.endswith('.css') and os.path.isfile(os.path.join(out, r))]:
    f = os.path.join(out, css)
    c = open(f, encoding='utf-8').read().replace('url("/assets/', 'url("').replace("url('/assets/", "url('").replace('url(/assets/', 'url(')
    open(f, 'w', encoding='utf-8').write(c)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(h)
print(f'index.html + {copied} files; not in archive (unused by homepage): {len(missing)}')

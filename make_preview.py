# Builds preview.html from index.html: assets -> local relative paths, page links -> live kenhub.com
import re, sys
src, dst = sys.argv[1], sys.argv[2]
h = open(src, encoding='utf-8').read()
# thumbor image URLs -> Windows-safe local copies in assets/thumbnails/
def thumb(m):
    base = m.group(1).rsplit('/', 1)[-1]
    return 'assets/thumbnails/' + re.sub(r'[^\w.-]', '_', base.rsplit('.', 1)[0]) + '.webp'
h = re.sub(r'https://www\.kenhub\.com/(thumbor/[^"]+)', thumb, h)
h = h.replace('https://www.kenhub.com/assets/', 'assets/')
h = h.replace('url("/assets/', 'url("assets/').replace("url('/assets/", "url('assets/")
h = re.sub(r'(<a\b[^>]*\bhref=")/(?!/)', r'\1https://www.kenhub.com/', h)
h = h.replace('<head>', '<head>\n<!-- LOCAL PREVIEW COPY: generated from index.html, assets served from this folder -->', 1)
open(dst, 'w', encoding='utf-8').write(h)
print('wrote', dst)

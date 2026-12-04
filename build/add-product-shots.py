# Makes web images from products/shots/*.png and adds each one to its Shop product page (re-runnable).
import glob, os, re
from PIL import Image, ImageChops

ROOT = r'D:\GM_Claude'
os.makedirs(os.path.join(ROOT, 'assets', 'img', 'shop', 'screens'), exist_ok=True)
SHEET = {'pakistan-payroll-tax-workbook': 'Summary', 'sales-target-tracker': 'Monthly Tracker', 'team-kpi-scorecard': 'Summary'}
done = 0
for src in sorted(glob.glob(os.path.join(ROOT, 'products', 'shots', '*.png'))):
    slug = os.path.splitext(os.path.basename(src))[0]
    page = os.path.join(ROOT, 'shop', slug, 'index.html')
    if not os.path.exists(page):
        continue
    im = Image.open(src).convert('RGB')
    box = ImageChops.difference(im, Image.new('RGB', im.size, (255, 255, 255))).getbbox()
    if box:  # trim the empty white edges and leave a small margin
        im = im.crop((max(0, box[0] - 16), max(0, box[1] - 16), min(im.width, box[2] + 16), min(im.height, box[3] + 16)))
    if im.width > 1100:
        im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
    out = os.path.join(ROOT, 'assets', 'img', 'shop', 'screens', slug + '.webp')
    im.save(out, 'WEBP', quality=86, method=6)
    sheet = SHEET.get(slug, 'Dashboard')
    name = re.search(r'<h1[^>]*>(.*?)</h1>', open(page, encoding='utf-8').read(), re.S)
    name = re.sub(r'<[^>]+>', '', name.group(1)).strip() if name else slug
    block = (
        '<!-- shot:start --><section class="section" style="padding-top:8px"><div class="container">'
        f'<h2 id="s-screenshot">A real screenshot: the {sheet} sheet</h2>'
        f'<figure style="margin:0;max-width:{im.width}px">'
        f'<a href="../../assets/img/shop/screens/{slug}.webp" target="_blank" rel="noopener" style="display:block">'
        f'<img src="../../assets/img/shop/screens/{slug}.webp" width="{im.width}" height="{im.height}" loading="lazy" decoding="async" '
        f'alt="{name}: {sheet} sheet in Microsoft Excel with example data" '
        'style="display:block;width:100%;height:auto;background:#fff;border:1px solid var(--border);border-radius:14px"></a>'
        f'<figcaption class="small muted" style="margin-top:8px">Taken in Microsoft Excel from the {sheet} sheet, filled with example data. '
        'Only the figures and tables are shown. Open the image to view it larger.</figcaption></figure></div></section><!-- shot:end -->'
    )
    h = open(page, encoding='utf-8', newline='').read()
    h = re.sub(r'<!-- shot:start -->.*?<!-- shot:end -->', '', h, flags=re.S)
    # place it just before the section that holds "Sheets in the workbook"
    # the heading itself, not the link to it in the panel at the top of the page
    head = re.search(r'<h2[^>]*>\s*Sheets in the workbook', h)
    start = h.rfind('<section', 0, head.start()) if head else -1
    if start >= 0 and 'page-hero' in h[start:start + 80]:
        start = -1
    if start < 0:
        print('SKIP (no place found):', slug)
        continue
    open(page, 'w', encoding='utf-8', newline='').write(h[:start] + block + h[start:])
    done += 1
    print(slug, im.size, os.path.getsize(out) // 1024, 'KB')
print('pages updated:', done)

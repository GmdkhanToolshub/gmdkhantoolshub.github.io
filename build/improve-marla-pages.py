# Rebuilds the body of the two main marla pages and lets search engines list them (re-runnable).
# The single-size "X square feet in marla" pages stay noindex.
import html, json, re

ROOT = 'D:/GM_Claude/'
STD, MID, SCH = 272.25, 250.0, 225.0


def n(v, d=2):
    s = f'{v:,.{d}f}'
    return s.rstrip('0').rstrip('.') if '.' in s else s


def table(head, rows):
    return ('<div class="pp-wrap"><table><thead><tr>' + ''.join(f'<th>{c}</th>' for c in head) + '</tr></thead><tbody>'
            + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table></div>')


def section(ident, title, body, alt=False):
    return (f'<section class="section{" alt" if alt else ""}"><div class="container prose" style="max-width:860px">'
            f'<h2 id="{ident}">{title}</h2>{body}</div></section>')


def converter(label_from, label_to, op, start):
    return (f'<form class="pp-conv" onsubmit="return false"><label class="sr-only" for="in">{label_from}</label>'
            f'<input id="in" type="number" min="0" step="any" value="{start}" inputmode="decimal"><span>{label_from.lower()} =</span>'
            f'<output id="out" aria-live="polite"></output><span>{label_to.lower()}</span></form>'
            '<p class="small muted"><label for="mm">Marla size:</label> <select id="mm"><option value="272.25">272.25 sq ft (standard)</option>'
            '<option value="250">250 sq ft (used in some places)</option>'
            '<option value="225">225 sq ft (many housing schemes)</option></select></p>'
            '<script>(function(){var i=document.getElementById("in"),o=document.getElementById("out"),m=document.getElementById("mm");'
            'function r(){var x=parseFloat(i.value),s=parseFloat(m.value);o.textContent=isNaN(x)||x<0?"-":(x' + op +
            's).toLocaleString("en-US",{maximumFractionDigits:2})}i.addEventListener("input",r);m.addEventListener("change",r);r()})();</script>')


SQFT = [450, 500, 750, 900, 1000, 1125, 1200, 1500, 1800, 2000, 2500, 3000, 4500, 5445]
MARLA = [1, 2, 3, 4, 5, 7, 8, 10, 12, 15, 20, 40]
PLOTS = [(25, 45), (30, 60), (35, 65), (40, 80), (50, 90)]
PLOT_TABLE = table(['Length × width (feet)', 'Square feet', 'Marla at 272.25', 'Marla at 250', 'Marla at 225'],
                   [[f'{a} × {b}', n(a * b), n(a * b / STD), n(a * b / MID), n(a * b / SCH)] for a, b in PLOTS])
CHECK = ('<p>A plot name such as “5 marla” does not tell you the area until you know the marla size.</p><ol>'
         '<li>Read the marla size or the dimensions on the allotment letter, registry or fard.</li>'
         '<li>Multiply length by width to get the area in square feet.</li>'
         '<li>Compare two offers by price per square foot, not by price per marla.</li></ol>')

PAGES = {
    'square-feet-to-marla': {
        'title': 'Square Feet to Marla: Chart for 450 to 5,445 sq ft | GM Tools Hub',
        'desc': 'Square feet to marla at both 272.25 and 225 sq ft: 1,500 sq ft is 5.51 or 6.67 marla. Converter, full chart and plot size examples.',
        'lead': 'Divide square feet by the size of one marla: 272.25 sq ft (standard), 250 sq ft (some places) or 225 sq ft (many housing schemes).',
        'toc': [('s-convert', 'Convert square feet to marla'), ('s-chart', 'Square feet to marla chart'), ('s-plots', 'From plot length and width'), ('s-check', 'Check the marla size'), ('s-faq', 'Common questions')],
        'body': lambda: (
            section('s-convert', 'Convert square feet to marla', converter('Square feet', 'Marla', '/', 1500)
                    + '<p>Formula: <strong>Marla = square feet ÷ marla size</strong>. Example: 2,000 ÷ 272.25 = 7.35 marla, while 2,000 ÷ 225 = 8.89 marla.</p>')
            + section('s-chart', 'Square feet to marla chart', table(['Square feet', 'Marla at 272.25', 'Marla at 250', 'Marla at 225', 'Square yards'],
                      [[n(v), n(v / STD), n(v / MID), n(v / SCH), n(v / 9)] for v in SQFT]) + '<p class="small muted">Figures are rounded to two decimal places.</p>', True)
            + section('s-plots', 'From plot length and width', '<p>Multiply length by width, then divide by the marla size. These are arithmetic examples; measure your own plot.</p>' + PLOT_TABLE
                      + '<p>For other dimensions, use the <a href="../../tools/land-area-converter/">Marla &amp; Kanal Converter</a>.</p>')
            + section('s-check', 'Check the marla size', CHECK + '<p>Read more: <a href="../../blog/marla-kanal-and-square-feet-explained/">Marla, kanal and square feet explained</a>. Going the other way: <a href="../marla-to-square-feet/">marla to square feet</a>.</p>', True)),
        'faq': [('How many marla is 1,500 square feet?', '5.51 marla at 272.25 sq ft per marla, or 6.67 marla at 225 sq ft.'),
                ('How many marla is 3,000 square feet?', '11.02 marla at 272.25 sq ft per marla, or 13.33 marla at 225 sq ft.'),
                ('How many marla is 900 square feet?', '3.31 marla at 272.25 sq ft per marla, or exactly 4 marla at 225 sq ft.')],
    },
    'marla-to-square-feet': {
        'title': 'Marla to Square Feet: Chart for 1 to 40 Marla | GM Tools Hub',
        'desc': 'Marla to square feet at both 272.25 and 225 sq ft: 5 marla is 1,361.25 or 1,125 sq ft. Converter, chart in square yards and metres.',
        'lead': 'One marla is 272.25 sq ft by the standard measure, 225 sq ft in many housing schemes and 250 sq ft in some places.',
        'toc': [('s-convert', 'Convert marla to square feet'), ('s-chart', 'Marla to square feet chart'), ('s-plots', 'Plot dimensions and marla'), ('s-check', 'Check the marla size'), ('s-faq', 'Common questions')],
        'body': lambda: (
            section('s-convert', 'Convert marla to square feet', converter('Marla', 'Square feet', '*', 5)
                    + '<p>Formula: <strong>Square feet = marla × marla size</strong>. One kanal is 20 marla: 5,445 sq ft at 272.25, 5,000 sq ft at 250, or 4,500 sq ft at 225.</p>')
            + section('s-chart', 'Marla to square feet chart', table(['Marla', 'Sq ft at 272.25', 'Sq ft at 250', 'Sq ft at 225', 'Sq yards at 272.25', 'Sq metres at 272.25'],
                      [[n(v), n(v * STD), n(v * MID), n(v * SCH), n(v * STD / 9), n(v * STD * 0.09290304)] for v in MARLA]) + '<p class="small muted">Figures are rounded to two decimal places. 20 marla is 1 kanal.</p>', True)
            + section('s-plots', 'Plot dimensions and marla', '<p>These arithmetic examples show how the same rectangle gives a different marla figure under each size.</p>' + PLOT_TABLE
                      + '<p>For other dimensions, use the <a href="../../tools/land-area-converter/">Marla &amp; Kanal Converter</a>.</p>')
            + section('s-check', 'Check the marla size', CHECK + '<p>Read more: <a href="../../blog/marla-kanal-and-square-feet-explained/">Marla, kanal and square feet explained</a>. Going the other way: <a href="../square-feet-to-marla/">square feet to marla</a>.</p>', True)),
        'faq': [('How many square feet are in 5 marla?', '1,361.25 sq ft at 272.25 sq ft per marla, or 1,125 sq ft at 225 sq ft.'),
                ('How many square feet are in 10 marla?', '2,722.5 sq ft at 272.25 sq ft per marla, or 2,250 sq ft at 225 sq ft.'),
                ('How many square feet are in 12 marla?', '3,267 sq ft at 272.25 sq ft per marla, or 2,700 sq ft at 225 sq ft.')],
    },
}

for slug, p in PAGES.items():
    path = ROOT + 'convert/' + slug + '/index.html'
    h = open(path, encoding='utf-8', newline='').read()
    # head
    h = re.sub(r'<title>.*?</title>', lambda m: f'<title>{html.escape(p["title"])}</title>', h, count=1)
    for key, val in (('name="description"', p['desc']), ('property="og:description"', p['desc']), ('name="twitter:description"', p['desc']),
                     ('property="og:title"', p['title']), ('name="twitter:title"', p['title'])):
        h = re.sub(rf'(<meta {key} content=")[^"]*(")', lambda m: m.group(1) + html.escape(val) + m.group(2), h)
    h = h.replace('<meta name="robots" content="noindex, follow">', '<meta name="robots" content="index, follow, max-image-preview:large">')
    faq = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in p['faq']]}
    h, found = re.subn(r'<script type="application/ld\+json">(?:(?!</script>).)*?"FAQPage".*?</script>',
                       lambda m: '<script type="application/ld+json">' + json.dumps(faq, ensure_ascii=False) + '</script>', h, count=1, flags=re.S)
    assert found == 1, slug + ': FAQ data not found'
    # lead and the panel's list
    h = re.sub(r'(<p class="lead">).*?(</p>)', lambda m: m.group(1) + p['lead'] + m.group(2), h, count=1, flags=re.S)
    items = ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in p['toc'])
    h = re.sub(r'(<ul class="gmhp-list[^"]*">).*?(</ul>)', lambda m: m.group(1) + items + m.group(2), h, count=1, flags=re.S)
    # body: from the page's own style block to the end of <main>; the style block is kept
    start = h.index('<style>.pp-ans', h.index('<main'))
    start = h.index('</style>', start) + len('</style>')
    end = h.index('</main>')
    faqs = ''.join(f'<details class="faq"><summary>{q}</summary><p>{a}</p></details>' for q, a in p['faq'])
    body = p['body']() + section('s-faq', 'Common questions', faqs + '<p>See also <a href="../kanal-to-marla/">kanal to marla</a>, <a href="../plot-sizes/">plot sizes</a> and <a href="../">all unit conversions</a>.</p>')
    h = h[:start] + body + '\n' + h[end:]
    open(path, 'w', encoding='utf-8', newline='').write(h)
    print('updated', slug)

# sitemaps
for name in ('sitemap.xml', 'sitemap-pages.xml'):
    s = open(ROOT + name, encoding='utf-8', newline='').read()
    added = ''.join(f'<url><loc>https://gmtoolshub.com/convert/{slug}/</loc><lastmod>2026-12-04</lastmod></url>\n'
                    for slug in PAGES if f'/convert/{slug}/<' not in s and 'https://gmtoolshub.com/convert/</loc>' in s)
    if added:
        s = s.replace('</urlset>', added + '</urlset>')
        open(ROOT + name, 'w', encoding='utf-8', newline='').write(s)
    print(name, s.count('<loc>'), 'addresses')

# one link from the two indexed pages about marla, so the main pages can be found
LINK = ('<!-- gm:marla:start --><section class="section" style="padding-top:0"><div class="container prose" style="max-width:860px"><p>Quick charts: '
        '<a href="{up}convert/square-feet-to-marla/">square feet to marla</a> and <a href="{up}convert/marla-to-square-feet/">marla to square feet</a>.</p></div></section><!-- gm:marla:end -->\n')
for rel in ('blog/marla-kanal-and-square-feet-explained', 'tools/land-area-converter'):
    path = ROOT + rel + '/index.html'
    h = open(path, encoding='utf-8', newline='').read()
    h = re.sub(r'<!-- gm:marla:start -->.*?<!-- gm:marla:end -->\r?\n?', '', h, flags=re.S)
    at = h.index('</main>')
    open(path, 'w', encoding='utf-8', newline='').write(h[:at] + LINK.format(up='../../') + h[at:])
    print('linked from', rel)

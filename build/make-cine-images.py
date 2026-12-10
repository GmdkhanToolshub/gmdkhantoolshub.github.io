# Web versions of the portal photographs. Originals are kept outside the site in ../banner-originals/.
import os
from PIL import Image, features
SRC, OUT = '../banner-originals/', 'assets/img/cine/'
avif = features.check('avif')
for name in ('hospital', 'business', 'hr', 'sales', 'clinic', 'pharmacy', 'laboratory', 'supply-chain', 'retail', 'manufacturing', 'financial', 'hotel', 'restaurant', 'real-estate', 'education', 'ecommerce', 'ai-tech', 'developer', 'career', 'templates', 'rates', 'money', 'creative', 'blog', 'community', 'learning', 'services', 'pricing', 'about'):
    im = Image.open(SRC + name + '.jpg').convert('RGB')
    # trim the black bars some generated pictures come with
    rows = list(im.convert('L').resize((1, im.height), Image.BOX).getdata())
    top = next(i for i, v in enumerate(rows) if v > 3)
    bottom = next(i for i, v in enumerate(reversed(rows)) if v > 3)
    if top > 8 or bottom > 8:
        im = im.crop((0, top + 2, im.width, im.height - bottom - 2))
    if name == 'laboratory':  # the scientist stands on the left in the original: mirror so the headline does not cover the face
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    for width in (1920, 1200):
        real = min(width, im.width)  # never enlarge a smaller original
        out = im.resize((real, round(im.height * real / im.width)), Image.LANCZOS)
        out.save('%s%s-%d.webp' % (OUT, name, width), quality=76, method=6)
        if avif:
            out.save('%s%s-%d.avif' % (OUT, name, width), quality=55)
    # phones: a squarer crop that keeps the people, who stand on the right
    w = round(im.height * 1.15)
    left = min(im.width - w, round(im.width * 0.68 - w / 2))
    im.crop((left, 0, left + w, im.height)).resize((720, round(720 / 1.15)), Image.LANCZOS).save(OUT + name + '-720.webp', quality=74, method=6)
    print(name, im.size, {f: os.path.getsize(OUT + f) // 1024 for f in sorted(os.listdir(OUT)) if f.startswith(name)})
print('avif', avif)

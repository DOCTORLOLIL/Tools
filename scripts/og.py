#!/usr/bin/env python3
"""תמונות שיתוף ותגיות SEO לכל דפי האתר – BULU

מריצים מתיקיית המאגר:  python3 scripts/og.py
- יוצר תמונת שיתוף 1200x630 לכל דף: assets/og/<דף>.png
- מוסיף / מעדכן בכל דף את תגיות og: ו-twitter: (בין <!-- og:start --> ל-<!-- og:end -->)
- מוסיף canonical ותיאור אם חסרים
את הכותרת, התיאור הקצר והצבע לוקחים מהכרטיס בדף הבית (index.html).
צריך: Pillow עם raqm, הגופנים Open Sans ו-Noto Color Emoji.
"""
import glob
import hashlib
import html
import os
import re

from PIL import Image, ImageDraw, ImageFont

SITE = 'https://tools.bulu.ltd'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'og')
W, H = 1200, 630
FONT = '/usr/share/fonts/truetype/google-fonts/ofl/opensans/OpenSans[wdth,wght].ttf'
EMOJI = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'

# דפים שלא יקבלו תמונה משלהם
SKIP = {'results'}
# תיאור לדפים שאין להם
FALLBACK_DESC = {
    'privacy': 'מדיניות הפרטיות של מחוללי BULU: הכול רץ בדפדפן שלך, ואנחנו לא שומרים את המידע שאתה ממלא.',
}


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def write(p, s):
    with open(p, 'w', encoding='utf-8', newline='\n') as f:
        f.write(s)


def font(size, weight='Bold'):
    f = ImageFont.truetype(FONT, size, layout_engine=ImageFont.Layout.RAQM)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def hex2rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ===== מידע מהדף הראשי: כותרת, תיאור קצר וצבע לכל כלי =====
home = read(os.path.join(ROOT, 'index.html'))
css = read(os.path.join(ROOT, 'assets', 'style.css'))
colors = {m[0]: (hex2rgb(m[1]), hex2rgb(m[2])) for m in re.findall(
    r'\.big-btn\.([a-z-]+) \{ background: linear-gradient\(135deg, (#[0-9a-fA-F]{6}), (#[0-9a-fA-F]{6})', css)}
cards = {}
for m in re.finditer(r'<a class="big-btn ?([a-z-]*)" href="/([a-z0-9-]+)/"([^>]*)>(.*?)</a>', home, re.S):
    cls, slug, attrs, body = m.groups()
    inline = re.findall(r'#[0-9a-fA-F]{6}', attrs)
    get = lambda c: (re.search(r'class="%s">([^<]*)<' % c, body) or [None, ''])[1].strip()
    cards[slug] = {'icon': get('big-icon'), 'title': html.unescape(get('big-title')),
                   'desc': html.unescape(get('big-desc')),
                   'colors': colors.get(cls) or (tuple(map(hex2rgb, inline[:2])) if len(inline) >= 2 else None)}

DEFAULT_COLORS = (hex2rgb('#2f80ed'), hex2rgb('#7b5cff'))


def split_emoji(h1):
    """מפריד אמוג'י מתחילת הכותרת"""
    m = re.match(r'^\s*([^\w\s"\'(]+)\s*(.*)$', h1)
    return (m.group(1).strip(), m.group(2).strip()) if m else ('', h1.strip())


def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=f, direction='rtl') <= width or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return lines


def draw_emoji(img, ch, cx, cy, size):
    """מצייר אמוג'י צבעוני (הגופן מגיע בגודל 109, ומקטינים)"""
    try:
        ef = ImageFont.truetype(EMOJI, 109)
        tmp = Image.new('RGBA', (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(tmp).text((80, 80), ch, font=ef, embedded_color=True, anchor='mm')
        bbox = tmp.getbbox()
        if not bbox:
            return False
        tmp = tmp.crop(bbox)
        r = size / max(tmp.size)
        tmp = tmp.resize((max(1, int(tmp.width * r)), max(1, int(tmp.height * r))), Image.LANCZOS)
        img.alpha_composite(tmp, (int(cx - tmp.width / 2), int(cy - tmp.height / 2)))
        return True
    except Exception:
        return False


def make_image(path, title, sub, icon, cols, logo_big=False):
    c1, c2 = cols or DEFAULT_COLORS
    # רקע: מעבר צבעים באלכסון
    import numpy as np
    yy, xx = np.mgrid[0:H, 0:W]
    grad = Image.fromarray(((xx + yy) / (W + H) * 255).astype('uint8'), 'L')
    img = Image.composite(Image.new('RGB', (W, H), c2), Image.new('RGB', (W, H), c1), grad).convert('RGBA')
    over = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    d.ellipse((-140, 330, 300, 770), fill=(255, 255, 255, 22))
    d.ellipse((900, -180, 1340, 260), fill=(255, 255, 255, 18))
    img.alpha_composite(over)
    d = ImageDraw.Draw(img)

    # עיגול לבן עם האייקון, בצד שמאל
    cx, cy, r = 245, 315, 165
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, 255))
    logo = Image.open(os.path.join(ROOT, 'assets', 'butterfly.png')).convert('RGBA')
    if logo_big or not (icon and draw_emoji(img, icon, cx, cy, 190)):
        lg = logo.resize((230, int(230 * logo.height / logo.width)), Image.LANCZOS)
        img.alpha_composite(lg, (cx - lg.width // 2, cy - lg.height // 2))

    # מותג למעלה מימין
    small = logo.resize((54, int(54 * logo.height / logo.width)), Image.LANCZOS)
    img.alpha_composite(small, (W - 70 - small.width, 52))
    d.text((W - 70 - small.width - 14, 79), 'מחוללים | BULU', font=font(34), fill='white',
           anchor='rm', direction='rtl')

    # כותרת ותיאור, מיושרים לימין
    right, maxw = W - 70, 640
    tf = font(76)
    tl = wrap(d, title, tf, maxw)
    if len(tl) > 2:
        tf = font(62)
        tl = wrap(d, title, tf, maxw)[:3]
    sf = font(38, 'SemiBold')
    sl = wrap(d, sub, sf, maxw) if sub else []
    if len(sl) > 2:
        sl = sl[:2]
        sl[1] = sl[1].rsplit(' ', 1)[0] + '…'
    th, sh, gap = int(tf.size * 1.18), int(sf.size * 1.35), 26
    total = len(tl) * th + (gap + len(sl) * sh if sl else 0)
    y = 330 - total // 2
    for line in tl:
        d.text((right, y), line, font=tf, fill='white', anchor='ra', direction='rtl')
        y += th
    y += gap
    for line in sl:
        d.text((right, y), line, font=sf, fill=(255, 255, 255, 225), anchor='ra', direction='rtl')
        y += sh

    # שורה תחתונה
    bf = font(30, 'SemiBold')
    d.text((right, H - 62), 'חינם · בעברית · בלי הרשמה', font=bf, fill=(255, 255, 255, 230),
           anchor='rm', direction='rtl')
    d.text((70, H - 62), 'tools.bulu.ltd', font=bf, fill=(255, 255, 255, 230), anchor='lm')

    img.convert('RGB').save(path)


def meta_block(title, desc, url, img, alt):
    e = lambda s: html.escape(s, quote=True)
    return '\n'.join([
        '  <!-- og:start (נוצר אוטומטית ע"י scripts/og.py) -->',
        '  <meta property="og:type" content="website">',
        '  <meta property="og:site_name" content="מחוללים | BULU">',
        '  <meta property="og:locale" content="he_IL">',
        f'  <meta property="og:title" content="{e(title)}">',
        f'  <meta property="og:description" content="{e(desc)}">',
        f'  <meta property="og:url" content="{e(url)}">',
        f'  <meta property="og:image" content="{e(img)}">',
        '  <meta property="og:image:width" content="1200">',
        '  <meta property="og:image:height" content="630">',
        f'  <meta property="og:image:alt" content="{e(alt)}">',
        '  <meta name="twitter:card" content="summary_large_image">',
        f'  <meta name="twitter:title" content="{e(title)}">',
        f'  <meta name="twitter:description" content="{e(desc)}">',
        f'  <meta name="twitter:image" content="{e(img)}">',
        '  <!-- og:end -->',
    ])


def main():
    os.makedirs(OUT, exist_ok=True)
    pages = sorted(glob.glob(os.path.join(ROOT, '*', 'index.html'))) + [os.path.join(ROOT, 'index.html')]
    for p in pages:
        slug = os.path.basename(os.path.dirname(p)) if p != os.path.join(ROOT, 'index.html') else 'home'
        if slug in SKIP:
            continue
        s = read(p)
        if 'name="robots" content="noindex"' in s:
            continue
        url = SITE + '/' if slug == 'home' else f'{SITE}/{slug}/'
        page_title = html.unescape(re.search(r'<title>([^<]*)</title>', s).group(1)).replace(' | BULU', '').strip()

        dm = re.search(r'<meta name="description" content="([^"]*)">', s)
        desc = html.unescape(dm.group(1)) if dm else FALLBACK_DESC.get(slug, 'כלים חינמיים בעברית למחפשי עבודה ולבעלי עסקים. בלי הרשמה.')
        if not dm:
            s = s.replace('</title>', '</title>\n  <meta name="description" content="%s">' % html.escape(desc, quote=True), 1)
        if 'rel="canonical"' not in s:
            s = re.sub(r'(<meta name="description"[^>]*>)', r'\1\n  <link rel="canonical" href="%s">' % url, s, count=1)

        # טקסט לתמונה
        card = cards.get(slug, {})
        if slug == 'home':
            title, sub, icon, cols, big = 'מחוללים', 'כלים חינמיים למחפשי עבודה ולעסקים', '', DEFAULT_COLORS, True
        else:
            h1 = re.search(r'<h1[^>]*>([^<$]*)</h1>', s)
            em, h1t = split_emoji(html.unescape(h1.group(1))) if h1 else ('', page_title)
            title = card.get('title') or h1t or page_title
            lead = re.search(r'class="lead">(.*?)</p>', s, re.S)
            sub = card.get('desc') or (html.unescape(re.sub(r'<[^>]+>', '', lead.group(1))).strip() if lead else '')
            if 'מעתיקים ל-ChatGPT' in sub:  # שורת ההסבר הכללית לא מתאימה לתמונה
                sub = ''
            icon, cols, big = card.get('icon') or em, card.get('colors'), False
        if slug == 'privacy':
            sub = 'המידע נשאר רק בדפדפן שלך'
        img_path = os.path.join(OUT, slug + '.png')
        make_image(img_path, title, sub, icon, cols, logo_big=big)
        ver = hashlib.md5(open(img_path, 'rb').read()).hexdigest()[:8]
        block = meta_block(page_title, desc, url, f'{SITE}/assets/og/{slug}.png?v={ver}', title)

        if '<!-- og:start' in s:
            s = re.sub(r'  <!-- og:start.*?<!-- og:end -->', lambda _: block, s, flags=re.S)
        else:
            anchor = re.search(r'<link rel="canonical"[^>]*>', s) or re.search(r'<meta name="description"[^>]*>', s)
            s = s[:anchor.end()] + '\n' + block + s[anchor.end():]
        write(p, s)
        print('✓', slug, '|', title, '|', sub)


if __name__ == '__main__':
    main()

/* מחולל דף נחיתה – שאלון, פרומפט, עריכה ובניית קובץ HTML מוכן להעלאה.
   ה-AI כותב את התוכן, והאתר מרכיב ממנו דף מעוצב. */

function importBizToLanding(d) {
  if (typeof bizLoad !== 'function') return '';
  const b = bizLoad();
  if (!b.name) return '';
  const map = { name: b.name, phone: b.phone, email: b.email, address: b.address };
  for (const k in map) if (map[k] && !d[k]) d[k] = map[k];
  return 'יובא ✓';
}

const LANDING_THEMES = {
  clean: { name: 'נקי וכחול', bg: '#ffffff', alt: '#f3f7fd', text: '#1e2a3a', muted: '#5a6b80', main: '#2f80ed', main2: '#1b5fc1', heroText: '#ffffff', font: 'Heebo', radius: '14px' },
  dark: { name: 'כהה ויוקרתי', bg: '#121821', alt: '#1b2430', text: '#f1f4f8', muted: '#a9b4c2', main: '#f5b400', main2: '#c98f00', heroText: '#121821', font: 'Heebo', radius: '6px' },
  warm: { name: 'חם ומזמין', bg: '#fffaf3', alt: '#fff0dc', text: '#3d2410', muted: '#7a5a3c', main: '#e0650c', main2: '#b84f06', heroText: '#ffffff', font: 'Rubik', radius: '22px' },
  nature: { name: 'טבעי ורגוע', bg: '#fbfdfb', alt: '#eaf5ee', text: '#173626', muted: '#527060', main: '#1f8f5a', main2: '#14683f', heroText: '#ffffff', font: 'Assistant', radius: '16px' }
};

const landingConfig = {
  id: 'landing',
  resultLabel: 'הצג את דף הנחיתה',
  resultTitle: 'דף הנחיתה שלי',
  page: '/landing/',
  steps: [
    {
      title: 'העסק',
      action: {
        label: '⬇ ייבא את פרטי העסק שלי',
        show: () => typeof bizLoad === 'function' && !!bizLoad().name,
        run: importBizToLanding
      },
      fields: [
        { id: 'name', label: 'שם העסק', required: true },
        { id: 'field', label: 'תחום', required: true, placeholder: 'למשל: קוסמטיקאית, שיפוצים, מורה פרטי למתמטיקה' },
        { id: 'area', label: 'אזור שירות', placeholder: 'למשל: אופקים, נתיבות ושדרות' },
        { id: 'phone', label: 'טלפון', dir: 'ltr', required: true, hint: 'משמש גם לכפתור הוואטסאפ' },
        { id: 'email', label: 'מייל (לא חובה)', dir: 'ltr' },
        { id: 'address', label: 'כתובת (לא חובה)' },
        { id: 'hours', label: 'שעות פעילות (לא חובה)', placeholder: 'למשל: א׳–ה׳ 9:00–19:00, ו׳ 9:00–13:00' },
        { id: 'instagram', label: 'קישור לאינסטגרם (לא חובה)', dir: 'ltr' },
        { id: 'facebook', label: 'קישור לפייסבוק (לא חובה)', dir: 'ltr' }
      ]
    },
    {
      title: 'מה הדף צריך לעשות?',
      fields: [
        { id: 'goal', label: 'המטרה', type: 'select', options: [
          { value: 'לקבל פניות מלקוחות חדשים', label: 'לקבל פניות מלקוחות חדשים' },
          { value: 'לקבוע תורים', label: 'לקבוע תורים' },
          { value: 'למכור מוצר או חבילה', label: 'למכור מוצר או חבילה' },
          { value: 'לקדם מבצע או אירוע', label: 'לקדם מבצע או אירוע' }] },
        { id: 'audience', label: 'מי הלקוחות?', type: 'textarea', rows: 2, placeholder: 'למשל: משפחות צעירות, בעלי עסקים קטנים' },
        { id: 'services', label: 'שירותים או מוצרים (ומחירים, אם רוצים להציג)', type: 'textarea', rows: 4, required: true,
          placeholder: 'שורה לכל שירות. למשל:\nטיפול פנים – 250 ₪\nהסרת שיער בלייזר' },
        { id: 'unique', label: 'למה לבחור דווקא בך?', type: 'textarea', rows: 3,
          placeholder: 'למשל: 15 שנות ניסיון, אחריות לשנה, מגיע עד הבית' },
        { id: 'offer', label: 'מבצע או הטבה לפונים מהדף (לא חובה)', placeholder: 'למשל: 10% הנחה לטיפול ראשון' },
        { id: 'reviews', label: 'המלצות אמיתיות של לקוחות (לא חובה)', type: 'textarea', rows: 3,
          placeholder: 'העתק המלצות עם שם הלקוח. ה-AI לא ימציא המלצות.' }
      ]
    },
    {
      title: 'סגנון',
      fields: [
        { id: 'tone', label: 'טון הכתיבה', type: 'select', options: [
          { value: 'חם ואישי', label: 'חם ואישי' }, { value: 'מקצועי ואמין', label: 'מקצועי ואמין' },
          { value: 'אנרגטי ומשכנע', label: 'אנרגטי ומשכנע' }, { value: 'יוקרתי', label: 'יוקרתי' }] },
        { id: 'theme', label: 'עיצוב (אפשר להחליף גם אחר כך)', type: 'select',
          options: Object.entries(LANDING_THEMES).map(([k, t]) => ({ value: k, label: t.name })) }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const line = (k, x) => v(x) ? `${k}: ${v(x)}\n` : '';
    const schema = {
      headline: '', subheadline: '', cta: '',
      about: '',
      benefits: [{ icon: '✨', title: '', text: '' }],
      services: [{ name: '', desc: '', price: '' }],
      steps: [{ title: '', text: '' }],
      testimonials: [{ text: '', name: '' }],
      faq: [{ q: '', a: '' }],
      final_title: '', final_text: '',
      seo_title: '', seo_description: ''
    };
    let p = '';
    p += 'אתה קופירייטר ישראלי שכותב דפי נחיתה לעסקים קטנים, דפים שמביאים פניות.\n';
    p += 'כתוב בעברית את התוכן לדף נחיתה של העסק שלמטה.\n\n';
    p += 'כללים:\n';
    p += `- המטרה של הדף: ${d.goal}. טון: ${d.tone}.\n`;
    p += '- headline: כותרת ראשית קצרה וחזקה (עד 8 מילים) שמדברת על התועלת ללקוח. subheadline: משפט אחד שמסביר מה מקבלים ואיפה.\n';
    p += '- cta: טקסט לכפתור הראשי (2–4 מילים, למשל "דברו איתי בוואטסאפ").\n';
    p += '- about: 2–3 משפטים על העסק, בגוף ראשון.\n';
    p += '- benefits: 3–4 יתרונות, לכל אחד אימוג׳י אחד מתאים ב-icon.\n';
    p += '- services: לפי מה שכתבתי. price רק אם ציינתי מחיר, אחרת השאר ריק.\n';
    p += '- steps: 3 שלבים פשוטים של "איך זה עובד" מהפנייה ועד השירות.\n';
    p += '- testimonials: רק ההמלצות שנתתי, בלי לשנות את המשמעות. אם לא נתתי – החזר מערך ריק. אסור להמציא המלצות.\n';
    p += '- faq: 4–6 שאלות ששואלים לקוחות בתחום, עם תשובות קצרות. אל תמציא מחירים או התחייבויות שלא כתבתי.\n';
    p += '- final_title ו-final_text: קריאה אחרונה לפעולה בסוף הדף' + (v(d.offer) ? ', כולל ההטבה' : '') + '.\n';
    p += '- seo_title (עד 60 תווים) ו-seo_description (עד 155 תווים) לגוגל, עם התחום והאזור.\n';
    p += '\nפורמט התשובה:\n';
    p += 'החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית, התוכן בעברית).\n';
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';
    p += '=== המידע שלי ===\n';
    p += line('שם העסק', d.name) + line('תחום', d.field) + line('אזור', d.area) + line('שעות פעילות', d.hours)
       + line('לקוחות', d.audience) + line('שירותים ומוצרים', d.services) + line('למה לבחור בי', d.unique)
       + line('מבצע או הטבה', d.offer) + line('המלצות לקוחות', d.reviews);
    return p;
  },

  renderResult(o, d) {
    const s = x => (typeof x === 'string' ? x.trim() : (typeof x === 'number' ? String(x) : ''));
    const objs = x => (Array.isArray(x) ? x.filter(z => z && typeof z === 'object') : []);
    const ex = d._extra = d._extra || {};
    if (!ex.theme) ex.theme = d.theme || 'clean';
    const save = () => saveData('landing', d);

    // מקטעים לעריכה. כל ערך מסומן ב-data-f כדי שאפשר יהיה לקרוא אותו אחרי עריכה.
    const f = (name, text, tag) => el(tag || 'p', { 'data-f': name }, text);
    const sec = (key, title, ...content) => el('section', { 'data-key': key }, el('h3', {}, title), ...content.filter(Boolean));
    const list = (key, title, items, render) =>
      sec(key, title, ...items.map(it => el('div', { class: 'lp-item' }, ...render(it))));

    const sheet = el('div', { dir: 'rtl', lang: 'he' },
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, s(d.name) || 'דף הנחיתה שלי'),
        el('div', { class: 'cv-contact' }, 'ערוך את הטקסטים כאן (✎), בחר עיצוב, ולחץ "הורד את הדף".')),
      sec('hero', 'כותרת ראשית', f('headline', s(o.headline), 'p'), f('subheadline', s(o.subheadline)), f('cta', s(o.cta))),
      sec('about', 'על העסק', f('about', s(o.about))),
      list('benefits', 'יתרונות', objs(o.benefits), b => [f('icon', s(b.icon) || '✔', 'span'), ' ', f('title', s(b.title), 'strong'), f('text', s(b.text))]),
      list('services', 'שירותים', objs(o.services), b => [f('name', s(b.name), 'strong'), s(b.price) ? el('span', {}, ' · ', f('price', s(b.price), 'span')) : null, f('desc', s(b.desc))]),
      list('steps', 'איך זה עובד', objs(o.steps), b => [f('title', s(b.title), 'strong'), f('text', s(b.text))]),
      list('testimonials', 'המלצות', objs(o.testimonials).filter(t => s(t.text)), b => [f('text', s(b.text)), f('name', s(b.name), 'strong')]),
      list('faq', 'שאלות נפוצות', objs(o.faq), b => [f('q', s(b.q), 'strong'), f('a', s(b.a))]),
      sec('final', 'קריאה לפעולה בסוף הדף', f('final_title', s(o.final_title), 'strong'), f('final_text', s(o.final_text))),
      sec('seo', 'לגוגל (לא מוצג בדף)', f('seo_title', s(o.seo_title)), f('seo_description', s(o.seo_description))));

    // ===== קריאת התוכן אחרי עריכה =====
    const txt = n => (n ? n.textContent.trim() : '');
    const one = (key, name) => txt(sheet.querySelector(`section[data-key="${key}"] [data-f="${name}"]`));
    const many = (key, names) => [...sheet.querySelectorAll(`section[data-key="${key}"] .lp-item`)]
      .map(it => Object.fromEntries(names.map(n => [n, txt(it.querySelector(`[data-f="${n}"]`))])))
      .filter(x => Object.values(x).some(Boolean));
    const content = () => ({
      headline: one('hero', 'headline'), subheadline: one('hero', 'subheadline'), cta: one('hero', 'cta'),
      about: one('about', 'about'),
      benefits: many('benefits', ['icon', 'title', 'text']),
      services: many('services', ['name', 'price', 'desc']),
      steps: many('steps', ['title', 'text']),
      testimonials: many('testimonials', ['text', 'name']),
      faq: many('faq', ['q', 'a']),
      final_title: one('final', 'final_title'), final_text: one('final', 'final_text'),
      seo_title: one('seo', 'seo_title'), seo_description: one('seo', 'seo_description')
    });

    // ===== כלי עיצוב והורדה =====
    const frame = el('iframe', { class: 'lp-frame', title: 'תצוגה מקדימה של דף הנחיתה' });
    const refresh = () => { frame.srcdoc = buildLandingHtml(content(), d, ex.theme); };
    const themes = el('div', { class: 'lp-themes' }, ...Object.entries(LANDING_THEMES).map(([k, t]) =>
      el('button', { type: 'button', class: 'lp-theme' + (ex.theme === k ? ' on' : ''),
        style: `background:${t.bg};color:${t.text};border-color:${t.main}`,
        onclick: e => {
          ex.theme = k; save();
          themes.querySelectorAll('.lp-theme').forEach(b => b.classList.remove('on'));
          e.currentTarget.classList.add('on');
          refresh();
        } }, el('span', { style: `background:${t.main}` }), t.name)));
    const download = () => {
      const blob = new Blob([buildLandingHtml(content(), d, ex.theme)], { type: 'text/html;charset=utf-8' });
      const a = el('a', { href: URL.createObjectURL(blob), download: 'index.html' });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    const openTab = () => {
      const w = window.open('', '_blank');
      if (w) { w.document.write(buildLandingHtml(content(), d, ex.theme)); w.document.close(); }
    };
    // רענון התצוגה אחרי כל שמירת עריכה
    sheet.addEventListener('click', e => { if (e.target.closest('.edit-btn')) setTimeout(refresh, 50); });

    const tools = el('div', { class: 'lp-tools no-print' },
      el('h3', {}, 'עיצוב ותצוגה מקדימה'),
      themes,
      frame,
      el('div', { class: 'nav' },
        el('button', { type: 'button', class: 'btn', onclick: download }, '⬇ הורד את הדף (index.html)'),
        el('button', { type: 'button', class: 'btn secondary', onclick: openTab }, '↗ פתח בחלון חדש'),
        el('button', { type: 'button', class: 'btn secondary', onclick: refresh }, '⟳ רענן תצוגה')),
      el('details', { class: 'lp-howto' },
        el('summary', {}, 'איך מעלים את הדף לאינטרנט?'),
        el('ol', {},
          el('li', {}, 'הכי פשוט: היכנס ל-', el('a', { href: 'https://app.netlify.com/drop', target: '_blank', rel: 'noopener' }, 'Netlify Drop'),
            ' וגרור לשם את הקובץ index.html. תקבל כתובת חינמית תוך דקה.'),
          el('li', {}, 'יש לך כבר אתר או אחסון? העלה את הקובץ index.html לתיקייה הראשית או לתת-תיקייה.'),
          el('li', {}, 'רוצה דומיין משלך (למשל my-biz.co.il)? אפשר לחבר אותו אחר כך ב-Netlify.'))));

    setTimeout(refresh, 0);
    return el('div', {}, tools, sheet,
      el('div', { class: 'next-tools no-print' },
        el('h3', {}, 'עוד כלים לדף שלך:'),
        el('a', { class: 'btn secondary', href: '/terms/' }, '📜 תקנון ומדיניות פרטיות'), ' ',
        el('a', { class: 'btn secondary', href: '/whatsapp-qr/' }, '💬 QR לוואטסאפ'), ' ',
        el('a', { class: 'btn secondary', href: '/posts/' }, '📣 פוסטים לרשתות')));
  }
};

/* ===== בניית קובץ ה-HTML של דף הנחיתה ===== */
function buildLandingHtml(c, d, themeKey) {
  const t = LANDING_THEMES[themeKey] || LANDING_THEMES.clean;
  const esc = x => String(x || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const url = u => { u = (u || '').trim(); return !u ? '' : /^https?:/i.test(u) ? u : 'https://' + u.replace(/^\/+/, ''); };
  const phone = (d.phone || '').trim();
  const tel = phone.replace(/[^\d+]/g, '');
  const wa = typeof bizWaNum === 'function' ? bizWaNum(phone) : tel.replace(/\D/g, '');
  const waLink = wa ? `https://wa.me/${wa}?text=${encodeURIComponent('היי, הגעתי מהאתר ואשמח לפרטים')}` : '';
  const logo = typeof bizLoad === 'function' ? bizLoad().logo : '';
  const cta = c.cta || 'דברו איתנו';
  const btns = (cls) => `<div class="btns ${cls || ''}">` +
    (waLink ? `<a class="btn wa" href="${waLink}" target="_blank" rel="noopener">${esc(cta)}</a>` : '') +
    (tel ? `<a class="btn call" href="tel:${esc(tel)}">📞 ${esc(phone)}</a>` : '') + '</div>';
  const section = (id, title, inner, alt) => inner ? `<section id="${id}" class="${alt ? 'alt' : ''}"><div class="wrap">${title ? `<h2>${esc(title)}</h2>` : ''}${inner}</div></section>` : '';
  const map = d.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(d.address)}` : '';

  const benefits = c.benefits.length ? `<div class="grid">${c.benefits.map(b => `<div class="card"><div class="icon">${esc(b.icon || '✔')}</div><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></div>`).join('')}</div>` : '';
  const services = c.services.length ? `<div class="grid">${c.services.map(b => `<div class="card svc"><h3>${esc(b.name)}</h3><p>${esc(b.desc)}</p>${b.price ? `<div class="price">${esc(b.price)}</div>` : ''}</div>`).join('')}</div>` : '';
  const steps = c.steps.length ? `<ol class="steps">${c.steps.map((b, i) => `<li><span class="num">${i + 1}</span><div><h3>${esc(b.title)}</h3><p>${esc(b.text)}</p></div></li>`).join('')}</ol>` : '';
  const reviews = c.testimonials.length ? `<div class="grid">${c.testimonials.map(b => `<figure class="card quote"><blockquote>“${esc(b.text)}”</blockquote>${b.name ? `<figcaption>${esc(b.name)}</figcaption>` : ''}</figure>`).join('')}</div>` : '';
  const faq = c.faq.length ? `<div class="faq">${c.faq.map(b => `<details><summary>${esc(b.q)}</summary><p>${esc(b.a)}</p></details>`).join('')}</div>` : '';
  const contact = [
    phone && `<li>📞 <a href="tel:${esc(tel)}">${esc(phone)}</a></li>`,
    waLink && `<li>💬 <a href="${waLink}" target="_blank" rel="noopener">וואטסאפ</a></li>`,
    d.email && `<li>✉️ <a href="mailto:${esc(d.email)}">${esc(d.email)}</a></li>`,
    d.address && `<li>📍 <a href="${map}" target="_blank" rel="noopener">${esc(d.address)}</a></li>`,
    d.hours && `<li>🕘 ${esc(d.hours)}</li>`,
    d.instagram && `<li>📸 <a href="${esc(url(d.instagram))}" target="_blank" rel="noopener">אינסטגרם</a></li>`,
    d.facebook && `<li>👍 <a href="${esc(url(d.facebook))}" target="_blank" rel="noopener">פייסבוק</a></li>`
  ].filter(Boolean).join('');

  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(c.seo_title || d.name)}</title>
<meta name="description" content="${esc(c.seo_description || c.subheadline)}">
<meta property="og:title" content="${esc(c.seo_title || d.name)}">
<meta property="og:description" content="${esc(c.seo_description || c.subheadline)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${t.font}:wght@400;700;800&display=swap">
<style>
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font-family:'${t.font}',Arial,sans-serif;background:${t.bg};color:${t.text};line-height:1.6;font-size:17px}
a{color:${t.main}}.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
header.top{position:sticky;top:0;z-index:5;background:${t.bg}ee;backdrop-filter:blur(6px);border-bottom:1px solid ${t.alt}}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-top:10px;padding-bottom:10px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:1.15rem;color:${t.text};text-decoration:none}.brand img{height:40px;width:auto}
.hero{background:linear-gradient(135deg,${t.main},${t.main2});color:${t.heroText};padding:80px 0 90px;text-align:center}
.hero h1{font-size:clamp(2rem,5vw,3.3rem);line-height:1.15;margin:0 0 16px;font-weight:800}
.hero p{font-size:1.25rem;max-width:680px;margin:0 auto 28px;opacity:.95}
.btns{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
.btn{display:inline-block;padding:14px 26px;border-radius:${t.radius};font-weight:700;text-decoration:none;font-size:1.05rem;transition:transform .15s}
.btn:hover{transform:translateY(-2px)}.btn.wa{background:#25d366;color:#fff}.btn.call{background:${t.bg};color:${t.text}}
.top .btn{padding:9px 16px;font-size:.95rem}
section{padding:64px 0}section.alt{background:${t.alt}}
h2{font-size:clamp(1.6rem,3.5vw,2.2rem);text-align:center;margin:0 0 32px}
.about{max-width:720px;margin:0 auto;text-align:center;font-size:1.15rem;color:${t.muted}}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:20px}
.card{background:${t.bg};border-radius:${t.radius};padding:24px;box-shadow:0 4px 18px rgba(0,0,0,.07)}
section.alt .card{background:${t.bg}}.card h3{margin:6px 0 8px;font-size:1.2rem}.card p{margin:0;color:${t.muted}}
.icon{font-size:2rem}.price{margin-top:12px;font-weight:800;color:${t.main};font-size:1.15rem}
.steps{list-style:none;padding:0;margin:0 auto;max-width:720px;display:grid;gap:18px}
.steps li{display:flex;gap:16px;align-items:flex-start}.steps h3{margin:0 0 4px}.steps p{margin:0;color:${t.muted}}
.num{flex:none;width:44px;height:44px;border-radius:50%;background:${t.main};color:${t.heroText};display:grid;place-items:center;font-weight:800;font-size:1.2rem}
.quote{margin:0}.quote blockquote{margin:0 0 12px;font-size:1.05rem}.quote figcaption{font-weight:700;color:${t.main}}
.faq{max-width:760px;margin:0 auto}.faq details{background:${t.bg};border-radius:${t.radius};padding:16px 20px;margin-bottom:10px;box-shadow:0 2px 10px rgba(0,0,0,.05)}
.faq summary{font-weight:700;cursor:pointer}.faq p{margin:10px 0 0;color:${t.muted}}
.final{background:linear-gradient(135deg,${t.main},${t.main2});color:${t.heroText};text-align:center}
.final h2{margin-bottom:10px}.final p{font-size:1.15rem;margin:0 0 26px}
#contact ul{list-style:none;padding:0;margin:0 auto;max-width:520px;display:grid;gap:10px;font-size:1.1rem;text-align:center}
footer{text-align:center;padding:24px 0 90px;color:${t.muted};font-size:.85rem}footer a{color:${t.muted}}
.float{position:fixed;bottom:18px;left:18px;z-index:9;width:60px;height:60px;border-radius:50%;background:#25d366;display:grid;place-items:center;box-shadow:0 6px 18px rgba(0,0,0,.25)}
.float svg{width:34px;height:34px;fill:#fff}
@media(max-width:600px){.hero{padding:56px 0 64px}section{padding:48px 0}.top .btn{display:none}}
</style>
</head>
<body>
<header class="top"><div class="wrap"><a class="brand" href="#">${logo ? `<img src="${logo}" alt="">` : ''}${esc(d.name)}</a>${waLink ? `<a class="btn wa" href="${waLink}" target="_blank" rel="noopener">${esc(cta)}</a>` : ''}</div></header>
<section class="hero"><div class="wrap"><h1>${esc(c.headline || d.name)}</h1>${c.subheadline ? `<p>${esc(c.subheadline)}</p>` : ''}${btns()}</div></section>
${section('about', 'נעים להכיר', c.about ? `<p class="about">${esc(c.about)}</p>` : '')}
${section('benefits', 'למה לבחור בנו', benefits, true)}
${section('services', 'השירותים שלנו', services)}
${section('how', 'איך זה עובד', steps, true)}
${section('reviews', 'לקוחות ממליצים', reviews)}
${section('faq', 'שאלות נפוצות', faq, true)}
<section class="final"><div class="wrap"><h2>${esc(c.final_title || 'בואו נדבר')}</h2>${c.final_text ? `<p>${esc(c.final_text)}</p>` : ''}${btns()}</div></section>
${section('contact', 'יצירת קשר', contact ? `<ul>${contact}</ul>` : '')}
<footer>© ${new Date().getFullYear()} ${esc(d.name)} · נבנה בחינם ב-<a href="https://tools.bulu.ltd" target="_blank" rel="noopener">tools.bulu.ltd</a></footer>
${waLink ? `<a class="float" href="${waLink}" target="_blank" rel="noopener" aria-label="וואטסאפ"><svg viewBox="0 0 32 32"><path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.7l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.9-3.9-1.9-6.1C4.9 9.8 9.9 5 16 5s11.1 4.8 11.1 10.8S22.1 26.4 16 26.4zm6.1-8.1c-.3-.2-2-1-2.3-1.1-.3-.1-.5-.2-.8.2-.2.3-.9 1.1-1.1 1.3-.2.2-.4.3-.7.1-.3-.2-1.4-.5-2.7-1.7-1-.9-1.7-2-1.9-2.3-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.5c-.3-.7-.6-.6-.8-.6h-.7c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.1 2.9 1.1 3.5.9 4.1.9.6-.1 2-.8 2.3-1.6.3-.8.3-1.5.2-1.6-.1-.2-.4-.3-.7-.4z"/></svg></a>` : ''}
</body>
</html>`;
}

/* מחולל פוסטים לרשתות חברתיות – הגדרות השאלון, הפרומפט והתבנית */

// חגים ומועדים בישראל (תאריך ביום, ולפעמים טווח). כדאי לעדכן פעם בשנה.
const IL_EVENTS = [
  { d: '2026-12-05', e: '2026-12-12', n: 'חנוכה' },
  { d: '2027-01-01', n: 'השנה האזרחית החדשה' },
  { d: '2027-01-23', n: 'ט"ו בשבט' },
  { d: '2027-02-07', n: 'יום המשפחה' },
  { d: '2027-02-14', n: 'ולנטיין' },
  { d: '2027-03-08', n: 'יום האישה הבינלאומי' },
  { d: '2027-03-23', n: 'פורים' },
  { d: '2027-04-21', n: 'ערב פסח (ליל הסדר)' },
  { d: '2027-04-22', e: '2027-04-28', n: 'פסח' },
  { d: '2027-04-29', n: 'מימונה' },
  { d: '2027-05-04', n: 'יום השואה' },
  { d: '2027-05-11', n: 'יום הזיכרון' },
  { d: '2027-05-12', n: 'יום העצמאות' },
  { d: '2027-05-25', n: 'ל"ג בעומר' },
  { d: '2027-06-04', n: 'יום ירושלים' },
  { d: '2027-06-11', n: 'שבועות' },
  { d: '2027-07-01', n: 'תחילת החופש הגדול (בערך)' },
  { d: '2027-08-12', n: 'תשעה באב' },
  { d: '2027-08-18', n: 'ט"ו באב' },
  { d: '2027-09-01', n: 'פתיחת שנת הלימודים' },
  { d: '2027-10-01', n: 'ערב ראש השנה' },
  { d: '2027-10-02', e: '2027-10-03', n: 'ראש השנה' },
  { d: '2027-10-11', n: 'יום כיפור' },
  { d: '2027-10-16', e: '2027-10-22', n: 'סוכות' },
  { d: '2027-10-23', n: 'שמחת תורה' },
  { d: '2027-11-26', n: 'בלאק פריידיי' },
  { d: '2027-12-25', e: '2028-01-01', n: 'חנוכה' }
];

function postsISO(dt) {
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
}
function postsParse(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((s || '').trim());
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
}
// מועדים שחלים בטווח של days ימים מ-from
function postsUpcoming(from, days) {
  const a = postsISO(from);
  const to = new Date(from); to.setDate(to.getDate() + days);
  const b = postsISO(to);
  return IL_EVENTS.filter(x => (x.e || x.d) >= a && x.d <= b);
}

const postsConfig = {
  id: 'posts',
  resultLabel: 'הצג את הפוסטים',
  resultTitle: 'הפוסטים שלי',
  page: '/posts/',
  steps: [
    {
      title: 'העסק',
      intro: 'הפרטים נשמרים בדפדפן שלך, כך שבפעם הבאה לא תצטרך למלא אותם שוב.',
      fields: [
        { id: 'name', label: 'שם העסק', required: true },
        { id: 'field', label: 'תחום', required: true, placeholder: 'למשל: מספרה, קונדיטוריה, הנהלת חשבונות' },
        { id: 'area', label: 'אזור', placeholder: 'למשל: אופקים והסביבה, כל הארץ' },
        { id: 'unique', label: 'מה מייחד את העסק?', type: 'textarea', rows: 3,
          placeholder: 'למשל: 20 שנות ניסיון, שירות עד הבית, חומרים טבעיים' },
        { id: 'contact', label: 'טלפון / וואטסאפ / קישור / כתובת', placeholder: 'מה שיופיע בקריאה לפעולה' }
      ]
    },
    {
      title: 'מה ליצור?',
      fields: [
        { id: 'mode', label: 'סוג', type: 'select', options: [
          { value: 'פוסט בודד', label: 'פוסט בודד' },
          { value: 'תוכנית חודשית', label: 'תוכנית תוכן לחודש' }] },
        { id: 'network', label: 'רשת', type: 'select', options: [
          { value: 'אינסטגרם', label: 'אינסטגרם' },
          { value: 'פייסבוק', label: 'פייסבוק' },
          { value: 'טיקטוק', label: 'טיקטוק (תסריט לסרטון קצר)' },
          { value: 'לינקדאין', label: 'לינקדאין' },
          { value: 'סטטוס וואטסאפ', label: 'סטטוס וואטסאפ' }] },
        { id: 'count', label: 'כמה פוסטים בחודש?', hint: 'רק לתוכנית חודשית', type: 'select', options: [
          { value: '12', label: '12 (שלושה בשבוע)' },
          { value: '16', label: '16 (ארבעה בשבוע)' },
          { value: '20', label: '20 (חמישה בשבוע)' }] },
        { id: 'start', label: 'מאיזה תאריך להתחיל?', hint: 'רק לתוכנית חודשית. אם ריק – ממחר.', type: 'date' },
        { id: 'shabbat', label: 'לפרסם בשבת?', type: 'select', options: [
          { value: 'לא', label: 'לא' },
          { value: 'כן', label: 'כן' }] }
      ]
    },
    {
      title: 'המטרה',
      fields: [
        { id: 'goal', label: 'מה המטרה?', type: 'select', options: [
          { value: 'שילוב מגוון', label: 'שילוב מגוון (מומלץ לתוכנית חודשית)' },
          { value: 'מבצע', label: 'מבצע' },
          { value: 'היכרות עם העסק', label: 'היכרות עם העסק' },
          { value: 'טיפ מקצועי', label: 'טיפ מקצועי' },
          { value: 'חג או אירוע', label: 'חג או אירוע' },
          { value: 'המלצת לקוח', label: 'המלצת לקוח' },
          { value: 'מוצר חדש', label: 'מוצר חדש' },
          { value: 'מאחורי הקלעים', label: 'מאחורי הקלעים' }] },
        { id: 'details', label: 'פרטי המבצע, האירוע, המוצר או ההמלצה (אם יש)', type: 'textarea', rows: 4,
          placeholder: 'למשל: 20% הנחה על תספורת עד סוף החודש. או: ציטוט של לקוח מרוצה.' }
      ]
    },
    {
      title: 'סגנון',
      fields: [
        { id: 'tone', label: 'טון', type: 'select', options: [
          { value: 'קליל', label: 'קליל' },
          { value: 'מקצועי', label: 'מקצועי' },
          { value: 'הומוריסטי', label: 'הומוריסטי' },
          { value: 'מרגש', label: 'מרגש' }] },
        { id: 'emoji', label: 'אימוג\'ים', type: 'select', options: [
          { value: 'מעט', label: 'מעט' },
          { value: 'הרבה', label: 'הרבה' },
          { value: 'בלי', label: 'בלי' }] },
        { id: 'cta', label: 'קריאה לפעולה', type: 'select', options: [
          { value: 'שלחו הודעה בוואטסאפ', label: 'וואטסאפ' },
          { value: 'התקשרו', label: 'התקשרו' },
          { value: 'היכנסו לקישור', label: 'קישור' },
          { value: 'בואו לחנות', label: 'הגיעו לחנות' }] }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const line = (k, x) => v(x) ? `${k}: ${v(x)}\n` : '';
    const month = d.mode === 'תוכנית חודשית';
    const tiktok = d.network === 'טיקטוק';
    const n = month ? (+d.count || 12) : 1;

    let start = postsParse(d.start);
    if (!start) { start = new Date(); start.setDate(start.getDate() + 1); }
    const events = postsUpcoming(month ? start : new Date(), month ? 31 : 45);

    const post = {
      date: month ? 'YYYY-MM-DD' : '', occasion: '', goal: '',
      hook: '', body: '', cta: '',
      hashtags_he: ['#'], hashtags_en: ['#'],
      image_idea: '',
      script: tiktok ? [{ time: '0-3', visual: '', say: '' }] : []
    };
    const schema = { posts: [post], tips: [''] };

    const netRules = {
      'אינסטגרם': 'אינסטגרם: הוק חזק בשורה הראשונה, גוף עד כ-120 מילים בשורות קצרות, 5–10 האשטאגים.',
      'פייסבוק': 'פייסבוק: אפשר גוף ארוך יותר וסיפורי, 1–3 האשטאגים בלבד.',
      'טיקטוק': 'טיקטוק: בשדה script כתוב תסריט לסרטון של 15–45 שניות, שורה לכל קטע זמן (time בשניות, visual = מה רואים, say = מה אומרים או כתוב על המסך). השנייה הראשונה חייבת לעצור את הגלילה. body = כיתוב קצר לסרטון. 3–5 האשטאגים.',
      'לינקדאין': 'לינקדאין: טון מקצועי ואישי, פסקאות קצרות, תובנה או ערך אמיתי, 3–5 האשטאגים.',
      'סטטוס וואטסאפ': 'סטטוס וואטסאפ: טקסט קצר מאוד (1–3 שורות) שמתאים על תמונה. בלי האשטאגים (מערכים ריקים).'
    };

    let p = '';
    p += 'אתה מנהל סושיאל מנוסה שכותב לעסקים קטנים בישראל.\n';
    p += month
      ? `כתוב לי תוכנית תוכן לחודש: ${n} פוסטים ל${d.network}, בעברית, לפי המידע שלמטה.\n\n`
      : `כתוב לי פוסט אחד ל${d.network}, בעברית, לפי המידע שלמטה.\n\n`;
    p += 'כללים:\n';
    p += '- ' + (netRules[d.network] || '') + '\n';
    p += `- טון: ${d.tone}. אימוג'ים: ${d.emoji}.\n`;
    p += `- קריאה לפעולה: ${d.cta}` + (v(d.contact) ? ` (${v(d.contact)})` : '') + '.\n';
    p += '- אל תמציא מחירים, מבצעים, המלצות או עובדות שלא כתבתי. אם צריך פרט חסר, כתוב [להשלים].\n';
    p += '- האשטאגים: ב-hashtags_he בעברית וב-hashtags_en באנגלית, כל אחד מתחיל ב-#.\n';
    p += '- image_idea: רעיון קצר וברור לתמונה או לצילום שאפשר לעשות לבד בטלפון.\n';
    if (month) {
      p += `- פזר את הפוסטים על פני 30 יום החל מ-${postsISO(start)}, ותן לכל פוסט date בפורמט YYYY-MM-DD.\n`;
      if (d.shabbat === 'לא') p += '- אל תתזמן פוסטים בשבת (מערב שישי עד מוצאי שבת).\n';
      p += d.goal === 'שילוב מגוון'
        ? '- גוון בין מטרות: היכרות, טיפ מקצועי, מבצע, המלצת לקוח, מאחורי הקלעים, חג. ציין את המטרה ב-goal.\n'
        : `- המטרה העיקרית: ${d.goal}, אבל אפשר לגוון מדי פעם. ציין את המטרה ב-goal.\n`;
      p += '- אם יש חג או מועד בתקופה, שלב פוסט מתאים וציין אותו ב-occasion.\n';
      p += '- tips: 3–5 טיפים קצרים לביצוע התוכנית (שעות פרסום, סטוריז וכו\').\n';
    } else {
      p += `- המטרה: ${d.goal}. date ריק. tips: 2–3 טיפים קצרים לפרסום הפוסט.\n`;
    }
    if (events.length) {
      p += '\nחגים ומועדים קרובים:\n';
      events.forEach(x => { p += `- ${x.n}: ${x.d}${x.e ? ' עד ' + x.e : ''}\n`; });
    }
    p += '\nפורמט התשובה:\n';
    p += `החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית, התוכן בעברית). ב-posts צריכים להיות ${n} פריטים.\n`;
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';

    p += '=== המידע שלי ===\n';
    p += line('שם העסק', d.name) + line('תחום', d.field) + line('אזור', d.area)
       + line('מה מייחד את העסק', d.unique) + line('פרטי קשר', d.contact)
       + line('פרטי המבצע / האירוע / המוצר', d.details);
    return p;
  },

  renderResult(o, data) {
    const s = x => (typeof x === 'string' ? x.trim() : (typeof x === 'number' ? String(x) : ''));
    const arr = x => (Array.isArray(x) ? x.map(s).filter(Boolean) : []);
    const tag = t => (t.startsWith('#') ? t : '#' + t).replace(/\s+/g, '_');
    const posts = (Array.isArray(o.posts) ? o.posts : []).filter(p => p && typeof p === 'object');
    const month = data.mode === 'תוכנית חודשית';
    const ex = data._extra = data._extra || {};
    const save = () => saveData('posts', data);
    const dayName = dt => dt.toLocaleDateString('he-IL', { weekday: 'long' });
    const dateLabel = dt => dt.toLocaleDateString('he-IL', { day: 'numeric', month: 'numeric' });

    // כרטיס לכל פוסט
    const card = (p, i) => {
      const dt = postsParse(s(p.date));
      const script = (Array.isArray(p.script) ? p.script : []).filter(r => r && (s(r.say) || s(r.visual)));
      const tags = [...arr(p.hashtags_he), ...arr(p.hashtags_en)].map(tag);

      const sec = el('section', { 'data-key': 'post-' + i },
        s(p.hook) ? el('p', { class: 'post-hook' }, s(p.hook)) : null,
        script.length ? el('table', {},
          el('thead', {}, el('tr', {}, el('th', {}, 'שניות'), el('th', {}, 'מה רואים'), el('th', {}, 'מה אומרים / כתוב'))),
          el('tbody', {}, ...script.map(r => el('tr', {},
            el('td', { dir: 'ltr' }, s(r.time)), el('td', {}, s(r.visual)), el('td', {}, s(r.say)))))) : null,
        ...s(p.body).split(/\n+/).filter(Boolean).map(t => el('p', {}, t)),
        s(p.cta) ? el('p', { class: 'post-cta' }, s(p.cta)) : null,
        tags.length ? el('p', { class: 'post-tags' }, tags.join(' ')) : null);

      const status = el('span', { class: 'status' });
      const copy = async () => {
        let text = sec.innerText;
        sec.querySelectorAll('.empty-note').forEach(x => { text = text.replace(x.innerText, ''); });
        try { await navigator.clipboard.writeText(text.trim()); }
        catch (e) { const t = el('textarea'); t.value = text; document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
        status.textContent = 'הועתק ✓';
        setTimeout(() => { status.textContent = ''; }, 2000);
      };

      const meta = [s(p.goal), s(p.occasion)].filter(Boolean).join(' · ');
      return el('div', { class: 'post-card', id: 'post-' + i },
        el('div', { class: 'post-head' },
          el('div', {},
            el('strong', {}, month ? `פוסט ${i + 1}` : data.network || 'הפוסט'),
            dt ? el('span', { class: 'post-date' }, ` · ${dayName(dt)} ${dateLabel(dt)}`) : null,
            meta ? el('div', { class: 'post-meta' }, meta) : null),
          el('div', { class: 'no-print' },
            el('button', { type: 'button', class: 'btn small', onclick: copy }, '📋 העתק'), status)),
        sec,
        s(p.image_idea) ? el('section', { 'data-key': 'img-' + i, class: 'post-img' },
          el('p', {}, el('strong', {}, '📷 רעיון לתמונה: '), s(p.image_idea))) : null);
    };

    // תצוגת לוח שנה (רק בתוכנית חודשית עם תאריכים)
    const dated = posts.map((p, i) => ({ i, p, dt: postsParse(s(p.date)) })).filter(x => x.dt);
    let cal = null;
    if (month && dated.length) {
      const first = new Date(Math.min(...dated.map(x => x.dt)));
      const last = new Date(Math.max(...dated.map(x => x.dt)));
      const byDay = {};
      dated.forEach(x => { (byDay[postsISO(x.dt)] = byDay[postsISO(x.dt)] || []).push(x); });
      const evDay = {};
      IL_EVENTS.forEach(e => {
        const a = postsParse(e.d), b = postsParse(e.e || e.d);
        for (let t = new Date(a); t <= b; t.setDate(t.getDate() + 1)) evDay[postsISO(t)] = e.n;
      });
      const cur = new Date(first); cur.setDate(cur.getDate() - cur.getDay()); // מתחילים ביום ראשון
      const end = new Date(last); end.setDate(end.getDate() + (6 - end.getDay()));
      const grid = el('div', { class: 'cal-grid' },
        ...['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ש'].map(x => el('div', { class: 'cal-dow' }, x)));
      for (; cur <= end; cur.setDate(cur.getDate() + 1)) {
        const key = postsISO(cur);
        const items = byDay[key] || [];
        grid.append(el('div', { class: 'cal-cell' + (items.length ? ' has' : '') + (cur.getDay() === 6 ? ' sat' : '') },
          el('div', { class: 'cal-num' }, cur.getDate() === 1 || key === postsISO(first) ? dateLabel(cur) : String(cur.getDate())),
          evDay[key] ? el('div', { class: 'cal-ev' }, evDay[key]) : null,
          ...items.map(x => el('a', { class: 'cal-post', href: '#post-' + x.i },
            `${x.i + 1}. ${s(x.p.hook) || s(x.p.goal) || 'פוסט'}`))));
      }
      cal = el('div', { class: 'cal' }, grid);
    }

    const view = ex.view || 'cal';
    const setView = vw => { ex.view = vw; save(); location.reload(); };
    const switcher = cal ? el('div', { class: 'view-switch no-print' },
      el('button', { type: 'button', class: 'btn small' + (view === 'cal' ? '' : ' secondary'), onclick: () => setView('cal') }, '📅 לוח שנה + רשימה'),
      el('button', { type: 'button', class: 'btn small' + (view === 'list' ? '' : ' secondary'), onclick: () => setView('list') }, '📃 רשימה בלבד')) : null;

    const tips = arr(o.tips);
    const wa = /וואטסאפ/.test(data.cta || '') || data.network === 'סטטוס וואטסאפ';

    return el('div', { dir: 'rtl', lang: 'he' },
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, month ? 'תוכנית תוכן לחודש' : 'הפוסט שלי'),
        el('div', { class: 'cv-title' }, [s(data.name), data.network].filter(Boolean).join(' · ')),
        el('div', { class: 'cv-contact' }, month ? `${posts.length} פוסטים` + (dated.length ? ` · ${dateLabel(dated[0].dt)}–${dateLabel(dated[dated.length - 1].dt)}` : '') : 'מוכן להעתקה')),
      switcher,
      cal && view === 'cal' ? cal : null,
      ...posts.map(card),
      tips.length ? el('section', { 'data-key': 'tips' }, el('h3', {}, 'טיפים'), el('ul', {}, ...tips.map(t => el('li', {}, t)))) : null,
      el('div', { class: 'next-tools no-print' },
        el('h3', {}, 'עוד כלים לעסק:'),
        wa ? el('a', { class: 'btn secondary', href: '/whatsapp-qr/' }, '💬 QR לוואטסאפ') : null, ' ',
        el('a', { class: 'btn secondary', href: '/card/' }, '🪪 כרטיס ביקור דיגיטלי')),
      el('p', { class: 'disclaimer' }, 'התוכן נוצר בעזרת בינה מלאכותית. קראו ובדקו לפני פרסום, במיוחד מחירים, תאריכים ופרטי מבצעים. תאריכי החגים לפי לוח השנה, ייתכנו הבדלים קטנים.'));
  }
};

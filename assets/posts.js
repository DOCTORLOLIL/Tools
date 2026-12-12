/* מחולל פוסטים לרשתות חברתיות – הגדרות השאלון, הפרומפט והתבנית */

// רשימת החגים והפונקציות לתאריכים נמצאות ב-/assets/holidays.js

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
            el('button', { type: 'button', class: 'btn small', onclick: copy }, '📋 העתק'), status,
            IL_EVENTS.some(e => e.sign && s(p.occasion).includes(e.n))
              ? el('div', {}, el('a', { class: 'link', href: '/sign/?h=' + encodeURIComponent(s(p.occasion)) }, '🪧 שלט "סגור לחג"'))
              : null)),
        sec,
        s(p.image_idea) ? el('section', { 'data-key': 'img-' + i, class: 'post-img' },
          el('p', {}, el('strong', {}, '📷 רעיון לתמונה: '), el('span', { class: 'img-text' }, s(p.image_idea)))) : null,
        s(p.image_idea) ? el('div', { class: 'no-print img-copy' }, copyButton(() => {
          const t = document.querySelector(`[data-key="img-${i}"] .img-text`);
          return (t ? t.textContent : s(p.image_idea)).trim();
        }, '📋 העתק רעיון לתמונה')) : null,
        month ? el('p', { class: 'print-only post-link' }, '🔗 לפתיחה באתר עם כפתורי העתקה: ',
          el('a', { class: 'day-link', 'data-i': i, href: '/posts/' }, 'פתח את הפוסט')) : null);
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

    // ייצוא התוכנית: יומן, מייל ו-PDF (רק בתוכנית חודשית)
    let exportBox = null;
    if (month && posts.length && typeof postsNorm === 'function') {
      const norm = posts.map(postsNorm);
      const planId = postsPlanId(norm);
      // מילוי הקישורים לכל פוסט (לגרסת ה-PDF)
      setTimeout(async () => {
        for (const a of document.querySelectorAll('a.day-link')) {
          const link = await postsDayLink(data, norm, +a.dataset.i, planId);
          a.href = link; a.textContent = 'פוסט ' + (+a.dataset.i + 1) + ' באתר';
        }
      }, 0);
      const hour = el('select', {}, ...['08:00', '09:00', '10:00', '12:00', '14:00', '17:00', '18:00', '19:00', '20:00', '21:00']
        .map(h => el('option', { value: h }, h)));
      hour.value = ex.hour || '19:00';
      hour.addEventListener('change', () => { ex.hour = hour.value; save(); });
      const st = el('span', { class: 'status' });
      const mail = el('input', { type: 'email', dir: 'ltr', placeholder: 'name@example.com', autocomplete: 'email' });
      const mailSt = el('p', { class: 'status' });
      const sendBtn = el('button', { type: 'button', class: 'btn' }, '✉️ שלח');
      sendBtn.addEventListener('click', async () => {
        const to = mail.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) { mailSt.textContent = 'כתובת המייל לא תקינה.'; return; }
        sendBtn.disabled = true; mailSt.textContent = 'שולח...';
        try {
          await postsSendMail(to, data, norm, hour.value);
          mailSt.textContent = '✓ נשלח! בדוק את תיבת הדואר (וגם בספאם, ליתר ביטחון).';
          mail.value = '';
        } catch (e) {
          mailSt.textContent = e.message === 'limit'
            ? 'הגעת למספר השליחות המקסימלי להיום. אפשר להוריד את קובץ היומן וה-PDF.'
            : 'השליחה לא הצליחה. נסה שוב בעוד רגע, או הורד את קובץ היומן וה-PDF.';
        }
        sendBtn.disabled = false;
      });
      exportBox = el('div', { class: 'export-box no-print' },
        el('h3', {}, '📤 קח את התוכנית איתך'),
        el('p', { class: 'hint' }, 'לא צריך להשאיר את הדפדפן פתוח. בחר שעת פרסום, ואז הוסף ליומן או שלח למייל.'),
        el('label', {}, 'שעת פרסום: ', hour),
        el('div', { class: 'export-row' },
          el('div', { class: 'export-opt' },
            el('strong', {}, '📅 תזכורת ביומן'),
            el('p', { class: 'hint' }, 'אירוע לכל פוסט, עם תזכורת, הטקסט המלא וקישור להעתקה. מתאים ל-Google, לאייפון ול-Outlook.'),
            el('button', { type: 'button', class: 'btn', onclick: async () => {
              postsDownload('תוכנית-פוסטים.ics', await postsICS(data, norm, hour.value), 'text/calendar;charset=utf-8');
              st.textContent = '✓ הקובץ ירד. פתח אותו כדי להוסיף ליומן.';
            } }, 'הוסף ליומן'), st),
          el('div', { class: 'export-opt' },
            el('strong', {}, '✉️ שליחה למייל'),
            el('p', { class: 'hint' }, 'כל הפוסטים במייל אחד, מוכנים להעתקה, וקובץ היומן מצורף. את המייל אנחנו לא שומרים.'),
            el('div', { class: 'mail-row' }, mail, sendBtn), mailSt),
          el('div', { class: 'export-opt' },
            el('strong', {}, '🖨️ PDF'),
            el('p', { class: 'hint' }, 'לוח תוכן להדפסה או לשמירה, עם קישור לכל פוסט.'),
            el('button', { type: 'button', class: 'btn secondary', onclick: () => window.print() }, 'הורד PDF'))));
    }

    const tips = arr(o.tips);
    const wa = /וואטסאפ/.test(data.cta || '') || data.network === 'סטטוס וואטסאפ';

    return el('div', { dir: 'rtl', lang: 'he' },
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, month ? 'תוכנית תוכן לחודש' : 'הפוסט שלי'),
        el('div', { class: 'cv-title' }, [s(data.name), data.network].filter(Boolean).join(' · ')),
        el('div', { class: 'cv-contact' }, month ? `${posts.length} פוסטים` + (dated.length ? ` · ${dateLabel(dated[0].dt)}–${dateLabel(dated[dated.length - 1].dt)}` : '') : 'מוכן להעתקה')),
      exportBox,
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

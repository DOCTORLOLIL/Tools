/* מחולל שמות לעסק – הגדרות השאלון, הפרומפט והתבנית
   מועדפים ושמות נוספים נשמרים ב-data._extra (רק בדפדפן) */

const VIBES = ['רציני ומקצועי', 'שובב', 'יוקרתי', 'משפחתי', 'טכנולוגי', 'מקומי'];

// כתובות חיפוש דומיין
function domainSearchUrl(domain) {
  const d = encodeURIComponent(domain.trim().toLowerCase());
  return /\.com$/i.test(domain)
    ? 'https://www.namecheap.com/domains/registration/results/?domain=' + d
    : 'https://www.godaddy.com/domainsearch/find?domainToCheck=' + d;
}

const businessNameConfig = {
  id: 'business-name',
  resultLabel: 'הצג את השמות',
  resultTitle: 'שמות לעסק שלי',
  page: '/business-name/',
  steps: [
    {
      title: 'העסק',
      fields: [
        { id: 'what', label: 'מה העסק עושה? במשפט אחד', type: 'textarea', rows: 2, required: true,
          placeholder: 'למשל: מאפייה ביתית שמוכרת עוגות מעוצבות לאירועים' },
        { id: 'field', label: 'תחום', type: 'select',
          options: ['', 'מזון ומסעדנות', 'יופי וטיפוח', 'בריאות וכושר', 'שיפוצים ובנייה', 'חינוך והדרכה',
            'טכנולוגיה ומחשבים', 'אופנה', 'צילום ועיצוב', 'אירועים', 'שירותים מקצועיים (עו"ד, ראיית חשבון וכו\')',
            'רכב', 'נדל"ן', 'חנות / קמעונאות', 'ילדים ומשפחה', 'בעלי חיים', 'אחר']
            .map(x => ({ value: x, label: x || 'בחר…' })) },
        { id: 'fieldOther', label: 'אם בחרת "אחר", איזה תחום?' },
        { id: 'audience', label: 'מי קהל היעד?', placeholder: 'למשל: משפחות צעירות, בעלי עסקים קטנים' }
      ]
    },
    {
      title: 'אופי ושפה',
      fields: [
        { id: 'vibe', label: 'איזה אופי לשם?', type: 'select',
          options: VIBES.map(x => ({ value: x, label: x })) },
        { id: 'lang', label: 'באיזו שפה?', type: 'select',
          options: ['עברית', 'אנגלית', 'משחק מילים בעברית ובאנגלית'].map(x => ({ value: x, label: x })) },
        { id: 'length', label: 'אורך מועדף', type: 'select',
          options: ['לא משנה', 'מילה אחת קצרה', 'שתיים–שלוש מילים'].map(x => ({ value: x, label: x })) }
      ]
    },
    {
      title: 'מילים, מקום ומתחרים',
      intro: 'הכול כאן לא חובה.',
      fields: [
        { id: 'mustWords', label: 'מילים שחייבות להופיע', placeholder: 'למשל: שם משפחה, "בית"' },
        { id: 'banWords', label: 'מילים אסורות' },
        { id: 'city', label: 'אזור או עיר (אם השם מקומי)', placeholder: 'למשל: אופקים, הנגב' },
        { id: 'competitors', label: 'שמות של מתחרים, כדי להתרחק מהם', type: 'textarea', rows: 2 }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const line = (k, x) => v(x) ? `${k}: ${v(x)}\n` : '';
    const field = d.field === 'אחר' ? v(d.fieldOther) : v(d.field);
    const schema = { names: [{ name: '', meaning: '', slogan: '', domain: '' }] };

    let p = '';
    p += 'אתה מומחה למיתוג ולשמות לעסקים קטנים בישראל.\n';
    p += 'הצע לי 15–20 שמות לעסק, לפי המידע שלמטה.\n\n';
    p += 'כללים:\n';
    p += '- שמות קליטים, קלים להגייה ולזכירה, ושלא נשמעים מוזר בעברית.\n';
    p += '- גוון: חלק מהשמות פשוטים וברורים, חלק יצירתיים יותר.\n';
    p += '- אל תציע שמות שדומים לשמות המתחרים או לשמות של מותגים מוכרים.\n';
    p += '- meaning: הסבר קצר (משפט אחד) למה השם מתאים.\n';
    p += '- slogan: סלוגן קצר בעברית.\n';
    p += '- domain: רעיון לכתובת אתר באותיות לטיניות, עם ‎.co.il או ‎.com (למשל: example.co.il).\n';
    p += '\nפורמט התשובה:\n';
    p += 'החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית, התוכן בעברית):\n';
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';

    p += '=== המידע שלי ===\n';
    p += line('מה העסק עושה', d.what) + line('תחום', field) + line('קהל יעד', d.audience);
    p += line('אופי', d.vibe) + line('שפה', d.lang) + line('אורך מועדף', d.length);
    p += line('מילים שחייבות להופיע', d.mustWords) + line('מילים אסורות', d.banWords);
    p += line('אזור / עיר', d.city) + line('מתחרים (להתרחק מהם)', d.competitors);
    return p;
  },

  // פרומפט המשך: עוד שמות בסגנון המועדפים
  buildMorePrompt(d, all, favs) {
    const schema = { names: [{ name: '', meaning: '', slogan: '', domain: '' }] };
    let p = 'המשך לשיחה על שמות לעסק שלי.\n';
    if (v0(d.what)) p += `העסק: ${v0(d.what)}\n`;
    p += '\nאלה השמות שהכי אהבתי:\n' + favs.map(n => '- ' + n).join('\n') + '\n';
    p += '\nתן לי עוד 10–15 שמות חדשים באותו סגנון ובאותה רוח.\n';
    p += 'אל תחזור על אף אחד מהשמות שכבר הוצעו:\n' + all.join(', ') + '\n';
    p += '\nהחזר JSON בלבד, בתוך בלוק קוד אחד, באותו מבנה:\n';
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n';
    return p;
  },

  renderResult(b, data) {
    const s = x => (typeof x === 'string' ? x.trim() : '');
    const ex = data._extra = data._extra || {};
    ex.favs = ex.favs || [];
    ex.more = ex.more || [];
    const save = () => saveData('business-name', data);

    const clean = list => (Array.isArray(list) ? list : [])
      .filter(n => n && s(n.name))
      .map(n => ({ name: s(n.name), meaning: s(n.meaning), slogan: s(n.slogan), domain: s(n.domain) }));
    // השמות המקוריים + שמות נוספים, בלי כפילויות
    const seen = new Set();
    const names = [...clean(b.names), ...clean(ex.more)].filter(n => !seen.has(n.name) && seen.add(n.name));

    const card = n => {
      const star = el('button', { type: 'button', class: 'star no-print', title: 'מועדף' });
      const paint = () => {
        const on = ex.favs.includes(n.name);
        star.textContent = on ? '★' : '☆';
        star.classList.toggle('on', on);
        box.classList.toggle('fav', on);
      };
      star.addEventListener('click', () => {
        const i = ex.favs.indexOf(n.name);
        if (i < 0) ex.favs.push(n.name); else ex.favs.splice(i, 1);
        save(); paint(); updateMore();
      });
      const domains = n.domain.split(/[\s,/|]+/).filter(x => /^[a-z0-9-]+(\.[a-z]+)+$/i.test(x));
      const box = el('div', { class: 'name-card' },
        el('div', { class: 'name-row' }, el('h3', {}, n.name), star),
        n.meaning ? el('p', {}, n.meaning) : null,
        n.slogan ? el('p', { class: 'slogan' }, '"' + n.slogan + '"') : null,
        domains.length ? el('div', { class: 'domain-row' },
          ...domains.map(dm => el('span', { class: 'domain' },
            el('span', { dir: 'ltr' }, dm), ' ',
            el('a', { class: 'link no-print', href: domainSearchUrl(dm), target: '_blank', rel: 'noopener' }, 'בדוק דומיין')))) : null);
      paint();
      return box;
    };

    // אזור "עוד שמות בסגנון המועדפים"
    const moreBox = el('div', { class: 'more-box no-print' });
    function updateMore() {
      moreBox.innerHTML = '';
      moreBox.append(el('h3', {}, 'רוצה עוד שמות?'));
      if (!ex.favs.length) {
        moreBox.append(el('p', { class: 'hint' }, 'סמן ☆ ליד השמות שאהבת, ואז תוכל לבקש עוד שמות באותו סגנון.'));
        return;
      }
      const text = businessNameConfig.buildMorePrompt(data, names.map(n => n.name), ex.favs);
      const ta = el('textarea', { class: 'prompt', rows: 6, readonly: '' });
      ta.value = text;
      const status = el('span', { class: 'status' });
      const ans = el('textarea', { rows: 5, placeholder: 'הדבק כאן את התשובה עם השמות החדשים' });
      const err = el('p', { class: 'error' });
      moreBox.append(
        el('p', {}, '1. העתק את הפרומפט והדבק אותו באותה שיחה ב-ChatGPT או Claude:'),
        ta,
        el('div', {}, el('button', { type: 'button', class: 'btn', onclick: async () => {
          try { await navigator.clipboard.writeText(text); } catch (e) { ta.select(); document.execCommand('copy'); }
          status.textContent = 'הועתק ✓';
        } }, 'קיבלתי שמות, תן לי עוד בסגנון של המועדפים'), status),
        el('p', {}, '2. הדבק כאן את התשובה:'),
        ans, err,
        el('button', { type: 'button', class: 'btn', onclick: () => {
          let j;
          try { j = extractJSON(ans.value); } catch (e) { j = null; }
          const added = j ? clean(j.names) : [];
          if (!added.length) { err.textContent = 'לא הצלחתי לקרוא שמות מהתשובה. ודא שהעתקת את כל התשובה, כולל הסוגריים { }.'; return; }
          ex.more.push(...added);
          save();
          location.reload();
        } }, 'הוסף את השמות החדשים'));
    }
    updateMore();

    return el('div', { dir: 'rtl', lang: 'he' },
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, 'שמות לעסק'),
        el('div', { class: 'cv-contact' }, names.length + ' הצעות · סמן ☆ את השמות שאהבת')),
      el('div', { class: 'name-grid' }, ...names.map(card)),
      moreBox,
      el('div', { class: 'next-tools no-print' },
        el('h3', {}, 'מצאת שם? הצעד הבא:'),
        el('a', { class: 'btn secondary', href: '/plan/' }, '📊 תכנית עסקית'), ' ',
        el('a', { class: 'btn secondary', href: '/card/' }, '🪪 כרטיס ביקור דיגיטלי')),
      el('p', { class: 'disclaimer' }, 'השמות נוצרו בעזרת בינה מלאכותית. לפני שבוחרים שם, כדאי לבדוק ברשם החברות וברשם סימני המסחר שהוא לא תפוס, ולוודא שהדומיין פנוי.'));
  }
};

function v0(x) { return (x || '').trim(); }

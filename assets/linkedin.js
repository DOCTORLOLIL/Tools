/* מחולל פרופיל לינקדאין – כותרת ו-About לפי קורות החיים
   משתמש בקורות החיים שמולאו ב-/cv (אם יש בדפדפן), או בטקסט שהמשתמש מדביק */

// מה יש לנו מקורות החיים
function linkedinCvSource() {
  const cv = loadData('cv');
  try { if (cv._answer) return { kind: 'json', text: JSON.stringify(extractJSON(cv._answer), null, 1), target: cv.target }; } catch (e) {}
  if (cv.fullName && typeof cvConfig !== 'undefined') {
    const full = cvConfig.buildPrompt(cv);
    const i = full.indexOf('=== המידע שלי ===');
    return { kind: 'raw', text: i >= 0 ? full.slice(i + 17).trim() : '', target: cv.target };
  }
  return null;
}

const LI_SRC = linkedinCvSource();

const linkedinConfig = {
  id: 'linkedin',
  resultLabel: 'הצג את הפרופיל',
  resultTitle: 'פרופיל הלינקדאין שלי',
  page: '/linkedin/',
  steps: [
    {
      title: 'קורות החיים',
      intro: LI_SRC
        ? '✓ מצאנו קורות חיים שמילאת במחולל קורות החיים, ונשתמש בהם. אפשר להוסיף כאן עוד פרטים.'
        : 'עדיין לא מילאת את מחולל קורות החיים. הדבק כאן את קורות החיים שלך, או מלא קודם את מחולל קורות החיים.',
      fields: [
        { id: 'cvText', label: LI_SRC ? 'עוד פרטים (לא חובה)' : 'הדבק כאן את קורות החיים שלך',
          type: 'textarea', rows: LI_SRC ? 3 : 8, required: !LI_SRC },
        { id: 'lang', label: 'באיזו שפה לכתוב את הפרופיל?', type: 'select',
          options: [{ value: 'he', label: 'עברית' }, { value: 'en', label: 'אנגלית' }] }
      ]
    },
    {
      title: 'המטרה',
      fields: [
        { id: 'target', label: 'איזה תפקיד או תחום אתה מחפש?', required: true,
          placeholder: (LI_SRC && LI_SRC.target) || 'למשל: מנהל פרויקטים, רכזת גיוס' },
        { id: 'tone', label: 'איזה סגנון?', type: 'select',
          options: ['מקצועי ועניני', 'חם ואישי', 'נועז ובולט'].map(x => ({ value: x, label: x })) },
        { id: 'highlight', label: 'מה הכי חשוב להדגיש?', type: 'textarea', rows: 2,
          placeholder: 'למשל: ניסיון בניהול צוות, מעבר קריירה להייטק' },
        { id: 'keywords', label: 'מילות מפתח שמגייסים מחפשים (לא חובה)', placeholder: 'למשל: Excel, ניהול לקוחות, SQL' },
        { id: 'cta', label: 'איך לפנות אליך? (לסוף ה-About)', placeholder: 'למשל: בהודעה בלינקדאין, או במייל' }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const en = d.lang === 'en';
    const langName = en ? 'אנגלית' : 'עברית';
    const line = (k, x) => v(x) ? `${k}: ${v(x)}\n` : '';
    const src = linkedinCvSource();
    const schema = { headlines: ['', '', '', '', ''], about: '', skills: [''], tips: [''] };

    let p = '';
    p += 'אתה מומחה לבניית פרופילים בלינקדאין ומכיר היטב את שוק העבודה בישראל.\n';
    p += `כתוב לי כותרת (Headline) ו-About ללינקדאין ב${langName}, לפי קורות החיים שלמטה.\n\n`;
    p += 'כללים:\n';
    p += `- התאם לתפקיד: ${v(d.target)}. סגנון: ${v(d.tone)}.\n`;
    p += '- headlines: 5 אפשרויות שונות לכותרת, כל אחת עד 220 תווים. שלב תפקיד, תחום ומה אני מביא.\n';
    p += '- about: עד 2,000 תווים, בגוף ראשון. שתי השורות הראשונות חייבות למשוך לקרוא הלאה.\n';
    p += '  אחר כך: מה אני עושה, הישגים עם מספרים אם יש, מה אני מחפש, ובסוף משפט שמזמין לפנות אליי.\n';
    p += '  פסקאות קצרות, מופרדות בשורה ריקה. בלי האשטגים.\n';
    p += '- skills: 5–10 כישורים להוסיף לפרופיל, כפי שהם מופיעים בלינקדאין.\n';
    p += '- tips: 3 טיפים קצרים לשיפור הפרופיל.\n';
    p += '- אל תמציא שום מידע שלא נתתי.\n';
    p += '\nפורמט התשובה:\n';
    p += `החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית, התוכן ב${langName}). ירידת שורה בתוך about תיכתב כ-\\n.\n`;
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';

    p += '=== קורות החיים שלי ===\n';
    if (src) p += src.text + '\n';
    if (v(d.cvText)) p += (src ? '\nעוד פרטים:\n' : '') + v(d.cvText) + '\n';
    p += '\n=== מה חשוב לי ===\n';
    p += line('להדגיש', d.highlight) + line('מילות מפתח', d.keywords) + line('איך לפנות אליי', d.cta);
    return p;
  },

  renderResult(b, d) {
    const s = x => (typeof x === 'string' ? x.trim() : '');
    const arr = x => (Array.isArray(x) ? x.map(s).filter(Boolean) : []);
    const en = d.lang === 'en';
    const dir = en ? 'ltr' : 'rtl';

    const copyBtn = (getText, label) => {
      const st = el('span', { class: 'status' });
      return el('span', { class: 'no-print' },
        el('button', { type: 'button', class: 'btn secondary small', onclick: async () => {
          const t = getText();
          try { await navigator.clipboard.writeText(t); }
          catch (e) { const ta = el('textarea'); ta.value = t; document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
          st.textContent = 'הועתק ✓';
          setTimeout(() => { st.textContent = ''; }, 2000);
        } }, label || 'העתק'), st);
    };
    const count = (t, max) => el('span', { class: 'char-count' + (t.length > max ? ' over' : '') }, t.length + ' / ' + max + ' תווים');

    // כותרות – לבחירה (לא לעריכה)
    const heads = arr(b.headlines);
    const headBox = el('div', { class: 'li-block' },
      el('h3', {}, 'כותרת (Headline) – בחר אחת'),
      ...heads.map(h => el('div', { class: 'li-head' },
        el('p', { dir }, h),
        el('div', { class: 'li-meta' }, count(h, 220), copyBtn(() => h)))));

    // About – ניתן לעריכה; ההעתקה לוקחת את הטקסט העדכני מהדף
    const aboutText = () => {
      const sec = document.querySelector('[data-key="about"]');
      if (!sec) return s(b.about);
      const c = sec.cloneNode(true);
      c.querySelectorAll('h3, .empty-note').forEach(x => x.remove());
      return [...c.querySelectorAll('p')].map(p => p.innerText.trim()).filter(Boolean).join('\n\n') || c.innerText.trim();
    };
    const paras = s(b.about).split(/\n\s*\n|\n/).map(x => x.trim()).filter(Boolean);

    return el('div', { dir: 'rtl', lang: 'he' },
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, 'פרופיל לינקדאין'),
        el('div', { class: 'cv-contact' }, 'מעתיקים כל חלק ומדביקים בפרופיל בלינקדאין')),
      heads.length ? headBox : null,
      el('section', { 'data-key': 'about', class: 'li-about', dir },
        el('h3', { dir: 'rtl' }, 'About (אודות)'),
        ...paras.map(x => el('p', {}, x))),
      el('div', { class: 'li-meta' }, count(paras.join('\n\n'), 2600), copyBtn(aboutText, 'העתק את ה-About')),
      el('section', { 'data-key': 'skills' },
        el('h3', {}, 'כישורים להוסיף לפרופיל'),
        arr(b.skills).length ? el('p', { dir }, arr(b.skills).join(' · ')) : null),
      el('section', { 'data-key': 'tips', class: 'no-print' },
        el('h3', {}, 'טיפים'),
        arr(b.tips).length ? el('ul', {}, ...arr(b.tips).map(t => el('li', {}, t))) : null),
      el('p', { class: 'disclaimer' }, 'הטקסט נוצר בעזרת בינה מלאכותית. קרא אותו ובדוק שכל הפרטים נכונים לפני שאתה מפרסם.'));
  }
};

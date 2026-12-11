/* מחולל תקנון ומדיניות פרטיות לאתר של עסק – שאלון, פרומפט ותבנית.
   זו טיוטה בלבד ולא ייעוץ משפטי. */

function importBizToTerms(d) {
  if (typeof bizLoad !== 'function') return '';
  const b = bizLoad();
  if (!b.name) return '';
  const map = { bizName: b.name, idType: b.idType, idNum: b.idNum, address: b.address, email: b.email, phone: b.phone, site: b.web };
  for (const k in map) if (map[k] && !d[k]) d[k] = map[k];
  return 'יובא ✓';
}

const termsConfig = {
  id: 'terms',
  resultLabel: 'הצג את המסמכים',
  resultTitle: 'תקנון ומדיניות פרטיות',
  page: '/terms/',
  steps: [
    {
      title: 'העסק',
      intro: 'הפרטים האלה יופיעו במסמכים כפרטי ההתקשרות של העסק.',
      action: {
        label: '⬇ ייבא את פרטי העסק שלי',
        show: () => typeof bizLoad === 'function' && !!bizLoad().name,
        run: importBizToTerms
      },
      fields: [
        { id: 'bizName', label: 'שם העסק', required: true },
        { id: 'idType', label: 'סוג עוסק', type: 'select', options: [
          { value: 'עוסק פטור', label: 'עוסק פטור' }, { value: 'עוסק מורשה', label: 'עוסק מורשה' },
          { value: 'חברה בע"מ', label: 'חברה בע"מ' }, { value: 'עמותה', label: 'עמותה' }] },
        { id: 'idNum', label: 'מספר עוסק / ח.פ.', dir: 'ltr' },
        { id: 'address', label: 'כתובת' },
        { id: 'email', label: 'מייל לפניות', required: true, dir: 'ltr' },
        { id: 'phone', label: 'טלפון', dir: 'ltr' },
        { id: 'site', label: 'כתובת האתר', dir: 'ltr', placeholder: 'למשל: www.my-shop.co.il' }
      ]
    },
    {
      title: 'האתר',
      fields: [
        { id: 'docs', label: 'אילו מסמכים?', type: 'select', options: [
          { value: 'both', label: 'תקנון ומדיניות פרטיות' },
          { value: 'terms', label: 'רק תקנון (תנאי שימוש)' },
          { value: 'privacy', label: 'רק מדיניות פרטיות' }] },
        { id: 'access', label: 'להוסיף גם טיוטת הצהרת נגישות?', type: 'select', options: [
          { value: 'לא', label: 'לא' }, { value: 'כן', label: 'כן' }] },
        { id: 'siteType', label: 'מה סוג האתר?', type: 'select', options: [
          { value: 'אתר תדמית (מידע ויצירת קשר)', label: 'אתר תדמית (מידע ויצירת קשר)' },
          { value: 'חנות אונליין', label: 'חנות אונליין' },
          { value: 'הזמנת שירותים או תורים', label: 'הזמנת שירותים או תורים' },
          { value: 'קורסים או תוכן דיגיטלי בתשלום', label: 'קורסים או תוכן דיגיטלי בתשלום' },
          { value: 'בלוג או אתר תוכן', label: 'בלוג או אתר תוכן' }] },
        { id: 'what', label: 'מה העסק מוכר או נותן?', type: 'textarea', rows: 3, required: true,
          placeholder: 'למשל: עוגות בהזמנה אישית, משלוחים באזור באר שבע' },
        { id: 'ages', label: 'למי מיועד האתר?', type: 'select', options: [
          { value: 'מגיל 18 ומעלה', label: 'מגיל 18 ומעלה' },
          { value: 'לכל הגילים', label: 'לכל הגילים' },
          { value: 'גם לילדים ובני נוער', label: 'גם לילדים ובני נוער' }] }
      ]
    },
    {
      title: 'מכירות ומשלוחים',
      intro: 'אם האתר לא מוכר כלום, אפשר לדלג (השאר "לא").',
      fields: [
        { id: 'sells', label: 'אפשר לקנות או להזמין דרך האתר?', type: 'select', options: [
          { value: 'לא', label: 'לא' }, { value: 'כן', label: 'כן' }] },
        { id: 'payment', label: 'אמצעי תשלום', placeholder: 'למשל: כרטיס אשראי דרך משולם, ביט, העברה בנקאית' },
        { id: 'shipping', label: 'משלוחים ואיסוף', type: 'textarea', rows: 2,
          placeholder: 'למשל: משלוח עד 5 ימי עסקים, 30 ₪, חינם מעל 300 ₪. אפשר איסוף עצמי.' },
        { id: 'cancel', label: 'ביטולים והחזרות', type: 'select', options: [
          { value: 'לפי החוק', label: 'לפי מה שקובע החוק (ברירת מחדל)' },
          { value: 'מקל', label: 'מדיניות מקלה יותר מהחוק (פרט למטה)' }] },
        { id: 'cancelNotes', label: 'פרטים על ביטולים, החזרות או מוצרים שאי אפשר להחזיר', type: 'textarea', rows: 2,
          placeholder: 'למשל: מוצרים בהתאמה אישית ומזון לא ניתנים להחזרה' }
      ]
    },
    {
      title: 'פרטיות',
      fields: [
        { id: 'collect', label: 'איזה מידע האתר אוסף?', type: 'textarea', rows: 2,
          placeholder: 'למשל: שם, טלפון ומייל בטופס יצירת קשר; כתובת למשלוח' },
        { id: 'accounts', label: 'יש באתר הרשמה וחשבון משתמש?', type: 'select', options: [
          { value: 'לא', label: 'לא' }, { value: 'כן', label: 'כן' }] },
        { id: 'newsletter', label: 'שולחים דיוור או הודעות שיווקיות?', type: 'select', options: [
          { value: 'לא', label: 'לא' }, { value: 'כן', label: 'כן, רק למי שאישר' }] },
        { id: 'tracking', label: 'כלי מדידה ופרסום באתר', type: 'select', options: [
          { value: 'אין', label: 'אין / לא יודע' },
          { value: 'Google Analytics', label: 'Google Analytics' },
          { value: 'Google Analytics ופיקסל של פייסבוק/מטא', label: 'Google Analytics + פיקסל מטא' }] },
        { id: 'vendors', label: 'שירותים חיצוניים שמקבלים מידע (לא חובה)', type: 'textarea', rows: 2,
          placeholder: 'למשל: Wix (אחסון), משולם (סליקה), Mailchimp (דיוור)' },
        { id: 'court', label: 'עיר לסמכות שיפוט (לא חובה)', placeholder: 'למשל: באר שבע' }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const line = (k, x) => v(x) ? `${k}: ${v(x)}\n` : '';
    const wantTerms = d.docs !== 'privacy', wantPriv = d.docs !== 'terms', wantAcc = d.access === 'כן';
    const sec = [{ title: '', paragraphs: [''] }];
    const schema = {};
    if (wantTerms) schema.terms = sec;
    if (wantPriv) schema.privacy = sec;
    if (wantAcc) schema.accessibility = sec;
    schema.to_complete = [''];

    const docsHe = [wantTerms && 'תקנון ותנאי שימוש (terms)', wantPriv && 'מדיניות פרטיות (privacy)', wantAcc && 'טיוטת הצהרת נגישות (accessibility)'].filter(Boolean).join(', ');
    let p = '';
    p += 'אתה עורך דין ישראלי שמתמחה באתרי אינטרנט של עסקים קטנים.\n';
    p += `נסח עבורי בעברית טיוטה של: ${docsHe}, לפי המידע שלמטה.\n\n`;
    p += 'כללים:\n';
    p += '- כתוב בשפה ברורה ופשוטה, לא משפטית מדי, בפנייה ניטרלית ("המשתמש", "הלקוח").\n';
    p += '- התאם את המסמכים לדין הישראלי, ובפרט: חוק הגנת הצרכן (כולל ביטול עסקה ברכישה מרחוק), חוק הגנת הפרטיות ותקנותיו בנוסחם העדכני, וחוק התקשורת לגבי דיוור פרסומי.\n';
    p += '- אל תמציא עובדות על העסק. כשחסר פרט, כתוב [להשלים] במקומו והוסף אותו לרשימה to_complete.\n';
    p += '- אל תכתוב סעיפים שלא רלוונטיים לאתר (למשל משלוחים באתר שלא מוכר).\n';
    if (wantTerms) p += '- בתקנון: הגדרות, שימוש באתר, ' + (d.sells === 'כן' ? 'הזמנות ותשלום, משלוחים, ביטולים והחזרות, ' : '') + 'קניין רוחני, אחריות והגבלתה, שינויים בתקנון, סמכות שיפוט, יצירת קשר.\n';
    if (wantPriv) p += '- במדיניות הפרטיות: איזה מידע נאסף ואיך, למה משתמשים בו, עם מי משתפים, עוגיות וכלי מדידה, אבטחת מידע, זכויות המשתמש (עיון, תיקון, מחיקה, הסרה מדיוור), שמירת המידע, יצירת קשר.\n';
    if (wantAcc) p += '- בהצהרת הנגישות: תבנית בסיסית עם [להשלים] במקום כל מה שדורש בדיקה בפועל (רמת התאמה, תאריך בדיקה, רכז נגישות). אל תצהיר שהאתר נגיש אם זה לא נאמר.\n';
    p += '- כל מסמך מחולק לסעיפים: title = כותרת הסעיף, paragraphs = פסקאות קצרות.\n';
    p += '\nפורמט התשובה:\n';
    p += 'החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית, התוכן בעברית).\n';
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';

    p += '=== המידע שלי ===\n';
    p += line('שם העסק', d.bizName) + line('סוג עוסק', d.idType) + line('מספר עוסק / ח.פ.', d.idNum)
       + line('כתובת', d.address) + line('מייל', d.email) + line('טלפון', d.phone) + line('כתובת האתר', d.site)
       + line('סוג האתר', d.siteType) + line('מה העסק מוכר', d.what) + line('קהל', d.ages)
       + line('מכירה או הזמנה דרך האתר', d.sells);
    if (d.sells === 'כן') {
      p += line('אמצעי תשלום', d.payment) + line('משלוחים ואיסוף', d.shipping)
         + line('ביטולים', d.cancel === 'מקל' ? 'מדיניות מקלה יותר מהחוק' : 'לפי החוק') + line('פרטים על ביטולים והחזרות', d.cancelNotes);
    }
    p += line('מידע שנאסף', d.collect) + line('חשבון משתמש', d.accounts) + line('דיוור שיווקי', d.newsletter)
       + line('כלי מדידה ופרסום', d.tracking) + line('שירותים חיצוניים', d.vendors) + line('סמכות שיפוט', d.court);
    return p;
  },

  renderResult(o, d) {
    const s = x => (typeof x === 'string' ? x.trim() : '');
    const secs = x => (Array.isArray(x) ? x.filter(z => z && (s(z.title) || (Array.isArray(z.paragraphs) && z.paragraphs.length))) : []);
    const dateText = new Date().toLocaleDateString('he-IL');
    const DOCS = [['terms', 'תקנון ותנאי שימוש'], ['privacy', 'מדיניות פרטיות'], ['accessibility', 'הצהרת נגישות']];

    // טקסט של מסמך שלם (אחרי עריכות), לפי הסדר
    const docText = (key, title, html) => {
      const parts = [...document.querySelectorAll(`[data-doc="${key}"]`)];
      if (html) return `<h2>${title}</h2>\n<p>עודכן לאחרונה: ${dateText}</p>\n` +
        parts.map(p => { const c = p.cloneNode(true); c.querySelectorAll('.empty-note').forEach(x => x.remove()); return c.innerHTML; }).join('\n');
      return title + '\nעודכן לאחרונה: ' + dateText + '\n\n' +
        parts.map(p => { const h = p.querySelector('h3'); return (h ? h.textContent.trim() + '\n' : '') + nodeText(p.cloneNode(true)); }).join('\n\n');
    };

    const blocks = DOCS.filter(([k]) => secs(o[k]).length).map(([k, title]) =>
      el('div', { class: 'terms-doc' },
        el('div', { class: 'terms-doc-head' },
          el('h2', {}, title),
          el('div', { class: 'no-print' },
            copyButton(() => docText(k, title), '📋 העתק טקסט'), ' ',
            copyButton(() => docText(k, title, true), '</> העתק HTML'))),
        el('p', { class: 'terms-updated' }, 'עודכן לאחרונה: ' + dateText),
        ...secs(o[k]).map((x, i) => el('section', { 'data-key': k + '-' + i, 'data-doc': k },
          el('h3', {}, `${i + 1}. ${s(x.title)}`),
          ...(Array.isArray(x.paragraphs) ? x.paragraphs : []).map(s).filter(Boolean).map(t => el('p', {}, t))))));

    const todo = (Array.isArray(o.to_complete) ? o.to_complete : []).map(s).filter(Boolean);
    return el('div', { dir: 'rtl', lang: 'he' },
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, s(d.bizName) || 'המסמכים המשפטיים של האתר'),
        el('div', { class: 'cv-contact' }, [s(d.site), s(d.email)].filter(Boolean).join(' · '))),
      el('div', { class: 'legal-warn' },
        el('strong', {}, '⚠ חשוב: '),
        'זו טיוטה שנוצרה בעזרת בינה מלאכותית, והיא אינה ייעוץ משפטי. החוקים משתנים, וכל עסק שונה. לפני שמפרסמים, מומלץ מאוד שעורך דין יעבור על המסמכים.'),
      todo.length ? el('div', { class: 'terms-todo no-print' },
        el('strong', {}, 'כדאי להשלים לפני פרסום:'),
        el('ul', {}, ...todo.map(t => el('li', {}, t))),
        el('p', { class: 'hint' }, 'חפש במסמכים את המילים [להשלים] ולחץ ✎ ליד הסעיף כדי לערוך.')) : null,
      ...blocks,
      el('div', { class: 'next-tools no-print' },
        el('h3', {}, 'עוד כלים לעסק:'),
        el('a', { class: 'btn secondary', href: '/landing/' }, '🌐 דף נחיתה'), ' ',
        el('a', { class: 'btn secondary', href: '/quote/' }, '🧾 הצעת מחיר')),
      el('p', { class: 'disclaimer' }, 'המסמכים הם טיוטה כללית שנוצרה בעזרת בינה מלאכותית ואינם מהווים ייעוץ משפטי או תחליף לו. BULU אינה אחראית לתוכנם או לשימוש בהם.'));
  }
};

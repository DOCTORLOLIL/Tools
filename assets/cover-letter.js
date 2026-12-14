/* מחולל מכתב מקדים – הגדרות השאלון, הפרומפט והתבנית
   אפשר לייבא פרטים ממחולל קורות החיים (נשמר רק בדפדפן, ב-localStorage) */

// מעתיק פרטים מקורות החיים (אם נשמרו בדפדפן). מחזיר הודעה, או '' אם אין מה לייבא
function importFromCv(d) {
  const cv = loadData('cv');
  if (!cv.fullName) return '';
  ['fullName', 'phone', 'email', 'city', 'linkedin'].forEach(k => { if (cv[k] && !d[k]) d[k] = cv[k]; });
  if (cv.target && !d.jobTitle) d.jobTitle = cv.target;
  // רקע מקורות החיים – עוזר ל-AI לבחור הישגים אמיתיים בלבד
  const v = x => (x || '').trim();
  let bg = '';
  if (v(cv.about)) bg += 'על עצמי: ' + v(cv.about) + '\n';
  (cv.jobs || []).filter(j => v(j.role)).forEach(j => {
    bg += `- ${v(j.role)}${v(j.company) ? ' | ' + v(j.company) : ''}${v(j.years) ? ' | ' + v(j.years) : ''}${v(j.desc) ? ': ' + v(j.desc) : ''}\n`;
  });
  if (cv.svcType && cv.svcType !== 'none' && v(cv.svcRole)) bg += `- שירות ${cv.svcType}: ${v(cv.svcRole)}${v(cv.svcUnit) ? ', ' + v(cv.svcUnit) : ''}${v(cv.svcDesc) ? ': ' + v(cv.svcDesc) : ''}\n`;
  (cv.edu || []).filter(e => v(e.degree)).forEach(e => { bg += `- השכלה: ${v(e.degree)}${v(e.school) ? ', ' + v(e.school) : ''}\n`; });
  if (v(cv.skills)) bg += 'כישורים: ' + v(cv.skills) + '\n';
  d._cv = bg;
  return 'יובא מקורות החיים ✓';
}

// הגעה מכפתור בדף קורות החיים – ייבוא אוטומטי
if (new URLSearchParams(location.search).get('from') === 'cv') {
  const d = loadData('cover-letter');
  if (importFromCv(d)) saveData('cover-letter', d);
}

const coverLetterConfig = {
  id: 'cover-letter',
  resultLabel: 'הצג מכתב מקדים',
  resultTitle: 'המכתב המקדים שלי',
  page: '/cover-letter/',
  steps: [
    {
      title: 'פרטים אישיים',
      action: {
        label: '⬇ ייבא מקורות החיים',
        show: () => !!loadData('cv').fullName,
        run: importFromCv
      },
      fields: [
        { id: 'fullName', label: 'שם מלא', required: true },
        { id: 'phone', label: 'טלפון', type: 'tel', dir: 'ltr' },
        { id: 'email', label: 'אימייל', type: 'email', dir: 'ltr' },
        { id: 'city', label: 'עיר מגורים' },
        { id: 'linkedin', label: 'קישור ללינקדאין (לא חובה)', dir: 'ltr' }
      ]
    },
    {
      title: 'המשרה',
      fields: [
        { id: 'jobTitle', label: 'שם התפקיד', required: true, placeholder: 'למשל: רכזת גיוס, נהג חלוקה, מפתח Full Stack' },
        { id: 'company', label: 'שם החברה', placeholder: 'אם המודעה אנונימית – השאר ריק' },
        { id: 'contact', label: 'שם איש הקשר (אם ידוע)', placeholder: 'למשל: דנה כהן' },
        { id: 'ad', label: 'טקסט מודעת הדרושים (מומלץ)', type: 'textarea', rows: 7,
          hint: 'העתק את כל המודעה. ככה המכתב יותאם בדיוק למה שהם מחפשים.' }
      ]
    },
    {
      title: 'למה דווקא שם?',
      intro: 'כתוב במילים שלך, בלי לחשוב על ניסוח. ה-AI ילטש.',
      fields: [
        { id: 'why', label: 'למה החברה הזו או התפקיד הזה?', type: 'textarea', rows: 5,
          placeholder: 'למשל: אני מכיר את המוצר שלהם, קרוב לבית, רוצה להתפתח בתחום, אוהב עבודה עם אנשים...' }
      ]
    },
    {
      title: 'חוזקות והישגים',
      intro: '2–3 דברים שהכי רלוונטיים לתפקיד. עם מספרים אם יש (כמה, כמה זמן, בכמה אחוז).',
      repeat: {
        id: 'wins', itemLabel: 'חוזקה',
        fields: [
          { id: 'text', label: 'החוזקה או ההישג', type: 'textarea', rows: 2, required: true,
            placeholder: 'למשל: ניהלתי צוות של 6 עובדים במשמרת, והורדנו טעויות בליקוט ב-30%' }
        ]
      }
    },
    {
      title: 'סגנון',
      fields: [
        { id: 'situation', label: 'מצב מיוחד', type: 'select',
          options: [
            { value: 'none', label: 'אין' },
            { value: 'career-change', label: 'מעבר קריירה' },
            { value: 'comeback', label: 'חזרה לשוק העבודה אחרי הפסקה' },
            { value: 'soldier', label: 'חייל משוחרר / סיום שירות לאומי' },
            { value: 'no-exp', label: 'ללא ניסיון קודם' }
          ] },
        { id: 'situationNote', label: 'רוצה להוסיף משהו על המצב? (לא חובה)', type: 'textarea', rows: 2,
          placeholder: 'למשל: 4 שנים בבית עם הילדים, עבדתי קודם בהנהלת חשבונות' },
        { id: 'tone', label: 'טון', type: 'select',
          options: [
            { value: 'formal', label: 'רשמי' },
            { value: 'warm', label: 'חם ואישי' },
            { value: 'brief', label: 'קצר ותכליתי' }
          ] },
        { id: 'lang', label: 'שפה', type: 'select',
          options: [{ value: 'he', label: 'עברית' }, { value: 'en', label: 'אנגלית' }] },
        { id: 'length', label: 'אורך', type: 'select',
          options: [
            { value: 'full', label: 'מלא (מכתב)' },
            { value: 'short', label: 'קצר (מייל)' }
          ] }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const en = d.lang === 'en';
    const langName = en ? 'אנגלית' : 'עברית';
    const line = (k, x) => v(x) ? `${k}: ${v(x)}\n` : '';
    const tones = { formal: 'רשמי ומכובד', warm: 'חם ואישי, אבל מקצועי', brief: 'קצר, ישיר ותכליתי' };
    const situations = {
      'career-change': 'אני עובר תחום. הדגש כישורים שעוברים מהתחום הקודם לתפקיד החדש, והצג את המעבר כבחירה מכוונת.',
      comeback: 'אני חוזר לשוק העבודה אחרי הפסקה. התייחס לזה בקצרה ובביטחון, בלי להתנצל, והתמקד במה שאני מביא היום.',
      soldier: 'אני משוחרר טרי משירות. תרגם את מה שעשיתי בשירות לכישורים שמעסיק אזרחי מבין (אחריות, עבודת צוות, עבודה תחת לחץ).',
      'no-exp': 'אין לי ניסיון קודם בתחום. התמקד במוטיבציה, ביכולת ללמוד מהר ובכישורים מלימודים, התנדבות או שירות.'
    };
    const short = d.length === 'short';

    const schema = {
      subject: '',
      greeting: '',
      opening: '',
      fit: '',
      achievements: [''],
      closing: '',
      signoff: '',
      email_body: '',
      whatsapp_formal: '',
      whatsapp_friendly: ''
    };

    let p = '';
    p += 'אתה מומחה לכתיבת מכתבים מקדימים (Cover Letter) ומכיר היטב את שוק העבודה בישראל.\n';
    p += `כתוב עבורי מכתב מקדים ב${langName} למשרה: ${v(d.jobTitle)}${v(d.company) ? ' בחברת ' + v(d.company) : ''}.\n\n`;
    p += 'כללים:\n';
    p += '- אל תמציא שום ניסיון, הישג, מספר, תואר או כישור שלא כתבתי. אם חסר משהו – דלג עליו.\n';
    if (v(d.ad)) p += '- התאם את המכתב למודעה: זהה את 2–3 הדרישות החשובות בה, והראה איך מה שכתבתי עונה עליהן. אל תעתיק משפטים מהמודעה.\n';
    else p += '- אין מודעה, אז התאם את המכתב לדרישות המקובלות לתפקיד הזה.\n';
    p += `- טון: ${tones[d.tone] || tones.formal}.\n`;
    p += short
      ? '- אורך: קצר, עד 150 מילים בסך הכל, מתאים לגוף מייל.\n'
      : '- אורך: מכתב מלא של 250–350 מילים, שנכנס בעמוד אחד.\n';
    p += '- בלי קלישאות ("אני עובד חרוץ ומסור", "אשמח להזדמנות להוכיח את עצמי"). משפטים קצרים וברורים.\n';
    if (situations[d.situation]) p += `- מצב מיוחד: ${situations[d.situation]}\n`;
    if (en) p += '- כתוב באנגלית טבעית, ותרגם מונחים ישראליים (צבא, מוסדות) למונחים שמעסיק בינלאומי מבין.\n';

    p += '\nמבנה המכתב:\n';
    p += `- greeting: פנייה${v(d.contact) ? ' אל ' + v(d.contact) : ' כללית ומכובדת'}.\n`;
    p += '- opening: פסקת פתיחה – לאיזה תפקיד אני פונה, ומשפט אחד שתופס את העין.\n';
    p += '- fit: פסקת התאמה – למה אני מתאים לתפקיד ולחברה הזו.\n';
    p += '- achievements: 2–3 הישגים או חוזקות, כל אחד משפט אחד, עם מספרים אם נתתי.\n';
    p += '- closing: סיום עם קריאה לפעולה (למשל: אשמח לשיחה קצרה), ותודה.\n';
    p += '- signoff: מילת סיום (למשל "בברכה,") – בלי השם, הוא יתווסף לבד.\n';
    p += '- email_body: גרסה קצרה של עד 80 מילים לגוף המייל שאליו מצרפים את קורות החיים, כולל פנייה וסיום.\n';
    p += '- subject: שורת נושא מומלצת למייל, עם שם התפקיד והשם שלי.\n';
    p += '- whatsapp_formal: הודעת וואטסאפ קצרה (עד 50 מילים) לפנייה ראשונה למי שפרסם את המשרה ברשתות, בנוסח מנומס ורשמי: פנייה, מי אני, על איזו משרה ראיתי, למה אני מתאים במשפט אחד, ובקשה לשלוח קורות חיים או לדבר. בלי אימוג\'י.\n';
    p += '- whatsapp_friendly: אותה הודעת וואטסאפ בנוסח חברי וקליל יותר, עדיין מכבד, עד 50 מילים, לכל היותר אימוג\'י אחד.\n';

    p += '\nפורמט התשובה:\n';
    p += `החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית, התוכן ב${langName}). שדה ריק – מחרוזת ריקה.\n`;
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n';
    p += 'אחרי הבלוק כתוב עד 3 טיפים קצרים לשיפור הסיכוי לקבל תשובה.\n\n';

    p += '=== המידע שלי ===\n';
    p += line('שם', d.fullName) + line('עיר', d.city);
    p += line('תפקיד', d.jobTitle) + line('חברה', d.company) + line('איש קשר', d.contact);
    if (v(d.why)) p += `\nלמה החברה או התפקיד:\n${v(d.why)}\n`;
    const wins = (d.wins || []).map(w => v(w.text)).filter(Boolean);
    if (wins.length) p += '\nחוזקות והישגים:\n' + wins.map(w => '- ' + w).join('\n') + '\n';
    if (v(d.situationNote)) p += `\nעל המצב שלי:\n${v(d.situationNote)}\n`;
    if (v(d._cv)) p += `\nרקע מקורות החיים שלי (להשתמש רק במה שרלוונטי):\n${v(d._cv)}`;
    if (v(d.ad)) p += `\n=== מודעת הדרושים ===\n${v(d.ad)}\n`;
    return p;
  },

  // פרומפט לגרסה נוספת – עומד בפני עצמו, עובד גם בשיחה חדשה
  buildMorePrompt(d, L, dirText) {
    const v = x => (typeof x === 'string' ? x.trim() : '');
    const en = d.lang === 'en';
    const wins = Array.isArray(L.achievements) ? L.achievements.map(v).filter(Boolean) : [];
    const cur = [v(L.greeting), v(L.opening), v(L.fit), ...wins.map(w => '- ' + w), v(L.closing)].filter(Boolean).join('\n');
    const schema = { subject: '', greeting: '', opening: '', fit: '', achievements: [''], closing: '', signoff: '', email_body: '', whatsapp_formal: '', whatsapp_friendly: '' };
    let p = '';
    p += `כתוב גרסה נוספת למכתב המקדים שלמטה, ב${en ? 'אנגלית' : 'עברית'}, למשרה: ${v(d.jobTitle)}${v(d.company) ? ' בחברת ' + v(d.company) : ''}.\n`;
    p += `הכיוון לגרסה החדשה: ${dirText}\n\n`;
    p += 'כללים:\n';
    p += '- אל תוסיף שום ניסיון, הישג, מספר או כישור שלא מופיעים במכתב הנוכחי.\n';
    p += '- אל תחזור על אותם משפטים. בלי קלישאות.\n';
    p += '- עדכן גם את שורת הנושא (subject), את גרסת המייל הקצרה (email_body, עד 80 מילים) ואת שתי הודעות הוואטסאפ (whatsapp_formal רשמית ו-whatsapp_friendly חברית, עד 50 מילים כל אחת).\n\n';
    p += 'החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית):\n';
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';
    p += '=== המכתב הנוכחי ===\n' + cur + '\n';
    return p;
  },

  // תבנית מכתב – מקבלת את ה-JSON מה-AI
  renderResult(L, d) {
    const en = d.lang === 'en';
    const s = x => (typeof x === 'string' ? x.trim() : '');
    const arr = x => (Array.isArray(x) ? x.map(s).filter(Boolean) : []);
    const paras = x => s(x).split(/\n+/).filter(Boolean).map(t => el('p', {}, t));
    const T = en
      ? { to: 'To', subject: 'Subject', email: 'Email version', copy: 'Copy', copied: 'Copied ✓', hint: 'For the body of the email you send with your CV' }
      : { to: 'לכבוד', subject: 'שורת נושא', email: 'גרסה לגוף המייל', copy: 'העתק', copied: 'הועתק ✓', hint: 'להדבקה בגוף המייל שאליו מצרפים את קורות החיים' };

    const contact = [d.phone, d.email, d.city, d.linkedin].map(s).filter(Boolean);
    const contactLine = el('div', { class: 'cv-contact' });
    contact.forEach((x, i) => { if (i) contactLine.append(' · '); contactLine.append(el('span', { dir: 'auto' }, x)); });

    const date = new Date().toLocaleDateString(en ? 'en-GB' : 'he-IL', { day: 'numeric', month: 'long', year: 'numeric' });
    const to = [s(d.contact), s(d.company)].filter(Boolean);
    const wins = arr(L.achievements);

    const copyBtn = key => {
      const b = el('button', { type: 'button', class: 'btn secondary copy-btn', onclick: async () => {
        const text = sectionText(key);
        try { await navigator.clipboard.writeText(text); } catch (e) {}
        b.textContent = T.copied;
        setTimeout(() => { b.textContent = T.copy; }, 1500);
      } }, T.copy);
      return b;
    };

    // אזור "גרסה נוספת" – לא מודפס
    const ex = d._extra = d._extra || {};
    const save = () => saveData('cover-letter', d);
    const DIRS = [
      ['ניסוח אחר לגמרי, באותו טון', 'ניסוח אחר'],
      ['רשמי ומכובד יותר', 'רשמי יותר'],
      ['חם ואישי יותר', 'חם יותר'],
      ['קצר יותר, בערך בחצי מהאורך', 'קצר יותר'],
      ['פתיחה חזקה ומקורית יותר שתופסת את העין', 'פתיחה חזקה יותר']
    ];
    const moreBox = el('div', { class: 'more-box no-print' }, el('h3', {}, '🔄 רוצה גרסה נוספת?'));
    const pick = el('select', {});
    DIRS.forEach(([v, l], i) => pick.append(el('option', { value: i }, l)));
    const ta = el('textarea', { class: 'prompt', rows: 6, readonly: '' });
    // המכתב כפי שהוא עכשיו – כולל עריכות ידניות
    const current = () => {
      const e = d._edits || {}, out = Object.assign({}, L);
      ['greeting', 'opening', 'fit', 'closing'].forEach(k => { if (e[k] != null) out[k] = nodeText(e[k]); });
      if (e.achievements != null) out.achievements = nodeText(e.achievements).split('\n').map(x => x.replace(/^- /, ''));
      return out;
    };
    const fill = () => { ta.value = coverLetterConfig.buildMorePrompt(d, current(), DIRS[pick.value][0]); };
    ta.addEventListener('focus', fill);
    pick.addEventListener('change', fill);
    fill();
    const status = el('span', { class: 'status' });
    const ans = el('textarea', { rows: 5, placeholder: 'הדבק כאן את התשובה עם הגרסה החדשה' });
    const err = el('p', { class: 'error' });
    moreBox.append(
      el('p', {}, '1. בחר כיוון, העתק את הפרומפט והדבק ב-ChatGPT או Claude:'),
      pick, ta,
      el('div', {}, el('button', { type: 'button', class: 'btn', onclick: async () => {
        fill();
        try { await navigator.clipboard.writeText(ta.value); } catch (e) { ta.select(); document.execCommand('copy'); }
        status.textContent = 'הועתק ✓';
      } }, 'העתק פרומפט'), status),
      el('p', {}, '2. הדבק כאן את התשובה:'),
      ans, err,
      el('button', { type: 'button', class: 'btn', onclick: () => {
        try { extractJSON(ans.value); } catch (e) {
          err.textContent = 'לא הצלחתי לקרוא את התשובה. ודא שהעתקת את כל התשובה, כולל הסוגריים { }.'; return;
        }
        ex.prev = { answer: d._answer, edits: d._edits || {} }; // שומרים את הגרסה הקודמת
        d._answer = ans.value;
        d._edits = {};
        save();
        try { sessionStorage.setItem('bulu-cl-new', '1'); } catch (e) {}
        // כתובת חדשה = טעינה נקייה מהשרת, ולא מהמטמון
        location.href = '/results/?t=cover-letter&r=' + Date.now();
      } }, 'הצג את הגרסה החדשה'),
      ex.prev ? el('p', {}, el('button', { type: 'button', class: 'link', onclick: () => {
        const cur = { answer: d._answer, edits: d._edits || {} };
        d._answer = ex.prev.answer; d._edits = ex.prev.edits; ex.prev = cur;
        save();
        try { sessionStorage.setItem('bulu-cl-new', 'back'); } catch (e) {}
        location.href = '/results/?t=cover-letter&r=' + Date.now();
      } }, '↩ חזור לגרסה הקודמת')) : null);

    // הודעה אחרי החלפת גרסה
    let flash = null;
    try { flash = sessionStorage.getItem('bulu-cl-new'); sessionStorage.removeItem('bulu-cl-new'); } catch (e) {}
    const notice = flash ? el('p', { class: 'note no-print' },
      flash === 'back' ? '↩ חזרת לגרסה הקודמת.' : '✓ הגרסה החדשה מוצגת. לא אהבת? בתחתית הדף יש "חזור לגרסה הקודמת".') : null;
    if (flash) setTimeout(() => window.scrollTo(0, 0), 0);

    return el('div', { dir: en ? 'ltr' : 'rtl', lang: en ? 'en' : 'he', class: 'letter' },
      notice,
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, s(d.fullName)),
        contactLine),
      el('section', { 'data-key': 'to', class: 'letter-to' },
        el('p', { class: 'letter-date' }, date),
        to.length ? el('p', {}, T.to + ': ' + to.join(', ')) : null,
        s(L.subject) ? el('p', {}, el('strong', {}, (en ? 'Re: ' : 'הנדון: ') + s(L.subject))) : null),
      el('section', { 'data-key': 'greeting' }, s(L.greeting) ? el('p', {}, s(L.greeting)) : null),
      el('section', { 'data-key': 'opening' }, ...paras(L.opening)),
      el('section', { 'data-key': 'fit' }, ...paras(L.fit)),
      el('section', { 'data-key': 'achievements' }, wins.length ? el('ul', {}, ...wins.map(w => el('li', {}, w))) : null),
      el('section', { 'data-key': 'closing' }, ...paras(L.closing)),
      el('section', { 'data-key': 'signature', class: 'letter-sign' },
        el('p', {}, s(L.signoff) || (en ? 'Sincerely,' : 'בברכה,')),
        el('p', {}, el('strong', {}, s(d.fullName)))),

      // גרסת מייל ושורת נושא – לא מודפסות
      el('div', { class: 'email-box no-print' },
        el('h3', {}, '✉️ ' + T.email),
        el('p', { class: 'hint' }, T.hint),
        el('section', { 'data-key': 'email-subject', 'data-copy': 'subject' },
          el('h3', {}, T.subject), s(L.subject) ? el('p', {}, s(L.subject)) : null),
        copyBtn('subject'),
        el('section', { 'data-key': 'email-body', 'data-copy': 'body' },
          el('h3', {}, en ? 'Body' : 'גוף המייל'), ...paras(L.email_body)),
        copyBtn('body')),
      (s(L.whatsapp_formal) || s(L.whatsapp_friendly)) ? el('div', { class: 'email-box no-print' },
        el('h3', {}, '💬 ' + (en ? 'WhatsApp message' : 'הודעת וואטסאפ')),
        el('p', { class: 'hint' }, en ? 'For a first message to whoever posted the job on social media' : 'לפנייה ראשונה למי שפרסם את המשרה ברשתות, עוד לפני ששולחים קורות חיים'),
        ...[['wa-formal', L.whatsapp_formal, en ? 'Formal' : 'רשמית'], ['wa-friendly', L.whatsapp_friendly, en ? 'Friendly' : 'חברית']]
          .filter(([, t]) => s(t))
          .flatMap(([k, t, label]) => [
            el('section', { 'data-key': k, 'data-copy': k }, el('h3', {}, label), ...paras(t)),
            copyBtn(k), ' ',
            el('a', { class: 'btn secondary copy-btn', target: '_blank', rel: 'noopener', onclick: function () { this.href = 'https://wa.me/?text=' + encodeURIComponent(sectionText(k)); } , href: '#' }, en ? 'Open in WhatsApp' : 'פתח בוואטסאפ')
          ])) : null,
      moreBox,
      el('div', { class: 'next-tools no-print' },
        el('h3', {}, 'השלב הבא:'),
        el('a', { class: 'btn', href: '/interview/?from=cover-letter' }, '🎯 הכנה לראיון'), ' ',
        el('a', { class: 'btn secondary', href: '/cv/' }, '📄 קורות חיים'), ' ',
        el('a', { class: 'btn secondary', href: '/signature/' }, '✉️ חתימת מייל')));
  }
};

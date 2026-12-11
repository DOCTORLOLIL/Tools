/* מחולל הכנה לראיון עבודה – שאלון, פרומפט ותבנית
   אפשר לייבא ממחולל קורות החיים ומהמכתב המקדים (רק מהדפדפן) */

// רקע מקורות החיים כטקסט, כדי שה-AI ישתמש רק בעובדות אמיתיות
function interviewCvBackground() {
  const cv = loadData('cv');
  const v = x => (x || '').trim();
  let bg = '';
  if (v(cv.about)) bg += 'על עצמי: ' + v(cv.about) + '\n';
  (cv.jobs || []).filter(j => v(j.role)).forEach(j => {
    bg += `- ${v(j.role)}${v(j.company) ? ' | ' + v(j.company) : ''}${v(j.years) ? ' | ' + v(j.years) : ''}${v(j.desc) ? ': ' + v(j.desc) : ''}\n`;
  });
  if (cv.svcType && cv.svcType !== 'none' && v(cv.svcRole)) bg += `- שירות ${cv.svcType}: ${v(cv.svcRole)}${v(cv.svcUnit) ? ', ' + v(cv.svcUnit) : ''}${v(cv.svcDesc) ? ': ' + v(cv.svcDesc) : ''}\n`;
  (cv.edu || []).filter(e => v(e.degree)).forEach(e => { bg += `- השכלה: ${v(e.degree)}${v(e.school) ? ', ' + v(e.school) : ''}\n`; });
  if (v(cv.skills)) bg += 'כישורים: ' + v(cv.skills) + '\n';
  return bg;
}

function importForInterview(d) {
  const cv = loadData('cv'), cl = loadData('cover-letter');
  if (!cv.fullName && !cl.fullName) return '';
  importPersonal(d, ['fullName']);
  // פרטי המשרה – קודם מהמכתב המקדים, ואם אין, מקורות החיים
  if (!d.jobTitle) d.jobTitle = cl.jobTitle || cv.target || '';
  if (!d.company && cl.company) d.company = cl.company;
  if (!d.ad && cl.ad) d.ad = cl.ad;
  if (!d.background) {
    const wins = (cl.wins || []).map(w => (w.text || '').trim()).filter(Boolean);
    d.background = [interviewCvBackground().trim(), wins.length ? 'הישגים:\n' + wins.map(w => '- ' + w).join('\n') : '']
      .filter(Boolean).join('\n');
  }
  return 'יובא ✓';
}

if (new URLSearchParams(location.search).get('from')) {
  const d = loadData('interview');
  if (importForInterview(d)) saveData('interview', d);
}

const interviewConfig = {
  id: 'interview',
  resultLabel: 'הצג חומר הכנה',
  resultTitle: 'ההכנה שלי לראיון',
  page: '/interview/',
  steps: [
    {
      title: 'המשרה',
      action: {
        label: '⬇ ייבא מקורות החיים והמכתב המקדים',
        show: () => !!(loadData('cv').fullName || loadData('cover-letter').fullName),
        run: importForInterview
      },
      fields: [
        { id: 'fullName', label: 'השם שלך', required: true },
        { id: 'jobTitle', label: 'שם התפקיד', required: true, placeholder: 'למשל: נציג שירות, מנהלת חשבונות, טכנאי' },
        { id: 'company', label: 'שם החברה', placeholder: 'אם לא ידוע – השאר ריק' },
        { id: 'ad', label: 'טקסט מודעת הדרושים (מומלץ)', type: 'textarea', rows: 6,
          hint: 'ככה השאלות יותאמו בדיוק למה שהם מחפשים.' }
      ]
    },
    {
      title: 'הראיון',
      fields: [
        { id: 'stage', label: 'איזה ראיון?', type: 'select',
          options: [
            { value: 'ראיון ראשון', label: 'ראיון ראשון' },
            { value: 'ראיון טלפוני / סינון', label: 'שיחת סינון טלפונית' },
            { value: 'ראיון מקצועי עם המנהל', label: 'ראיון מקצועי עם המנהל' },
            { value: 'ראיון במשאבי אנוש', label: 'ראיון במשאבי אנוש' },
            { value: 'ראיון קבוצתי / יום מיון', label: 'ראיון קבוצתי / יום מיון' }
          ] },
        { id: 'format', label: 'איך הראיון מתקיים?', type: 'select',
          options: [
            { value: 'פנים אל פנים', label: 'פנים אל פנים' },
            { value: 'בזום / וידאו', label: 'בזום / וידאו' },
            { value: 'בטלפון', label: 'בטלפון' }
          ] },
        { id: 'interviewer', label: 'מי מראיין? (אם ידוע)', placeholder: 'למשל: מנהלת הסניף, גיוס מחברת השמה' }
      ]
    },
    {
      title: 'עליך',
      intro: 'כתוב במילים שלך. ה-AI ישתמש רק במה שכתבת כאן כדי להציע תשובות.',
      fields: [
        { id: 'background', label: 'ניסיון, השכלה וחוזקות', type: 'textarea', rows: 7, required: true,
          placeholder: 'למשל: 3 שנים במוקד שירות, טיפלתי ב-60 שיחות ביום, קיבלתי הצטיינות...' },
        { id: 'situation', label: 'מצב מיוחד', type: 'select',
          options: [
            { value: 'none', label: 'אין' },
            { value: 'career-change', label: 'מעבר קריירה' },
            { value: 'comeback', label: 'חזרה לשוק העבודה אחרי הפסקה' },
            { value: 'soldier', label: 'חייל משוחרר / סיום שירות לאומי' },
            { value: 'no-exp', label: 'ללא ניסיון קודם' }
          ] }
      ]
    },
    {
      title: 'מה מלחיץ אותך?',
      intro: 'שאלות שאתה חושש מהן. נכין לך תשובה טובה דווקא עליהן.',
      fields: [
        { id: 'worries', label: 'שאלות או נושאים מלחיצים', type: 'textarea', rows: 4,
          placeholder: 'למשל: למה עזבתי את העבודה הקודמת, פער של שנתיים בקורות החיים, ציפיות שכר' },
        { id: 'count', label: 'כמה שאלות להכין?', type: 'select',
          options: [{ value: '10', label: '10 שאלות' }, { value: '15', label: '15 שאלות' }, { value: '6', label: '6 שאלות (מהיר)' }] },
        { id: 'lang', label: 'שפת הראיון', type: 'select',
          options: [{ value: 'he', label: 'עברית' }, { value: 'en', label: 'אנגלית' }] }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const en = d.lang === 'en';
    const langName = en ? 'אנגלית' : 'עברית';
    const line = (k, x) => v(x) ? `${k}: ${v(x)}\n` : '';
    const situations = {
      'career-change': 'אני עובר תחום – הכן אותי לשאלה "למה אתה עובר תחום?" והדגש כישורים שעוברים.',
      comeback: 'אני חוזר לשוק העבודה אחרי הפסקה – הכן תשובה קצרה ובטוחה על ההפסקה, בלי להתנצל.',
      soldier: 'אני משוחרר טרי – עזור לי לתרגם את השירות לכישורים שמעסיק אזרחי מבין.',
      'no-exp': 'אין לי ניסיון בתחום – הכן אותי לשאלות על חוסר ניסיון, עם דגש על יכולת למידה ומוטיבציה.'
    };
    const schema = {
      about_me: '',
      questions: [{ category: '', q: '', why: '', answer: '', tip: '' }],
      questions_to_ask: [''],
      salary: '',
      checklist: [''],
      red_flags: ['']
    };

    let p = '';
    p += 'אתה מאמן מנוסה להכנה לראיונות עבודה, שמכיר היטב את שוק העבודה בישראל.\n';
    p += `הכן אותי לראיון לתפקיד: ${v(d.jobTitle)}${v(d.company) ? ' בחברת ' + v(d.company) : ''}.\n`;
    p += `סוג הראיון: ${d.stage || 'ראיון ראשון'}, ${d.format || 'פנים אל פנים'}${v(d.interviewer) ? ', המראיין: ' + v(d.interviewer) : ''}.\n`;
    p += `הראיון יתקיים ב${langName}, אז כתוב את השאלות והתשובות ב${langName}. ההסברים והטיפים – בעברית.\n\n`;

    p += 'כללים:\n';
    p += '- אל תמציא ניסיון, הישג, מספר או כישור שלא כתבתי. התשובות המוצעות מבוססות רק על המידע שלי.\n';
    p += '- אם לתשובה טובה חסר פרט שלא נתתי, כתוב בתוך התשובה [להשלים: מה חסר] במקום להמציא.\n';
    p += `- הכן ${d.count || '10'} שאלות, מגוונות: פתיחה ("ספר על עצמך"), מקצועיות לתפקיד, התנהגותיות ("ספר על מקרה ש..."), ושאלות קשות.\n`;
    if (v(d.ad)) p += '- בסס את השאלות המקצועיות על הדרישות במודעה.\n';
    p += '- בשאלות התנהגותיות, בנה את התשובה בשיטת STAR (מצב, משימה, פעולה, תוצאה), בלי לכתוב את המילים האלה.\n';
    p += '- תשובות קצרות שאפשר להגיד בקול בפחות מדקה, בגוף ראשון, בשפה טבעית ולא מליצית.\n';
    if (situations[d.situation]) p += `- מצב מיוחד: ${situations[d.situation]}\n`;
    if (v(d.worries)) p += '- חובה לכלול שאלות על כל הנושאים שמלחיצים אותי, עם תשובה בטוחה וכנה.\n';
    p += '- בשכר: אל תציין סכומים. הסבר איך לענות על שאלת ציפיות שכר ואיפה לבדוק טווחים מקובלים.\n';

    p += '\nמבנה:\n';
    p += '- about_me: תשובה מוכנה ל"ספר על עצמך", עד 90 שניות דיבור.\n';
    p += '- questions: השאלות. category = סוג השאלה (פתיחה / מקצועית / התנהגותית / קשה), why = מה המראיין באמת בודק, answer = תשובה מוצעת, tip = טיפ קצר.\n';
    p += '- questions_to_ask: 3–5 שאלות טובות שאני אשאל בסוף הראיון.\n';
    p += '- salary: איך לענות על שאלת השכר (בלי סכומים).\n';
    p += `- checklist: רשימת הכנה ליום הראיון, מותאמת לראיון ${d.format || 'פנים אל פנים'}.\n`;
    p += '- red_flags: 2–3 דברים שכדאי לא להגיד או לא לעשות בראיון הזה.\n';

    p += '\nפורמט התשובה:\n';
    p += 'החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית). שדה ריק – מחרוזת ריקה.\n';
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';

    p += '=== המידע שלי ===\n';
    p += line('שם', d.fullName);
    if (v(d.background)) p += `\nניסיון וחוזקות:\n${v(d.background)}\n`;
    if (v(d.worries)) p += `\nמה מלחיץ אותי:\n${v(d.worries)}\n`;
    if (v(d.ad)) p += `\n=== מודעת הדרושים ===\n${v(d.ad)}\n`;
    return p;
  },

  renderResult(R, d) {
    const en = d.lang === 'en';
    const s = x => (typeof x === 'string' ? x.trim() : '');
    const arr = x => (Array.isArray(x) ? x.map(s).filter(Boolean) : []);
    const paras = x => s(x).split(/\n+/).filter(Boolean).map(t => el('p', {}, t));
    const list = x => (arr(x).length ? el('ul', {}, ...arr(x).map(i => el('li', {}, i))) : null);
    const section = (key, title, ...content) =>
      el('section', { 'data-key': key }, el('h3', {}, title), ...content.filter(Boolean));
    const qs = (Array.isArray(R.questions) ? R.questions : []).filter(q => q && s(q.q));

    // מצב תרגול – מסתיר את התשובות
    const wrap = el('div', { dir: 'rtl', lang: 'he', class: 'interview' });
    const practice = el('button', { type: 'button', class: 'btn secondary no-print' }, '🙈 מצב תרגול: הסתר תשובות');
    practice.addEventListener('click', () => {
      const on = wrap.classList.toggle('practice');
      practice.textContent = on ? '👀 הצג תשובות' : '🙈 מצב תרגול: הסתר תשובות';
    });

    wrap.append(
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, 'הכנה לראיון'),
        el('div', { class: 'cv-contact' },
          [s(d.jobTitle), s(d.company), d.stage, d.format].filter(Boolean).join(' · '))),
      el('div', { class: 'practice-bar no-print' }, practice,
        el('span', { class: 'hint' }, ' נסה לענות בקול, ואז לחץ על שאלה כדי לראות את התשובה המוצעת.')),
      section('about', '🙋 "ספר על עצמך"', el('div', { class: 'answer', dir: en ? 'ltr' : 'rtl' }, ...paras(R.about_me))),
      el('h3', { class: 'q-title' }, `❓ ${qs.length} שאלות צפויות`),
      ...qs.map((q, i) => {
        const card = el('section', { 'data-key': 'q' + i, class: 'q-card' },
          el('h3', { dir: en ? 'ltr' : 'rtl' }, `${i + 1}. ${s(q.q)}`),
          s(q.category) ? el('span', { class: 'q-cat' }, s(q.category)) : null,
          s(q.why) ? el('p', { class: 'q-why' }, 'מה בודקים: ' + s(q.why)) : null,
          el('div', { class: 'answer', dir: en ? 'ltr' : 'rtl' }, ...paras(q.answer)),
          s(q.tip) ? el('p', { class: 'q-tip' }, '💡 ' + s(q.tip)) : null);
        card.addEventListener('click', () => { if (!card.isContentEditable) card.classList.toggle('show'); });
        return card;
      }),
      section('ask', '🙋‍♂️ שאלות שאתה תשאל בסוף', list(R.questions_to_ask)),
      section('salary', '💰 שאלת השכר', ...paras(R.salary)),
      section('checklist', '✅ רשימת הכנה ליום הראיון', list(R.checklist)),
      section('red', '⛔ מה לא לעשות', list(R.red_flags)),
      el('div', { class: 'next-tools no-print' },
        el('h3', {}, 'אחרי הראיון:'),
        el('a', { class: 'btn', href: '/thank-you/?from=interview' }, '🙏 מכתב תודה למראיין')),
      el('p', { class: 'disclaimer' }, 'התשובות הן הצעה שנוצרה בעזרת בינה מלאכותית. התאם אותן לעצמך ותגיד רק מה שנכון.'));
    return wrap;
  }
};

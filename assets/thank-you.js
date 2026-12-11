/* מחולל מכתב תודה אחרי ראיון – שאלון, פרומפט ותבנית
   אפשר לייבא פרטים מההכנה לראיון / מהמכתב המקדים / מקורות החיים (רק מהדפדפן) */

function importForThanks(d) {
  const iv = loadData('interview'), cl = loadData('cover-letter'), cv = loadData('cv');
  if (!iv.fullName && !cl.fullName && !cv.fullName) return '';
  importPersonal(d, ['fullName', 'phone', 'email']);
  if (!d.jobTitle) d.jobTitle = iv.jobTitle || cl.jobTitle || cv.target || '';
  if (!d.company) d.company = iv.company || cl.company || '';
  if (!d.interviewer) d.interviewer = cl.contact || '';
  return 'יובא ✓';
}

if (new URLSearchParams(location.search).get('from')) {
  const d = loadData('thank-you');
  if (importForThanks(d)) saveData('thank-you', d);
}

const thankYouConfig = {
  id: 'thank-you',
  resultLabel: 'הצג מכתב תודה',
  resultTitle: 'מכתב התודה שלי',
  page: '/thank-you/',
  steps: [
    {
      title: 'הראיון',
      action: {
        label: '⬇ ייבא פרטים מהמחוללים האחרים',
        show: () => ['interview', 'cover-letter', 'cv'].some(k => loadData(k).fullName),
        run: importForThanks
      },
      fields: [
        { id: 'fullName', label: 'השם שלך', required: true },
        { id: 'jobTitle', label: 'שם התפקיד', required: true },
        { id: 'company', label: 'שם החברה' },
        { id: 'interviewer', label: 'שם המראיין', placeholder: 'למשל: יוסי לוי (אם היו כמה – כתוב את כולם)' },
        { id: 'when', label: 'מתי היה הראיון?', type: 'select',
          options: [
            { value: 'היום', label: 'היום' },
            { value: 'אתמול', label: 'אתמול' },
            { value: 'לפני כמה ימים', label: 'לפני כמה ימים' }
          ] }
      ]
    },
    {
      title: 'מה היה בראיון?',
      intro: 'פרט אחד אמיתי מהשיחה הופך מכתב תודה רגיל למכתב שזוכרים.',
      fields: [
        { id: 'topics', label: 'על מה דיברתם? משהו שהתחברת אליו?', type: 'textarea', rows: 4,
          placeholder: 'למשל: סיפרה שהצוות עובר למערכת חדשה, דיברנו על השירות במוקד בערב' },
        { id: 'forgot', label: 'משהו ששכחת להגיד או רוצה להדגיש? (לא חובה)', type: 'textarea', rows: 3,
          placeholder: 'למשל: יש לי ניסיון עם אותה מערכת מהעבודה הקודמת' },
        { id: 'feeling', label: 'איך יצאת מהראיון?', type: 'select',
          options: [
            { value: 'good', label: 'טוב, אני מאוד רוצה את התפקיד' },
            { value: 'ok', label: 'בסדר, עדיין מתלבט' },
            { value: 'weak', label: 'לא הכי טוב, רוצה לתקן רושם' }
          ] }
      ]
    },
    {
      title: 'סגנון',
      fields: [
        { id: 'channel', label: 'איך תשלח?', type: 'select',
          options: [
            { value: 'email', label: 'מייל' },
            { value: 'whatsapp', label: 'וואטסאפ' },
            { value: 'linkedin', label: 'הודעה בלינקדאין' }
          ] },
        { id: 'tone', label: 'טון', type: 'select',
          options: [
            { value: 'formal', label: 'רשמי' },
            { value: 'warm', label: 'חם ואישי' },
            { value: 'brief', label: 'קצר ותכליתי' }
          ] },
        { id: 'lang', label: 'שפה', type: 'select',
          options: [{ value: 'he', label: 'עברית' }, { value: 'en', label: 'אנגלית' }] }
      ]
    }
  ],

  buildPrompt(d) {
    const v = x => (x || '').trim();
    const en = d.lang === 'en';
    const langName = en ? 'אנגלית' : 'עברית';
    const tones = { formal: 'רשמי ומכובד', warm: 'חם ואישי, אבל מקצועי', brief: 'קצר, ישיר ותכליתי' };
    const channels = { email: 'מייל', whatsapp: 'הודעת וואטסאפ', linkedin: 'הודעה בלינקדאין' };
    const feelings = {
      good: 'הראיון הלך טוב ואני מאוד רוצה את התפקיד – הבע התלהבות אמיתית, בלי להגזים.',
      ok: 'אני עדיין מתלבט – הבע עניין מקצועי ותודה, בלי התחייבות מוגזמת.',
      weak: 'הראיון לא הלך הכי טוב – נצל את המכתב כדי לחזק בעדינות נקודה אחת, בלי להתנצל ובלי לחזור על הראיון.'
    };
    const schema = { subject: '', message: '', short_version: '', followup: '' };

    let p = '';
    p += 'אתה מומחה לתקשורת מקצועית ומכיר היטב את שוק העבודה בישראל.\n';
    p += `כתוב עבורי מכתב תודה ב${langName} אחרי ראיון עבודה לתפקיד ${v(d.jobTitle)}${v(d.company) ? ' בחברת ' + v(d.company) : ''}.\n`;
    p += `הראיון היה ${d.when || 'היום'}. ההודעה תישלח כ${channels[d.channel] || 'מייל'}.\n\n`;
    p += 'כללים:\n';
    p += '- אל תמציא שום פרט, נושא שיחה, ניסיון או הישג שלא כתבתי.\n';
    p += `- טון: ${tones[d.tone] || tones.formal}.\n`;
    p += d.channel === 'email'
      ? '- message: מייל של 80–150 מילים, כולל פנייה בשם וחתימה עם השם שלי.\n'
      : '- message: הודעה קצרה של 40–80 מילים, בלי שורת נושא, מתאימה להודעה בטלפון.\n';
    p += '- אזכר פרט אחד ספציפי מהשיחה, כדי שהמראיין יזכור אותי.\n';
    if (v(d.forgot)) p += '- שלב בעדינות את מה ששכחתי להגיד, במשפט אחד.\n';
    p += `- ${feelings[d.feeling] || feelings.good}\n`;
    p += '- בלי קלישאות ובלי חנופה.\n';
    p += '\nמבנה:\n';
    p += '- subject: שורת נושא (רק אם זה מייל; אחרת מחרוזת ריקה).\n';
    p += '- message: ההודעה המלאה.\n';
    p += '- short_version: גרסה קצרה מאוד (עד 35 מילים) לוואטסאפ או SMS.\n';
    p += '- followup: הודעת מעקב קצרה ומנומסת, לשליחה אם לא חזרו אליי תוך כשבוע.\n';
    p += '\nפורמט התשובה:\n';
    p += 'החזר JSON בלבד, בתוך בלוק קוד אחד, בדיוק במבנה הזה (שמות השדות באנגלית). שדה ריק – מחרוזת ריקה.\n';
    p += '```json\n' + JSON.stringify(schema, null, 2) + '\n```\n\n';

    p += '=== המידע שלי ===\n';
    p += `שם: ${v(d.fullName)}\n`;
    if (v(d.interviewer)) p += `המראיין: ${v(d.interviewer)}\n`;
    if (v(d.topics)) p += `\nעל מה דיברנו:\n${v(d.topics)}\n`;
    if (v(d.forgot)) p += `\nמה ששכחתי להגיד:\n${v(d.forgot)}\n`;
    return p;
  },

  renderResult(R, d) {
    const en = d.lang === 'en';
    const s = x => (typeof x === 'string' ? x.trim() : '');
    const paras = x => s(x).split(/\n+/).filter(Boolean).map(t => el('p', {}, t));
    const block = (key, title, content, extra) => el('div', { class: 'msg-block' },
      el('section', { 'data-key': key, 'data-copy': key }, el('h3', {}, title), ...content),
      copyButton(() => sectionText(key)), extra || null);
    const T = { msg: { email: '✉️ המייל', whatsapp: '💬 ההודעה', linkedin: '💼 ההודעה' }[d.channel] || '✉️ ההודעה' };

    return el('div', { dir: en ? 'ltr' : 'rtl', lang: en ? 'en' : 'he', class: 'letter thanks' },
      el('section', { 'data-key': 'header' },
        el('h2', { class: 'cv-name' }, 'מכתב תודה'),
        el('div', { class: 'cv-contact' },
          [s(d.jobTitle), s(d.company), s(d.interviewer)].filter(Boolean).join(' · '))),
      s(R.subject) ? block('subject', 'שורת נושא', [el('p', {}, s(R.subject))]) : null,
      block('message', T.msg, paras(R.message)),
      el('p', { class: 'note no-print' }, '⏰ מומלץ לשלוח עד 24 שעות אחרי הראיון.'),
      block('short', '📱 גרסה קצרה (וואטסאפ / SMS)', paras(R.short_version)),
      block('followup', '🔁 הודעת מעקב (אם לא חזרו אליך תוך שבוע)', paras(R.followup)),
      el('div', { class: 'next-tools no-print' },
        el('h3', {}, 'עוד כלים:'),
        el('a', { class: 'btn secondary', href: '/interview/' }, '🎯 הכנה לראיון'), ' ',
        el('a', { class: 'btn secondary', href: '/cover-letter/' }, '✍️ מכתב מקדים')));
  }
};

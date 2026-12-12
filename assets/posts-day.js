/* דף "הפוסט של היום" – מציג פוסט אחד מתוך תוכנית, מהקישור עצמו (אחרי ה-#).
   סימון "פרסמתי" נשמר רק בדפדפן הזה. */

(async function () {
  const root = document.getElementById('day');
  const fail = () => {
    root.replaceChildren(el('h1', {}, 'הקישור לא תקין'),
      el('p', {}, 'נראה שהקישור נחתך. פתח אותו שוב מהיומן או מהמייל, או צור תוכנית חדשה.'),
      el('a', { class: 'btn', href: '/posts/' }, '📣 למחולל הפוסטים'));
  };
  const hash = location.hash.slice(1);
  if (!hash) return fail();
  let d;
  try { d = await postsDecode(hash); } catch (e) { return fail(); }
  if (!d || !d.p) return fail();

  const p = d.p;
  const key = 'bulu-posted-' + d.id;
  let posted = [];
  try { posted = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
  const dt = /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? new Date(p.date + 'T12:00:00') : null;
  const dateText = dt ? dt.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const late = dt && dt < today;

  // תצוגה: שורת האשטאגים בתצוגה נכונה גם כשיש בה אנגלית
  const show = text => el('div', { class: 'day-text' }, ...text.split('\n').map(line =>
    /^#\S/.test(line) ? el('div', { class: 'day-tags' }, ...line.split(' ').map(t => el('bdi', {}, t + ' ')))
      : el('div', {}, line || '\u00a0')));
  const box = (title, text, label, extra) => el('div', { class: 'day-box' },
    el('div', { class: 'day-box-head' }, el('strong', {}, title), copyButton(() => text, label)),
    extra || show(text));

  const progress = el('p', { class: 'day-progress' });
  const doneBtn = el('button', { type: 'button', class: 'btn' });
  const paint = () => {
    const done = posted.includes(d.i);
    doneBtn.textContent = done ? '✓ פורסם (לחץ לביטול)' : '✅ פרסמתי את הפוסט';
    doneBtn.classList.toggle('secondary', done);
    progress.textContent = posted.length
      ? `פרסמת ${posted.length} מתוך ${d.n} פוסטים בתוכנית${posted.length === d.n ? ' – כל הכבוד! 🎉' : ' 💪'}`
      : `פוסט ${d.i + 1} מתוך ${d.n} בתוכנית`;
  };
  doneBtn.addEventListener('click', () => {
    posted = posted.includes(d.i) ? posted.filter(x => x !== d.i) : [...posted, d.i];
    try { localStorage.setItem(key, JSON.stringify(posted)); } catch (e) {}
    paint();
  });
  paint();

  const script = p.script && p.script.length ? el('table', {},
    el('thead', {}, el('tr', {}, el('th', {}, 'שניות'), el('th', {}, 'מה רואים'), el('th', {}, 'מה אומרים / כתוב'))),
    el('tbody', {}, ...p.script.map(r => el('tr', {}, el('td', { dir: 'ltr' }, r.t), el('td', {}, r.v), el('td', {}, r.s))))) : null;

  document.title = `פוסט ${d.i + 1} – ${d.b || 'הפוסט של היום'} | BULU`;
  root.replaceChildren(...[
    el('h1', {}, `📣 פוסט ${d.i + 1}` + (d.net ? ` ל${d.net}` : '')),
    el('p', { class: 'lead' }, [d.b, dateText].filter(Boolean).join(' · ')),
    late ? el('p', { class: 'note' }, 'התאריך של הפוסט הזה כבר עבר. לא נורא, אפשר לפרסם אותו גם היום.') : null,
    [p.goal, p.occasion].filter(Boolean).length ? el('p', { class: 'hint' }, [p.goal, p.occasion].filter(Boolean).join(' · ')) : null,
    box('📝 הפוסט המלא', postsText(p), '📋 העתק את הפוסט'),
    p.tags.length ? box('#️⃣ האשטאגים', p.tags.join(' '), '📋 העתק') : null,
    script ? el('div', { class: 'day-box' }, el('strong', {}, '🎬 תסריט לסרטון'), script) : null,
    p.img ? box('📷 רעיון לתמונה', p.img, '📋 העתק') : null,
    el('div', { class: 'day-done' }, doneBtn, progress),
    el('div', { class: 'next-tools' },
      el('h3', {}, 'עוד לעסק שלך:'),
      el('a', { class: 'btn secondary', href: '/posts/' }, '📣 תוכנית חדשה'), ' ',
      el('a', { class: 'btn secondary', href: '/whatsapp-qr/' }, '💬 QR לוואטסאפ'), ' ',
      el('a', { class: 'btn secondary', href: '/' }, 'כל הכלים'))].filter(Boolean));
})();

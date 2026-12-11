/* מעקב מועמדויות לעבודה – BULU
   הכול נשמר רק בדפדפן (bulu-jobs). אפשר לייצא ל-CSV ולגבות לקובץ. */

const JOB_STATUSES = [
  { v: 'מעוניין', c: '#8a94a6' },
  { v: 'נשלחו קורות חיים', c: '#2f80ed' },
  { v: 'שיחת סינון', c: '#7b5cff' },
  { v: 'ראיון', c: '#e0650c' },
  { v: 'מבחן / משימה', c: '#b08900' },
  { v: 'הצעה', c: '#1fa967' },
  { v: 'התקבלתי', c: '#12804c' },
  { v: 'נדחה', c: '#d33' },
  { v: 'ויתרתי', c: '#999' }
];
const JOB_DONE = ['התקבלתי', 'נדחה', 'ויתרתי'];

function createJobs(root) {
  const st = Object.assign({ items: [], filter: '', q: '' }, loadData('jobs'));
  const save = () => saveData('jobs', st);
  const today = () => postsISO(new Date());
  const addDays = (iso, n) => { const d = postsParse(iso) || new Date(); d.setDate(d.getDate() + n); return postsISO(d); };
  const fmt = iso => { const d = postsParse(iso); return d ? d.toLocaleDateString('he-IL') : ''; };
  const color = s => (JOB_STATUSES.find(x => x.v === s) || JOB_STATUSES[0]).c;
  const due = j => j.followup && !JOB_DONE.includes(j.status) && j.followup <= today();

  const top = el('div');
  const listBox = el('div');
  let editing = null; // id של כרטיס בעריכה, או 'new'

  function form(j) {
    const draft = Object.assign({}, j);
    const inp = (key, label, attrs, tag) => {
      const i = el(tag || 'input', attrs || {});
      i.value = draft[key] || '';
      i.addEventListener('input', () => { draft[key] = i.value; });
      return el('div', { class: 'field' }, el('label', {}, label), i);
    };
    const status = el('select');
    JOB_STATUSES.forEach(s => status.append(el('option', { value: s.v }, s.v)));
    status.value = draft.status;
    status.addEventListener('change', () => { draft.status = status.value; });
    const err = el('p', { class: 'error' });
    return el('div', { class: 'card job-form' },
      el('h2', {}, j.id ? 'עריכת מועמדות' : 'מועמדות חדשה'),
      el('div', { class: 'sign-row two' }, inp('role', 'תפקיד *'), inp('company', 'חברה *')),
      el('div', { class: 'sign-row' },
        el('div', { class: 'field' }, el('label', {}, 'סטטוס'), status),
        inp('date', 'תאריך הגשה', { type: 'date' }),
        inp('followup', 'תזכורת לפולואפ', { type: 'date' })),
      el('div', { class: 'sign-row two' },
        inp('source', 'איך הגעתי', { placeholder: 'למשל: לינקדאין, AllJobs, חבר' }),
        inp('link', 'קישור למודעה', { dir: 'ltr', type: 'url' })),
      el('div', { class: 'sign-row two' },
        inp('contact', 'איש קשר', { placeholder: 'שם, טלפון או מייל' }),
        inp('salary', 'שכר מבוקש / מוצע')),
      inp('notes', 'הערות', { rows: 3 }, 'textarea'),
      err,
      el('div', { class: 'nav' },
        el('button', { type: 'button', class: 'btn', onclick: () => {
          if (!(draft.role || '').trim() || !(draft.company || '').trim()) { err.textContent = 'צריך למלא תפקיד וחברה.'; return; }
          if (j.id) Object.assign(j, draft);
          else st.items.unshift(Object.assign(draft, { id: Date.now().toString(36) }));
          editing = null; save(); render();
        } }, 'שמור'),
        el('button', { type: 'button', class: 'btn secondary', onclick: () => { editing = null; render(); } }, 'ביטול'),
        j.id ? el('button', { type: 'button', class: 'link danger', onclick: () => {
          if (!confirm('למחוק את המועמדות?')) return;
          st.items = st.items.filter(x => x !== j); editing = null; save(); render();
        } }, 'מחק') : el('span')));
  }

  function card(j) {
    if (editing === j.id) return form(j);
    const status = el('select', { class: 'job-status', style: 'border-color:' + color(j.status) + ';color:' + color(j.status) });
    JOB_STATUSES.forEach(s => status.append(el('option', { value: s.v }, s.v)));
    status.value = j.status;
    status.addEventListener('change', () => {
      j.status = status.value;
      if (!JOB_DONE.includes(j.status)) j.followup = addDays(today(), 7);
      save(); render();
    });
    const next = j.status === 'מעוניין' ? ['/cover-letter/', '✉️ מכתב מקדים']
      : ['שיחת סינון', 'ראיון', 'מבחן / משימה'].includes(j.status) ? ['/interview/', '🎯 הכנה לראיון'] : null;
    return el('div', { class: 'job-card' + (due(j) ? ' due' : '') + (JOB_DONE.includes(j.status) ? ' done' : '') },
      el('div', { class: 'job-main' },
        el('div', {},
          el('strong', { class: 'job-role' }, j.role),
          el('div', { class: 'job-company' }, j.company + (j.source ? ' · ' + j.source : ''))),
        status),
      el('div', { class: 'job-meta' },
        j.date ? el('span', {}, 'הוגש: ' + fmt(j.date)) : null,
        j.followup && !JOB_DONE.includes(j.status)
          ? el('span', { class: due(j) ? 'job-due' : '' }, (due(j) ? '⏰ הגיע הזמן לפולואפ: ' : 'פולואפ: ') + fmt(j.followup)) : null,
        j.contact ? el('span', {}, '👤 ' + j.contact) : null,
        j.salary ? el('span', {}, '💰 ' + j.salary) : null),
      j.notes ? el('p', { class: 'job-notes' }, j.notes) : null,
      el('div', { class: 'job-actions' },
        el('button', { type: 'button', class: 'link', onclick: () => { editing = j.id; render(); } }, '✎ עריכה'),
        j.link ? el('a', { class: 'link', href: /^https?:/i.test(j.link) ? j.link : 'https://' + j.link, target: '_blank', rel: 'noopener' }, '🔗 המודעה') : null,
        next ? el('a', { class: 'link', href: next[0] }, next[1]) : null,
        j.status === 'ראיון' ? el('a', { class: 'link', href: '/thank-you/' }, '🙏 מכתב תודה אחרי ראיון') : null));
  }

  function render() {
    // סיכום
    const counts = {};
    st.items.forEach(j => { counts[j.status] = (counts[j.status] || 0) + 1; });
    const active = st.items.filter(j => !JOB_DONE.includes(j.status)).length;
    const dueN = st.items.filter(due).length;
    top.innerHTML = '';
    top.append(
      el('div', { class: 'job-stats' },
        el('div', {}, el('b', {}, String(st.items.length)), 'סה"כ'),
        el('div', {}, el('b', {}, String(active)), 'בתהליך'),
        el('div', {}, el('b', {}, String((counts['ראיון'] || 0) + (counts['שיחת סינון'] || 0))), 'בשלב ראיון'),
        el('div', { class: dueN ? 'warn' : '' }, el('b', {}, String(dueN)), 'לפולואפ היום')),
      el('div', { class: 'job-tools' },
        el('button', { type: 'button', class: 'btn', onclick: () => { editing = 'new'; render(); window.scrollTo(0, top.offsetTop); } }, '+ מועמדות חדשה'),
        (() => {
          const s = el('input', { type: 'search', placeholder: 'חיפוש תפקיד או חברה' });
          s.value = st.q || '';
          s.addEventListener('input', () => { st.q = s.value; save(); paintList(); });
          return s;
        })(),
        (() => {
          const f = el('select');
          [['', 'כל הסטטוסים'], ['active', 'רק בתהליך'], ['due', 'לפולואפ'], ...JOB_STATUSES.map(x => [x.v, x.v])]
            .forEach(([v, l]) => f.append(el('option', { value: v }, l + (counts[v] ? ` (${counts[v]})` : ''))));
          f.value = st.filter || '';
          f.addEventListener('change', () => { st.filter = f.value; save(); paintList(); });
          return f;
        })()));
    paintList();
  }

  function paintList() {
    listBox.innerHTML = '';
    if (editing === 'new') listBox.append(form({ status: 'נשלחו קורות חיים', date: today(), followup: addDays(today(), 7) }));
    const q = (st.q || '').trim();
    const items = st.items.filter(j =>
      (!st.filter || (st.filter === 'active' ? !JOB_DONE.includes(j.status) : st.filter === 'due' ? due(j) : j.status === st.filter)) &&
      (!q || (j.role + ' ' + j.company).includes(q)));
    // קודם מה שדורש פולואפ, אחר כך בתהליך, ובסוף מה שנסגר
    items.sort((a, b) => (due(b) - due(a)) || (JOB_DONE.includes(a.status) - JOB_DONE.includes(b.status)) || ((b.date || '') > (a.date || '') ? 1 : -1));
    if (!st.items.length && editing !== 'new') {
      listBox.append(el('div', { class: 'card center' },
        el('p', {}, 'עוד אין מועמדויות. הוסף את הראשונה, ונזכיר לך מתי לעשות פולואפ.')));
    } else if (!items.length && editing !== 'new') {
      listBox.append(el('p', { class: 'hint center' }, 'אין מועמדויות שמתאימות לסינון.'));
    }
    items.forEach(j => listBox.append(card(j)));
  }

  // ייצוא וגיבוי
  const csv = () => {
    const cols = [['role', 'תפקיד'], ['company', 'חברה'], ['status', 'סטטוס'], ['date', 'תאריך הגשה'], ['followup', 'פולואפ'],
      ['source', 'מקור'], ['link', 'קישור'], ['contact', 'איש קשר'], ['salary', 'שכר'], ['notes', 'הערות']];
    const q = v => '"' + String(v || '').replace(/"/g, '""') + '"';
    const text = '﻿' + [cols.map(c => q(c[1])).join(','), ...st.items.map(j => cols.map(c => q(j[c[0]])).join(','))].join('\r\n');
    dl(new Blob([text], { type: 'text/csv;charset=utf-8' }), 'מעקב מועמדויות.csv');
  };
  const backup = () => dl(new Blob([JSON.stringify({ app: 'bulu-jobs', items: st.items }, null, 1)], { type: 'application/json' }), 'גיבוי מועמדויות.json');
  const dl = (blob, name) => {
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  const restoreIn = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
  restoreIn.addEventListener('change', async () => {
    const f = restoreIn.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!Array.isArray(j.items)) throw 0;
      const ids = new Set(st.items.map(x => x.id));
      const added = j.items.filter(x => x && x.id && !ids.has(x.id));
      st.items.push(...added); save(); render();
      alert(`נוספו ${added.length} מועמדויות מהגיבוי.`);
    } catch (e) { alert('הקובץ לא נראה כמו גיבוי של מעקב המועמדויות.'); }
    restoreIn.value = '';
  });

  root.append(top, listBox,
    el('div', { class: 'job-export' },
      el('button', { type: 'button', class: 'btn secondary', onclick: csv }, '⬇ ייצוא לאקסל (CSV)'),
      el('button', { type: 'button', class: 'btn secondary', onclick: backup }, '💾 גיבוי לקובץ'),
      el('button', { type: 'button', class: 'btn secondary', onclick: () => restoreIn.click() }, '📂 שחזור מגיבוי'),
      restoreIn),
    el('p', { class: 'hint center' }, 'הרשימה נשמרת רק בדפדפן הזה. כדי לא לאבד אותה (או כדי לעבור למחשב אחר), שמור גיבוי לקובץ מדי פעם.'),
    el('div', { class: 'next-tools' },
      el('h3', {}, 'כלים למחפשי עבודה:'),
      el('a', { class: 'btn secondary', href: '/cv/' }, '📄 קורות חיים'), ' ',
      el('a', { class: 'btn secondary', href: '/cover-letter/' }, '✉️ מכתב מקדים'), ' ',
      el('a', { class: 'btn secondary', href: '/interview/' }, '🎯 הכנה לראיון'), ' ',
      el('a', { class: 'btn secondary', href: '/linkedin/' }, '💼 פרופיל לינקדאין')));
  render();
}

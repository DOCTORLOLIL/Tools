/* מחולל הצעת מחיר – BULU
   הכול בדפדפן. הטיוטה נשמרת רק ב-localStorage (bulu-quote). */

function createQuote(root) {
  const biz = bizLoad();
  const today = () => postsISO(new Date());
  const q = Object.assign({
    num: '1001', date: today(), valid: '30',
    client: { name: '', contact: '', phone: '', email: '', address: '' },
    title: '', items: [{ desc: '', qty: '1', price: '' }],
    discount: '', vatMode: 'add', vatRate: '18',
    terms: 'תשלום: 50% מקדמה עם אישור ההצעה, היתרה בסיום העבודה.', notes: ''
  }, loadData('quote'));
  if (biz.idType === 'עוסק פטור' && !q._vatSet) q.vatMode = 'exempt';
  const save = () => saveData('quote', q);

  const ils = v => '₪' + (Math.round(v * 100) / 100).toLocaleString('he-IL', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = x => { const n = parseFloat(String(x).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
  const fmtDate = iso => { const d = postsParse(iso); return d ? d.toLocaleDateString('he-IL') : ''; };

  function totals() {
    const lines = q.items.map(i => num(i.qty) * num(i.price));
    const sub = lines.reduce((a, b) => a + b, 0);
    const disc = sub * Math.min(num(q.discount), 100) / 100;
    const after = sub - disc;
    const r = num(q.vatRate) / 100;
    let vat = 0, total = after, beforeVat = after;
    if (q.vatMode === 'add') { vat = after * r; total = after + vat; }
    else if (q.vatMode === 'included') { beforeVat = after / (1 + r); vat = after - beforeVat; }
    return { lines, sub, disc, after, vat, total, beforeVat };
  }

  /* ===== המסמך ===== */
  const sheet = el('div', { class: 'sheet quote-sheet', dir: 'rtl', lang: 'he' });
  function paint() {
    const t = totals();
    const until = (() => { const d = postsParse(q.date); if (!d || !num(q.valid)) return ''; d.setDate(d.getDate() + num(q.valid)); return d.toLocaleDateString('he-IL'); })();
    const items = q.items.map((it, i) => [it, t.lines[i]]).filter(([it]) => (it.desc || '').trim() || num(it.price));
    const row = (l, v, cls) => el('tr', { class: cls || '' }, el('td', {}, l), el('td', {}, v));
    const vatLabel = `מע"מ (${num(q.vatRate)}%)`;
    sheet.innerHTML = '';
    sheet.append(...[
      el('div', { class: 'q-head' },
        el('div', {},
          el('h2', { class: 'cv-name' }, biz.name || 'שם העסק'),
          el('div', { class: 'q-biz' },
            [biz.idType && biz.idNum ? `${biz.idType} ${biz.idNum}` : '', biz.phone, biz.email, biz.web, biz.address].filter(Boolean).join(' · '))),
        biz.logo ? el('img', { src: biz.logo, class: 'q-logo', alt: '' }) : null),
      el('div', { class: 'q-title-row' },
        el('h3', {}, 'הצעת מחיר' + (q.num ? ' מס\' ' + q.num : '')),
        el('div', { class: 'q-dates' }, 'תאריך: ' + fmtDate(q.date), until ? el('br') : null, until ? 'בתוקף עד: ' + until : null)),
      el('div', { class: 'q-client' },
        el('strong', {}, 'לכבוד: '), q.client.name || '________',
        ...[q.client.contact && ('איש קשר: ' + q.client.contact), q.client.phone, q.client.email, q.client.address]
          .filter(Boolean).map(x => el('span', {}, ' · ' + x))),
      q.title ? el('p', { class: 'q-subject' }, el('strong', {}, 'הנדון: '), q.title) : null,
      el('table', { class: 'q-items' },
        el('thead', {}, el('tr', {}, ...['#', 'תיאור', 'כמות', 'מחיר ליחידה', 'סה"כ'].map(h => el('th', {}, h)))),
        el('tbody', {}, ...(items.length ? items : [[{ desc: '', qty: '', price: '' }, 0]]).map(([it, sum], i) => el('tr', {},
          el('td', {}, String(i + 1)), el('td', { class: 'q-desc' }, it.desc || ''),
          el('td', {}, it.qty || ''), el('td', {}, num(it.price) ? ils(num(it.price)) : ''), el('td', {}, sum ? ils(sum) : ''))))),
      el('table', { class: 'q-totals' }, el('tbody', {},
        t.disc ? row('סכום ביניים', ils(t.sub)) : null,
        t.disc ? row(`הנחה (${num(q.discount)}%)`, '-' + ils(t.disc)) : null,
        q.vatMode === 'add' ? row('סה"כ לפני מע"מ', ils(t.after)) : null,
        q.vatMode === 'add' ? row(vatLabel, ils(t.vat)) : null,
        q.vatMode === 'included' ? row('מתוכו ' + vatLabel, ils(t.vat)) : null,
        row(q.vatMode === 'add' ? 'סה"כ לתשלום כולל מע"מ' : q.vatMode === 'included' ? 'סה"כ לתשלום (כולל מע"מ)' : 'סה"כ לתשלום', ils(t.total), 'q-total'))),
      q.vatMode === 'exempt' ? el('p', { class: 'q-note' }, 'עוסק פטור – לא נגבה מע"מ.') : null,
      q.terms ? el('div', { class: 'q-block' }, el('h3', {}, 'תנאים'), ...q.terms.split('\n').filter(Boolean).map(x => el('p', {}, x))) : null,
      q.notes ? el('div', { class: 'q-block' }, el('h3', {}, 'הערות'), ...q.notes.split('\n').filter(Boolean).map(x => el('p', {}, x))) : null,
      el('div', { class: 'q-sign' },
        el('div', {}, 'אישור הלקוח: ____________________'),
        el('div', {}, 'תאריך: ____________'),
        el('div', {}, 'חתימה: ____________')),
      el('p', { class: 'disclaimer' }, 'הצעת מחיר זו אינה חשבונית מס ואינה קבלה.')].filter(Boolean));
  }

  /* ===== טופס ===== */
  const form = el('div', { class: 'card doc-form no-print' });
  const changed = () => { save(); paint(); };
  const inp = (obj, key, label, attrs, tag) => {
    const i = el(tag || 'input', attrs || {});
    i.value = obj[key] ?? '';
    i.addEventListener('input', () => { obj[key] = i.value; changed(); });
    return el('div', { class: 'field' }, el('label', {}, label), i);
  };

  function itemsBox() {
    const box = el('div', { class: 'q-edit-items' });
    q.items.forEach((it, i) => {
      box.append(el('div', { class: 'q-item' },
        inp(it, 'desc', 'תיאור ' + (i + 1), { placeholder: 'למשל: עיצוב לוגו' }),
        inp(it, 'qty', 'כמות', { inputmode: 'decimal' }),
        inp(it, 'price', 'מחיר ליחידה (₪)', { inputmode: 'decimal' }),
        q.items.length > 1 ? el('button', { type: 'button', class: 'link danger', title: 'הסר',
          onclick: () => { q.items.splice(i, 1); changed(); renderForm(); } }, '✕') : el('span')));
    });
    const last = (() => { try { return JSON.parse(localStorage.getItem('bulu-pricing-last') || 'null'); } catch (e) { return null; } })();
    box.append(el('div', { class: 'nav' },
      el('button', { type: 'button', class: 'btn secondary', onclick: () => { q.items.push({ desc: '', qty: '1', price: '' }); changed(); renderForm(); } }, '+ הוסף שורה'),
      last && last.rec ? el('button', { type: 'button', class: 'link', onclick: () => {
        q.items.push({ desc: last.mode === 'hour' ? 'שעת עבודה' : 'יחידה', qty: '1', price: String(Math.round(last.rec)) });
        changed(); renderForm();
      } }, `➕ מחיר מומלץ ממחשבון התמחור (₪${Math.round(last.rec)})`) : null));
    return box;
  }

  function renderForm() {
    form.innerHTML = '';
    const vat = el('select');
    [['add', 'מחירים לפני מע"מ (המע"מ מתווסף)'], ['included', 'מחירים כוללים מע"מ'], ['exempt', 'עוסק פטור – בלי מע"מ']]
      .forEach(([v, l]) => vat.append(el('option', { value: v }, l)));
    vat.value = q.vatMode;
    vat.addEventListener('change', () => { q.vatMode = vat.value; q._vatSet = 1; changed(); renderForm(); });

    form.append(
      el('details', biz.name ? { class: 'biz-details' } : { class: 'biz-details', open: '' },
        el('summary', {}, '🏪 פרטי העסק שלי' + (biz.name ? ': ' + biz.name : '')),
        bizForm(biz, () => {
          if (biz.idType === 'עוסק פטור' && !q._vatSet && q.vatMode !== 'exempt') { q.vatMode = 'exempt'; changed(); renderForm(); }
          else paint();
        })),
      el('h2', {}, 'הלקוח'),
      el('div', { class: 'sign-row two' }, inp(q.client, 'name', 'שם הלקוח / החברה'), inp(q.client, 'contact', 'איש קשר')),
      el('div', { class: 'sign-row' },
        inp(q.client, 'phone', 'טלפון', { type: 'tel', dir: 'ltr' }),
        inp(q.client, 'email', 'מייל', { type: 'email', dir: 'ltr' }),
        inp(q.client, 'address', 'כתובת')),
      el('h2', {}, 'ההצעה'),
      el('div', { class: 'sign-row' },
        inp(q, 'num', 'מספר הצעה', { dir: 'ltr' }),
        inp(q, 'date', 'תאריך', { type: 'date' }),
        inp(q, 'valid', 'תוקף (ימים)', { inputmode: 'numeric' })),
      inp(q, 'title', 'הנדון (לא חובה)', { placeholder: 'למשל: שיפוץ מטבח' }),
      itemsBox(),
      el('div', { class: 'sign-row' },
        inp(q, 'discount', 'הנחה (%)', { inputmode: 'decimal' }),
        el('div', { class: 'field' }, el('label', {}, 'מע"מ'), vat),
        q.vatMode !== 'exempt' ? inp(q, 'vatRate', 'שיעור מע"מ (%)', { inputmode: 'decimal' }) : el('span')),
      inp(q, 'terms', 'תנאי תשלום ותנאים', { rows: 3 }, 'textarea'),
      inp(q, 'notes', 'הערות (לא חובה)', { rows: 2 }, 'textarea'),
      el('div', { class: 'nav' },
        el('button', { type: 'button', class: 'btn', onclick: () => window.print() }, '⬇ הורד PDF / הדפס'),
        el('button', { type: 'button', class: 'btn secondary', onclick: shareWa }, '💬 שלח בוואטסאפ'),
        el('button', { type: 'button', class: 'link danger', onclick: newQuote }, 'הצעה חדשה')),
      el('p', { class: 'hint' }, 'בהדפסה בחר "שמור כ-PDF". בוואטסאפ נשלח סיכום בטקסט, ואת ה-PDF אפשר לצרף ידנית.'));
  }

  function newQuote() {
    if (!confirm('להתחיל הצעה חדשה? פרטי הלקוח והשורות יימחקו (פרטי העסק נשמרים).')) return;
    q.num = String((parseInt(q.num, 10) || 1000) + 1);
    q.date = today(); q.title = ''; q.notes = ''; q.discount = '';
    q.client = { name: '', contact: '', phone: '', email: '', address: '' };
    q.items = [{ desc: '', qty: '1', price: '' }];
    changed(); renderForm();
  }

  function shareWa() {
    const t = totals();
    const lines = q.items.filter(i => (i.desc || '').trim() || num(i.price))
      .map(i => `• ${i.desc || 'פריט'}${num(i.qty) !== 1 ? ' ×' + i.qty : ''}: ${ils(num(i.qty) * num(i.price))}`);
    const text = [
      `שלום${q.client.name ? ' ' + q.client.name : ''},`,
      `מצורפת הצעת מחיר${q.num ? ' מס\' ' + q.num : ''}${biz.name ? ' מ' + biz.name : ''}${q.title ? ' – ' + q.title : ''}:`,
      '', ...lines, '',
      `סה"כ לתשלום: ${ils(t.total)}${q.vatMode === 'add' ? ' (כולל מע"מ)' : ''}`,
      q.valid ? `ההצעה בתוקף ${q.valid} ימים.` : '',
      '', biz.name ? biz.name + (biz.phone ? ' · ' + biz.phone : '') : ''
    ].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n');
    const n = bizWaNum(q.client.phone);
    window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }

  root.classList.add('doc-layout');
  root.append(form, sheet);
  renderForm();
  paint();
}

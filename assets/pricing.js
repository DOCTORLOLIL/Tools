/* מחשבון תמחור לעסק קטן – bulu.ltd
   הכול מחושב בדפדפן. הטיוטה נשמרת רק ב-localStorage (bulu-pricing). */
(function () {
  const ID = 'pricing';
  const WORKDAYS_YEAR = 260; // 5 ימי עבודה בשבוע

  const DEFAULTS = {
    mode: 'hour',
    rent: '', car: '', phone: '', software: '', insurance: '', accounting: '', bl: '', other: '',
    net: '', tax: 10, vat: 18, exempt: false,
    hours: 160, billPct: 70, vacDays: 24, current: '',
    wCount: '', wWage: '', wJobHours: '', wTravel: '', wJobs: '',
    material: '', laborMin: '', pack: '', feePct: '', units: '', profitPct: 30
  };

  const FIXED = [
    ['rent', 'שכירות (משרד/חנות/סטודיו)'],
    ['car', 'רכב ודלק'],
    ['phone', 'טלפון ואינטרנט'],
    ['software', 'תוכנות ומנויים'],
    ['insurance', 'ביטוחים'],
    ['accounting', 'הנהלת חשבונות'],
    ['bl', 'ביטוח לאומי ומס בריאות'],
    ['other', 'אחר']
  ];

  let d = Object.assign({}, DEFAULTS, loadData(ID));
  const save = () => saveData(ID, d);
  const n = k => { const v = parseFloat(d[k]); return isFinite(v) && v > 0 ? v : 0; };

  const ils = v => {
    if (!isFinite(v)) return '—';
    const dec = Math.abs(v) < 100 ? 2 : 0;
    return '₪' + v.toLocaleString('he-IL', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  };
  const num = (v, dec = 0) => isFinite(v) ? v.toLocaleString('he-IL', { maximumFractionDigits: dec }) : '—';

  /* ===== חישוב ===== */
  function calc() {
    const fixed = FIXED.reduce((s, [k]) => s + n(k), 0);
    const taxRate = Math.min(n('tax'), 90) / 100;
    const gross = n('net') / (1 - taxRate);          // הכנסה לפני מס הכנסה
    const vat = d.exempt ? 0 : n('vat') / 100;
    const r = { fixed, gross, net: n('net'), taxAmt: gross - n('net'), vat, ok: true };

    if (d.mode === 'hour') {
      const bill = n('hours') * Math.min(n('billPct'), 100) / 100 * Math.max(0, 1 - n('vacDays') / WORKDAYS_YEAR);
      r.bill = bill;
      // עובדים: שכר לכל עבודה, כולל שעות הנסיעה שמשלמים עליהן
      r.wJob = n('wCount') * n('wWage') * (n('wJobHours') + n('wTravel'));
      r.wTravelJob = n('wCount') * n('wWage') * n('wTravel');
      r.workers = r.wJob * n('wJobs');
      const costs = fixed + r.workers;
      if (!bill) { r.ok = false; r.msg = 'כדי לחשב, מלא שעות עבודה בחודש ואחוז שעות מחויבות.'; return r; }
      r.min = costs / bill;
      r.rec = (costs + gross) / bill;
      r.recVat = r.rec * (1 + vat);
      if (n('current')) {
        r.cur = n('current');
        r.curHours = (costs + gross) / r.cur;
      }
      r.bar = [['עלויות קבועות', fixed, 'c1'], ...(r.workers ? [['עובדים', r.workers, 'c4']] : []), ['מס הכנסה (משוער)', r.taxAmt, 'c2'], ['נטו לכיס', r.net, 'c3']];
    } else {
      const units = n('units'), fee = Math.min(n('feePct'), 90) / 100;
      const variable = n('material') + n('pack');
      r.units = units; r.variable = variable; r.fee = fee;
      if (!units) { r.ok = false; r.msg = 'כדי לחשב, מלא כמה יחידות אתה צפוי למכור בחודש.'; return r; }
      r.fixedPerUnit = fixed / units;
      r.min = (variable + r.fixedPerUnit) / (1 - fee);
      r.rec = r.min * (1 + n('profitPct') / 100);
      r.recVat = r.rec * (1 + vat);
      const contrib = r.rec * (1 - fee) - variable;   // מה נשאר מכל יחידה אחרי עלויות משתנות ועמלות
      r.contrib = contrib;
      r.beUnits = contrib > 0 ? fixed / contrib : Infinity;
      r.targetUnits = contrib > 0 && gross ? (fixed + gross) / contrib : null;
      r.profit = units * contrib - fixed;
      r.workHours = n('laborMin') ? (r.targetUnits || units) * n('laborMin') / 60 : 0;
      r.bar = [['עלויות קבועות', fixed, 'c1'], ['חומרים, אריזה ועמלות', units * (variable + r.rec * fee), 'c2'], ['רווח', Math.max(0, r.profit), 'c3']];
    }
    return r;
  }

  /* ===== טופס ===== */
  function input(key, label, hint, opts = {}) {
    const inp = el('input', {
      type: 'number', inputmode: 'decimal', min: '0', step: opts.step || 'any',
      id: 'f-' + key, placeholder: opts.ph || '0'
    });
    inp.value = d[key];
    inp.addEventListener('input', () => { d[key] = inp.value; save(); update(); });
    return el('div', { class: 'field' + (opts.cls ? ' ' + opts.cls : '') },
      el('label', { for: 'f-' + key }, label, opts.unit ? el('span', { class: 'unit' }, ' (' + opts.unit + ')') : null),
      hint ? el('span', { class: 'hint' }, hint) : null,
      inp);
  }

  function section(title, intro, ...fields) {
    return el('div', { class: 'card pr-section' },
      el('h2', {}, title), intro ? el('p', { class: 'intro' }, intro) : null,
      el('div', { class: 'pr-grid' }, ...fields));
  }

  let out;
  function render(root) {
    root.innerHTML = '';
    const tabs = el('div', { class: 'pr-tabs', role: 'tablist' },
      ...[['hour', '⏱️ שירות לפי שעה'], ['product', '📦 מוצר']].map(([m, t]) =>
        el('button', {
          type: 'button', role: 'tab', class: 'pr-tab' + (d.mode === m ? ' on' : ''),
          'aria-selected': String(d.mode === m),
          onclick: () => { d.mode = m; save(); render(root); }
        }, t)));

    const fixed = section('1. עלויות קבועות לחודש', 'מה יוצא לך כל חודש, גם אם לא מכרת כלום. ממוצע חודשי, בלי מע"מ.',
      ...FIXED.map(([k, l]) => input(k, l, null, { unit: '₪' })));

    const goal = section('2. היעד שלך', null,
      input('net', 'הכנסה נטו רצויה לחודש', 'כמה אתה רוצה שיישאר לך ביד אחרי הכול', { unit: '₪' }),
      input('tax', 'מס הכנסה משוער', 'לא בטוח? השאר 10%. רואה החשבון ידע להגיד במדויק', { unit: '%' }));

    const mode = d.mode === 'hour'
      ? section('3. זמן עבודה', 'לא כל שעה מחויבת: נסיעות, הצעות מחיר, שיווק ואדמיניסטרציה לוקחים זמן ולא משלמים עליהם.',
          input('hours', 'שעות עבודה בפועל בחודש', null, { unit: 'שעות' }),
          input('billPct', 'אחוז שעות שאפשר לחייב עליהן', 'אצל רוב העצמאים 60%–75%', { unit: '%' }),
          input('vacDays', 'ימי חופש, חגים ומחלה בשנה', null, { unit: 'ימים' }),
          input('current', 'כמה אתה גובה היום לשעה? (לא חובה)', 'כדי לבדוק אם המחיר הנוכחי מספיק', { unit: '₪' }))
      : section('3. המוצר', 'עלויות לכל יחידה שנמכרת.',
          input('material', 'עלות חומרים ליחידה', null, { unit: '₪' }),
          input('pack', 'אריזה ומשלוח ליחידה', 'אם הלקוח משלם משלוח בנפרד, השאר 0', { unit: '₪' }),
          input('laborMin', 'זמן עבודה ליחידה', 'כדי לבדוק כמה שעות עבודה זה דורש', { unit: 'דקות' }),
          input('feePct', 'עמלות סליקה או פלטפורמה', 'למשל Etsy, אשראי, ביט לעסקים', { unit: '%' }),
          input('units', 'כמה יחידות צפוי למכור בחודש', 'העלויות הקבועות יתחלקו ביניהן', { unit: 'יחידות' }),
          input('profitPct', 'אחוז רווח רצוי', 'רווח מעל העלות המלאה של היחידה', { unit: '%' }));

    const workers = d.mode === 'hour'
      ? section('3ב. עובדים בכל עבודה (לא חובה)', 'אם יש איתך עובדים בעבודות או באירועים. אל תשכח את זמן הנסיעה: משלמים עליו, והלקוח לא רואה אותו.',
          input('wCount', 'כמה עובדים יוצאים לכל עבודה', null, { unit: 'עובדים' }),
          input('wWage', 'עלות שעת עבודה לעובד', 'כולל עלויות מעביד, לא רק השכר לשעה', { unit: '₪' }),
          input('wJobHours', 'שעות עבודה לעובד בכל עבודה', null, { unit: 'שעות' }),
          input('wTravel', 'שעות נסיעה לעובד, הלוך וחזור', 'כולל זמן הקמה ופירוק אם לא ספרת אותו', { unit: 'שעות' }),
          input('wJobs', 'כמה עבודות בחודש', null, { unit: 'עבודות' }))
      : null;

    const vatBox = el('div', { class: 'card pr-section' },
      el('h2', {}, '4. מע"מ'),
      el('label', { class: 'agree' },
        (() => { const c = el('input', { type: 'checkbox', id: 'f-exempt' }); c.checked = !!d.exempt;
          c.addEventListener('change', () => { d.exempt = c.checked; save(); render(root); }); return c; })(),
        el('span', {}, 'אני עוסק פטור (לא גובה מע"מ)')),
      d.exempt ? el('p', { class: 'hint' }, 'עוסק פטור לא מוסיף מע"מ למחיר, אבל גם לא מקזז מע"מ על הוצאות.')
               : input('vat', 'שיעור מע"מ', 'ברירת המחדל היא השיעור הנוכחי בישראל. אפשר לעדכן', { unit: '%' }));

    out = el('div', { class: 'sheet pr-sheet', 'aria-live': 'polite' });

    const actions = el('div', { class: 'nav no-print' },
      el('button', { type: 'button', class: 'btn', onclick: () => window.print() }, '⬇️ הורד PDF / הדפס'),
      el('button', { type: 'button', class: 'btn secondary', onclick: () => {
        if (confirm('למחוק את כל מה שמילאת ולהתחיל מחדש?')) { d = Object.assign({}, DEFAULTS); save(); render(root); window.scrollTo(0, 0); }
      } }, '↺ התחל מחדש'));

    const next = el('p', { class: 'next-tools no-print' },
      'השלב הבא: ', el('a', { href: '/plan/' }, 'בנה תכנית עסקית מלאה עם המספרים האלה ←'));

    root.append(tabs, fixed, goal, mode, ...(workers ? [workers] : []), vatBox, out, actions, next);
    update();
  }

  /* ===== תוצאות ===== */
  function row(label, value, explain, cls) {
    return el('div', { class: 'pr-row' + (cls ? ' ' + cls : '') },
      el('div', { class: 'pr-row-top' }, el('span', { class: 'pr-label' }, label), el('b', { class: 'pr-val' }, value)),
      explain ? el('p', { class: 'pr-exp' }, explain) : null);
  }

  function bar(parts) {
    const total = parts.reduce((s, p) => s + p[1], 0);
    if (!total) return null;
    return el('div', { class: 'pr-barbox' },
      el('h3', {}, 'לאן הולך הכסף בחודש'),
      el('div', { class: 'pr-bar' }, ...parts.filter(p => p[1] > 0).map(([l, v, c]) =>
        el('span', { class: 'pr-seg ' + c, style: 'width:' + (v / total * 100).toFixed(2) + '%', title: l + ': ' + ils(v) }))),
      el('ul', { class: 'pr-legend' }, ...parts.map(([l, v, c]) =>
        el('li', {}, el('i', { class: c }), l + ': ' + ils(v) + ' (' + num(total ? v / total * 100 : 0) + '%)'))));
  }

  function update() {
    const r = calc();
    out.innerHTML = '';
    const unit = d.mode === 'hour' ? 'לשעה' : 'ליחידה';
    out.append(el('h2', { class: 'pr-title' }, d.mode === 'hour' ? 'התמחור שלך – שירות לפי שעה' : 'התמחור שלך – מוצר'));

    if (!r.ok) { out.append(el('p', { class: 'pr-empty' }, r.msg)); return; }
    try { localStorage.setItem('bulu-pricing-last', JSON.stringify({ rec: r.rec, mode: d.mode })); } catch (e) {} // לייבוא בהצעת מחיר

    out.append(
      row('מחיר מינימלי (נקודת איזון) ' + unit, ils(r.min), d.mode === 'hour'
        ? 'במחיר הזה אתה רק מכסה את העלויות הקבועות, ולא נשאר לך שקל. מתחת למחיר הזה אתה מפסיד.'
        : 'מכסה חומרים, אריזה, עמלות וחלק היחידה בעלויות הקבועות, בלי רווח. מתחת למחיר הזה אתה מפסיד על כל מכירה.'),
      row('מחיר מומלץ ' + unit, ils(r.rec), d.mode === 'hour'
        ? 'מכסה את העלויות הקבועות, את מס ההכנסה המשוער ואת הנטו שרצית.'
        : 'העלות המלאה של היחידה ועוד ' + num(n('profitPct')) + '% רווח.', 'main'),
      row(d.exempt ? 'מחיר ללקוח (עוסק פטור, בלי מע"מ)' : 'מחיר כולל מע"מ (' + num(n('vat'), 2) + '%)', ils(d.exempt ? r.rec : r.recVat),
        d.exempt ? 'כעוסק פטור, זה המחיר שהלקוח משלם.' : 'זה המחיר שהלקוח הפרטי רואה. המע"מ עובר לרשות המסים ולא נשאר אצלך.')
    );

    if (d.mode === 'hour') {
      if (r.workers) out.append(row('עלות עובדים בחודש', ils(r.workers),
        ils(r.wJob) + ' לכל עבודה, מתוכם ' + ils(r.wTravelJob) + ' על זמן נסיעה. העלות הזו כבר כלולה במחירים למעלה.'));
      out.append(row('שעות לחייב בחודש', num(r.bill, 1) + ' שעות',
        'אחרי שמורידים שעות לא מחויבות וימי חופש. כדי להגיע ליעד במחיר המומלץ צריך למכור את כולן.'));
      if (r.cur) {
        const enough = r.curHours <= r.bill;
        out.append(row('במחיר שלך היום (' + ils(r.cur) + ')', num(r.curHours, 1) + ' שעות בחודש',
          enough ? 'זה מספיק: כדי להגיע ליעד צריך לחייב פחות שעות ממה שיש לך.'
                 : 'לא מספיק: צריך לחייב יותר שעות ממה שיש לך בפועל. כדאי לשקול להעלות מחיר.',
          enough ? 'good' : 'warn'));
      }
    } else {
      out.append(
        row('עלות מלאה ליחידה', ils(r.variable + r.fixedPerUnit),
          'חומרים ואריזה (' + ils(r.variable) + ') ועוד חלק היחידה בעלויות הקבועות (' + ils(r.fixedPerUnit) + '). בלי עמלות.'),
        row('נקודת איזון בחודש', isFinite(r.beUnits) ? num(Math.ceil(r.beUnits)) + ' יחידות' : '—',
          'כמה יחידות צריך למכור במחיר המומלץ רק כדי לכסות את העלויות הקבועות.'));
      if (r.targetUnits) {
        out.append(row('יחידות בחודש כדי להגיע לנטו שרצית', num(Math.ceil(r.targetUnits)) + ' יחידות',
          'במחיר המומלץ, כולל מס הכנסה משוער.' + (r.targetUnits > r.units ? ' זה יותר ממה שצפית למכור.' : ''),
          r.targetUnits > r.units ? 'warn' : 'good'));
      }
      out.append(row('רווח צפוי בחודש (לפני מס)', ils(r.profit),
        'אם תמכור ' + num(r.units) + ' יחידות במחיר המומלץ.', r.profit < 0 ? 'warn' : null));
      if (r.workHours) out.append(row('שעות עבודה בחודש', num(r.workHours, 1) + ' שעות',
        'כמה זמן ייקח לייצר את היחידות' + (r.targetUnits ? ' שצריך כדי להגיע ליעד' : '') + '. בדוק שזה ריאלי.'));
    }

    out.append(bar(r.bar));
    out.append(summary(r));
    out.append(el('p', { class: 'disclaimer' },
      'הערכה בלבד, לא ייעוץ חשבונאי. מס הכנסה, ביטוח לאומי ומע"מ תלויים במצב האישי שלך, וכדאי לבדוק מול רואה חשבון. נוצר ב-tools.bulu.ltd/pricing'));
  }

  function summary(r) {
    const rows = FIXED.filter(([k]) => n(k)).map(([k, l]) => [l, ils(n(k))]);
    rows.push(['סה"כ עלויות קבועות לחודש', ils(r.fixed)]);
    if (n('net')) rows.push(['הכנסה נטו רצויה', ils(n('net'))], ['מס הכנסה משוער', num(n('tax')) + '%']);
    if (d.mode === 'hour') {
      rows.push(['שעות עבודה בחודש', num(n('hours'))], ['שעות מחויבות', num(n('billPct')) + '%'], ['ימי חופש וחגים בשנה', num(n('vacDays'))]);
      if (r.workers) rows.push(['עובדים לכל עבודה', num(n('wCount'))], ['עלות שעת עובד', ils(n('wWage'))],
        ['שעות עבודה + נסיעה לעובד', num(n('wJobHours'), 1) + ' + ' + num(n('wTravel'), 1)], ['עבודות בחודש', num(n('wJobs'))]);
    } else {
      rows.push(['חומרים ליחידה', ils(n('material'))], ['אריזה ומשלוח', ils(n('pack'))], ['זמן עבודה ליחידה', num(n('laborMin')) + ' דק\''],
        ['עמלות', num(n('feePct'), 2) + '%'], ['יחידות בחודש', num(n('units'))], ['רווח רצוי', num(n('profitPct')) + '%']);
    }
    rows.push(['מע"מ', d.exempt ? 'עוסק פטור' : num(n('vat'), 2) + '%']);
    return el('details', { class: 'pr-summary', open: '' },
      el('summary', {}, 'הנתונים שהזנת'),
      el('table', {}, el('tbody', {}, ...rows.map(([a, b]) => el('tr', {}, el('td', {}, a), el('td', {}, b))))));
  }

  render(document.getElementById('app'));
})();

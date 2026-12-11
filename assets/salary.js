/* מחשבון שכר ברוטו לנטו – BULU
   כל הנתונים שמשתנים משנה לשנה נמצאים כאן, באובייקט אחד. לעדכן כל ינואר.
   מקורות (2026): לוח הניכויים של רשות המסים אחרי ריווח המדרגות (חוק ההתייעלות, מרץ 2026, רטרואקטיבית מינואר),
   אתר הביטוח הלאומי (שיעורים לשכירים, מדרגה מופחתת ותקרה מינואר 2026), כל-זכות (זיכוי פנסיה). */

const SALARY_DATA = {
  year: 2026,
  // מדרגות מס הכנסה חודשיות על הכנסה מיגיעה אישית: [עד סכום, שיעור]
  brackets: [[7010, .10], [10060, .14], [19000, .20], [25100, .31], [46690, .35], [60130, .47], [Infinity, .50]],
  creditPoint: 242,                 // שווי נקודת זיכוי לחודש
  basePoints: 2.25, womanPoints: .5, // תושב/ת ישראל, ותוספת לאישה
  pensionCreditRate: .35, pensionCreditMax: 679, pensionCreditPct: .07, // זיכוי על הפקדת העובד לפנסיה
  bl: { reducedUpTo: 7703, max: 51910, empReduced: .0427, empFull: .1217, erReduced: .0451, erFull: .076 } // ביטוח לאומי + בריאות
};

function calcSalary(o) {
  const D = SALARY_DATA;
  const gross = Math.max(0, +o.gross || 0);
  const pensionPct = Math.min(Math.max(+o.pension || 0, 0), 10) / 100;
  const studyPct = Math.min(Math.max(+o.study || 0, 0), 5) / 100;

  // מס לפי מדרגות
  let prev = 0, taxBefore = 0;
  const rows = [];
  for (const [top, rate] of D.brackets) {
    if (gross <= prev) break;
    const part = Math.min(gross, top) - prev;
    rows.push({ from: prev, to: Math.min(gross, top), rate, tax: part * rate });
    taxBefore += part * rate;
    prev = top;
  }
  const points = D.basePoints + (o.gender === 'woman' ? D.womanPoints : 0) + Math.max(0, +o.extraPoints || 0);
  const pointsValue = points * D.creditPoint;
  const pensionEmp = gross * pensionPct;
  const pensionCredit = D.pensionCreditRate * Math.min(pensionEmp, gross * D.pensionCreditPct, D.pensionCreditMax);
  const incomeTax = Math.max(0, taxBefore - pointsValue - pensionCredit);

  const b = D.bl, base = Math.min(gross, b.max);
  const low = Math.min(base, b.reducedUpTo), high = Math.max(0, base - b.reducedUpTo);
  const bl = low * b.empReduced + high * b.empFull;
  const study = gross * studyPct;
  const net = gross - incomeTax - bl - pensionEmp - study;

  // עלות מעביד (משוערת): ביטוח לאומי מעסיק + פנסיה 6.5% + פיצויים 6% (+ קרן השתלמות 7.5% אם יש)
  const erBl = low * b.erReduced + high * b.erFull;
  const erPension = gross * (pensionPct ? .125 : 0);
  const erStudy = studyPct ? gross * .075 : 0;
  const marginal = (D.brackets.find(([top]) => gross <= top) || [0, .5])[1];

  return { gross, rows, taxBefore, points, pointsValue, pensionCredit, incomeTax, bl, pensionEmp, study, net,
    erBl, erPension, erStudy, employerCost: gross + erBl + erPension + erStudy, marginal };
}

function createSalary(root) {
  const d = Object.assign({ gross: '', gender: 'man', extraPoints: '0', pension: '6', study: '0' }, loadData('salary'));
  const save = () => saveData('salary', d);
  const ils = v => '₪' + Math.round(v).toLocaleString('he-IL');
  const pct = v => (Math.round(v * 1000) / 10) + '%';

  const field = (key, label, attrs, hint) => {
    const i = el('input', Object.assign({ inputmode: 'decimal' }, attrs || {}));
    i.value = d[key];
    i.addEventListener('input', () => { d[key] = i.value; save(); paint(); });
    return el('div', { class: 'field' }, el('label', {}, label), hint ? el('small', { class: 'hint' }, hint) : null, i);
  };
  const gender = el('select');
  [['man', 'גבר'], ['woman', 'אישה']].forEach(([v, l]) => gender.append(el('option', { value: v }, l)));
  gender.value = d.gender;
  gender.addEventListener('change', () => { d.gender = gender.value; save(); paint(); });

  const form = el('div', { class: 'card' },
    el('h2', {}, 'השכר שלך'),
    field('gross', 'שכר ברוטו לחודש (₪)', { type: 'number', min: '0', step: '100', placeholder: 'למשל: 12000', class: 'sal-gross' }),
    el('div', { class: 'sign-row two' },
      el('div', { class: 'field' }, el('label', {}, 'מין'), gender,
        el('small', { class: 'hint' }, 'אישה מקבלת חצי נקודת זיכוי נוספת')),
      field('extraPoints', 'נקודות זיכוי נוספות', { type: 'number', min: '0', step: '0.25' },
        null)),
    el('p', { class: 'hint' }, 'נקודות נוספות מגיעות למשל על ילדים, תואר אקדמי, שירות צבאי או עלייה. ',
      el('a', { href: 'https://www.kolzchut.org.il/he/%D7%A0%D7%A7%D7%95%D7%93%D7%95%D7%AA_%D7%96%D7%99%D7%9B%D7%95%D7%99_%D7%9E%D7%9E%D7%A1_%D7%94%D7%9B%D7%A0%D7%A1%D7%94', target: '_blank', rel: 'noopener' }, 'לבדיקה כמה מגיע לך (כל-זכות)')),
    el('div', { class: 'sign-row two' },
      field('pension', 'הפקדה שלך לפנסיה (%)', { type: 'number', min: '0', max: '10', step: '0.5' }, 'ברוב המקומות 6%'),
      field('study', 'קרן השתלמות – חלק העובד (%)', { type: 'number', min: '0', max: '5', step: '0.5' }, 'אם יש, בדרך כלל 2.5%')));

  const out = el('div', { class: 'card sal-out' });
  function paint() {
    const r = calcSalary(d);
    out.innerHTML = '';
    if (!r.gross) { out.append(el('p', { class: 'hint center' }, 'הכנס שכר ברוטו כדי לראות את החישוב.')); return; }
    const parts = [['נטו לכיס', r.net, '#1fa967'], ['מס הכנסה', r.incomeTax, '#e0650c'], ['ביטוח לאומי ובריאות', r.bl, '#7b5cff'],
      ['פנסיה', r.pensionEmp, '#2f80ed'], ['קרן השתלמות', r.study, '#14a3a3']].filter(p => p[1] > 0);
    const line = (l, v, cls) => el('tr', { class: cls || '' }, el('td', {}, l), el('td', {}, v));
    out.append(
      el('div', { class: 'sal-net' }, el('span', {}, 'נטו משוער לחודש'), el('b', {}, ils(r.net)),
        el('small', {}, `${pct(r.net / r.gross)} מהברוטו · מס שולי ${pct(r.marginal)}`)),
      el('div', { class: 'sal-bar' }, ...parts.map(([l, v, c]) =>
        el('span', { style: `width:${v / r.gross * 100}%;background:${c}`, title: `${l}: ${ils(v)}` }))),
      el('div', { class: 'sal-legend' }, ...parts.map(([l, v, c]) =>
        el('span', {}, el('i', { style: 'background:' + c }), `${l} ${ils(v)}`))),
      el('table', { class: 'sal-table' }, el('tbody', {},
        line('שכר ברוטו', ils(r.gross), 'strong'),
        line('מס הכנסה לפי מדרגות', ils(r.taxBefore)),
        line(`זיכוי: ${r.points} נקודות × ₪${SALARY_DATA.creditPoint}`, '-' + ils(Math.min(r.pointsValue, r.taxBefore))),
        r.pensionCredit ? line('זיכוי על הפקדה לפנסיה (35%)', '-' + ils(Math.min(r.pensionCredit, Math.max(0, r.taxBefore - r.pointsValue)))) : null,
        line('מס הכנסה לתשלום', '-' + ils(r.incomeTax), 'minus'),
        line('ביטוח לאומי ומס בריאות', '-' + ils(r.bl), 'minus'),
        r.pensionEmp ? line('פנסיה (חלק העובד)', '-' + ils(r.pensionEmp), 'minus') : null,
        r.study ? line('קרן השתלמות (חלק העובד)', '-' + ils(r.study), 'minus') : null,
        line('נטו', ils(r.net), 'total'))),
      el('details', { class: 'sal-more' },
        el('summary', {}, 'פירוט מדרגות המס'),
        el('table', { class: 'sal-table' }, el('tbody', {},
          ...r.rows.map(x => line(`${pct(x.rate)} על ${ils(x.from)}–${ils(x.to)}`, ils(x.tax)))))),
      el('details', { class: 'sal-more' },
        el('summary', {}, 'כמה אני עולה למעסיק? (הערכה)'),
        el('table', { class: 'sal-table' }, el('tbody', {},
          line('שכר ברוטו', ils(r.gross)),
          line('ביטוח לאומי – חלק המעסיק', ils(r.erBl)),
          r.erPension ? line('פנסיה ופיצויים – חלק המעסיק (12.5%)', ils(r.erPension)) : null,
          r.erStudy ? line('קרן השתלמות – חלק המעסיק (7.5%)', ils(r.erStudy)) : null,
          line('עלות מעביד משוערת', ils(r.employerCost), 'total')))));
  }

  root.append(el('div', { class: 'sign-layout' }, form, out),
    el('div', { class: 'note' },
      el('strong', {}, 'חשוב: '),
      `החישוב משוער, לפי נתוני ${SALARY_DATA.year} לשכיר במשרה אחת, תושב ישראל מגיל 18 ועד גיל הפרישה. הוא לא כולל שווי רכב, שעות נוספות, החזרי הוצאות, תיאום מס, הנחות ליישובים מזכים ושינויים אישיים אחרים. התלוש שלך יכול להיות שונה. זה לא ייעוץ מס.`),
    el('div', { class: 'next-tools' },
      el('h3', {}, 'כלים למחפשי עבודה:'),
      el('a', { class: 'btn secondary', href: '/jobs/' }, '📋 מעקב מועמדויות'), ' ',
      el('a', { class: 'btn secondary', href: '/interview/' }, '🎯 הכנה לראיון'), ' ',
      el('a', { class: 'btn secondary', href: '/cv/' }, '📄 קורות חיים')));
  paint();
}

/* מחולל שלטים: "סגור לחג" ושעות פתיחה – BULU
   הכול נבנה בדפדפן על canvas. הפרטים נשמרים רק ב-localStorage. */

const SIGN_THEMES = [
  { id: 'blue', name: 'כחול קלאסי', bg: ['#ffffff', '#eef4fd'], fg: '#1e2a3a', accent: '#2f80ed', sub: '#5a6b80', deco: 'frame' },
  { id: 'night', name: 'כהה וזהב', bg: ['#1e2a3a', '#0f1824'], fg: '#ffffff', accent: '#f5b400', sub: '#c9d3df', deco: 'stars' },
  { id: 'party', name: 'חגיגי', bg: ['#7b5cff', '#d62976'], fg: '#ffffff', accent: '#ffe066', sub: '#f3e8ff', deco: 'dots' },
  { id: 'green', name: 'ירוק רענן', bg: ['#f2fbf5', '#ddf3e4'], fg: '#14402a', accent: '#1fa967', sub: '#3f6b53', deco: 'corner' },
  { id: 'mono', name: 'מינימלי', bg: ['#ffffff', '#ffffff'], fg: '#111111', accent: '#111111', sub: '#555555', deco: 'band' },
  { id: 'warm', name: 'חם', bg: ['#fff7ec', '#ffe6c7'], fg: '#4a2a0a', accent: '#e0650c', sub: '#7a5532', deco: 'dots' }
];

const SIGN_FORMATS = {
  print: { w: 1240, h: 1754, label: 'דף להדפסה (A4 / A5)' },
  story: { w: 1080, h: 1920, label: 'סטטוס / סטורי (1080×1920)' },
  square: { w: 1080, h: 1080, label: 'פוסט מרובע (1080×1080)' }
};

const SIGN_DAYS = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const SIGN_DEFAULT_HOURS = ['09:00–19:00', '09:00–19:00', '09:00–19:00', '09:00–19:00', '09:00–19:00', '09:00–13:00', 'סגור'];

function signDateLabel(iso) {
  const dt = postsParse(iso);
  if (!dt) return '';
  return dt.toLocaleDateString('he-IL', { weekday: 'short' }) + ' ' + dt.getDate() + '.' + (dt.getMonth() + 1);
}

function createSign(root) {
  const data = Object.assign({
    mode: 'closed', theme: 'blue', format: 'print', paper: 'A4',
    name: '', phone: '', holiday: '', title: 'סגורים לחג', from: '', to: '', reopen: '',
    erev: '', message: '', greeting: '', note: '', hoursTitle: 'שעות פתיחה',
    hours: SIGN_DEFAULT_HOURS.slice(), logo: ''
  }, loadData('sign'));
  if (!data.name && typeof bizLoad === 'function') { const b = bizLoad(); data.name = b.name || ''; data.phone = data.phone || b.phone || ''; if (!data.logo) data.logo = b.logo || ''; }
  const save = () => saveData('sign', data);

  // חגים קרובים (שנה קדימה)
  const today = postsISO(new Date());
  const holidays = IL_EVENTS.filter(e => e.sign && (e.e || e.d) >= today).slice(0, 12);

  function applyHoliday(h) {
    data.holiday = h ? h.n + '|' + h.d : '';
    if (!h) return;
    data.from = h.d < today ? today : h.d;
    data.to = h.e || h.d;
    const r = postsParse(data.to); r.setDate(r.getDate() + 1);
    if (r.getDay() === 6) r.setDate(r.getDate() + 1); // לא חוזרים בשבת
    data.reopen = postsISO(r);
    data.greeting = h.g || '';
    data.title = 'סגורים ב' + h.n.replace(/^ה/, '');
  }

  // הגעה מקישור במחולל הפוסטים: /sign/?h=פסח
  const q = new URLSearchParams(location.search).get('h');
  if (q) {
    const h = holidays.find(e => q.includes(e.n));
    if (h) { data.mode = 'closed'; applyHoliday(h); save(); }
  }

  // ===== טופס =====
  const canvas = el('canvas', { class: 'sign-canvas' });
  let logoImg = null;
  const loadLogo = () => {
    logoImg = null;
    if (!data.logo) { draw(); return; }
    const img = new Image();
    img.onload = () => { logoImg = img; draw(); };
    img.src = data.logo;
  };

  const form = el('div', { class: 'card' });
  const bind = (input, key, rerender) => {
    input.value = data[key] ?? '';
    input.addEventListener('input', () => { data[key] = input.value; save(); draw(); });
    if (rerender) input.addEventListener('change', renderForm);
    return input;
  };
  const fieldEl = (label, input, hint) => el('div', { class: 'field' },
    el('label', {}, label), hint ? el('small', { class: 'hint' }, hint) : null, input);
  const select = (opts) => { const s = el('select'); opts.forEach(([v, l]) => s.append(el('option', { value: v }, l))); return s; };

  function renderForm() {
    form.innerHTML = '';
    const tabs = el('div', { class: 'sign-tabs' },
      ...[['closed', '🪧 סגור לחג'], ['hours', '🕘 שעות פתיחה']].map(([m, l]) =>
        el('button', { type: 'button', class: 'btn' + (data.mode === m ? '' : ' secondary'),
          onclick: () => { data.mode = m; save(); renderForm(); draw(); } }, l)));
    form.append(tabs);

    form.append(fieldEl('שם העסק', bind(el('input'), 'name')));

    if (data.mode === 'closed') {
      const hs = select([['', 'בחר חג (ממלא תאריכים וברכה)'], ...holidays.map(h =>
        [h.n + '|' + h.d, `${h.n} (${signDateLabel(h.d)}${h.e ? ' – ' + signDateLabel(h.e) : ''})`]), ['other', 'אחר / סגירה מסיבה אחרת']]);
      hs.value = data.holiday || '';
      hs.addEventListener('change', () => {
        const h = holidays.find(x => x.n + '|' + x.d === hs.value);
        if (h) applyHoliday(h);
        else { data.holiday = hs.value; if (hs.value === 'other') { data.title = 'העסק סגור'; data.greeting = ''; } }
        save(); renderForm(); draw();
      });
      form.append(fieldEl('חג', hs));
      form.append(fieldEl('כותרת', bind(el('input'), 'title')));
      form.append(el('div', { class: 'sign-row' },
        fieldEl('סגור מ-', bind(el('input', { type: 'date' }), 'from')),
        fieldEl('עד', bind(el('input', { type: 'date' }), 'to')),
        fieldEl('חוזרים ב-', bind(el('input', { type: 'date' }), 'reopen'))));
      form.append(fieldEl('בערב החג פתוחים עד (לא חובה)', bind(el('input', { placeholder: 'למשל: 13:00' }), 'erev')));
      form.append(fieldEl('הודעה נוספת (לא חובה)', bind(el('textarea', { rows: 2, placeholder: 'למשל: הזמנות דחופות בוואטסאפ' }), 'message')));
      form.append(fieldEl('ברכה', bind(el('input'), 'greeting')));
    } else {
      form.append(fieldEl('כותרת', bind(el('input'), 'hoursTitle')));
      const grid = el('div', { class: 'hours-grid' });
      SIGN_DAYS.forEach((d, i) => {
        const inp = el('input', { placeholder: 'סגור' });
        inp.value = data.hours[i] || '';
        inp.addEventListener('input', () => { data.hours[i] = inp.value; save(); draw(); });
        grid.append(el('label', {}, d), inp);
      });
      form.append(el('div', { class: 'field' }, el('label', {}, 'שעות'),
        el('small', { class: 'hint' }, 'אפשר לכתוב גם שתי משמרות, למשל: 08:00–13:00, 16:00–19:00'), grid));
      form.append(fieldEl('הערה (לא חובה)', bind(el('input', { placeholder: 'למשל: בערבי חג עד 13:00' }), 'note')));
    }

    form.append(fieldEl('טלפון (לא חובה)', bind(el('input', { type: 'tel', dir: 'ltr' }), 'phone')));

    // לוגו
    const file = el('input', { type: 'file', accept: 'image/*' });
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      const img = new Image();
      img.onload = () => { // מקטינים כדי שיישמר בדפדפן
        const k = Math.min(1, 500 / Math.max(img.width, img.height));
        const c = el('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        data.logo = c.toDataURL('image/png');
        save(); loadLogo(); renderForm();
        URL.revokeObjectURL(img.src);
      };
      img.src = URL.createObjectURL(f);
    });
    form.append(fieldEl('לוגו (לא חובה)', el('div', {}, file,
      data.logo ? el('button', { type: 'button', class: 'link danger',
        onclick: () => { data.logo = ''; save(); loadLogo(); renderForm(); } }, 'הסר לוגו') : null)));

    // עיצוב
    const themes = el('div', { class: 'theme-pick' }, ...SIGN_THEMES.map(t =>
      el('button', { type: 'button', title: t.name, class: 'theme-dot' + (data.theme === t.id ? ' on' : ''),
        style: `background: linear-gradient(135deg, ${t.bg[0]}, ${t.bg[1]}); color: ${t.accent}`,
        onclick: () => { data.theme = t.id; save(); renderForm(); draw(); } }, 'א')));
    form.append(el('div', { class: 'field' }, el('label', {}, 'עיצוב'), themes));

    const fs = select(Object.entries(SIGN_FORMATS).map(([k, f]) => [k, f.label]));
    fs.value = data.format;
    fs.addEventListener('change', () => { data.format = fs.value; save(); renderForm(); draw(); });
    form.append(fieldEl('גודל', fs));
  }

  // ===== ציור =====
  function draw() {
    const t = SIGN_THEMES.find(x => x.id === data.theme) || SIGN_THEMES[0];
    const F = SIGN_FORMATS[data.format] || SIGN_FORMATS.print;
    const W = F.w, H = F.h;
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    c.direction = 'rtl';

    const g = c.createLinearGradient(0, 0, W * .3, H);
    g.addColorStop(0, t.bg[0]); g.addColorStop(1, t.bg[1]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    decorate(c, t, W, H);

    const m = W * 0.11, maxW = W - 2 * m;
    const top = H * 0.08, availH = H - 2 * top;
    const font = (size, w) => `${w || 'normal'} ${Math.round(size)}px Arial, "Segoe UI", sans-serif`;

    const wrap = (text, size, w) => {
      c.font = font(size, w);
      const out = [];
      String(text).split('\n').forEach(par => {
        let line = '';
        par.split(/\s+/).filter(Boolean).forEach(word => {
          const test = line ? line + ' ' + word : word;
          if (c.measureText(test).width > maxW && line) { out.push(line); line = word; } else line = test;
        });
        if (line) out.push(line);
      });
      return out;
    };
    // כל בלוק: { h, paint(y) }
    const text = (str, size, color, w, gap) => {
      if (!String(str || '').trim()) return null;
      const lines = wrap(str, size, w);
      const lh = size * 1.22;
      return { h: lines.length * lh + (gap || 0), paint: y => {
        c.font = font(size, w); c.fillStyle = color; c.textAlign = 'center'; c.textBaseline = 'top';
        lines.forEach((l, i) => c.fillText(l, W / 2, y + i * lh));
      } };
    };
    const rule = (u) => ({ h: u * 1.2, paint: y => {
      c.fillStyle = t.accent; c.fillRect(W / 2 - u * 2, y + u * .45, u * 4, Math.max(4, u * .12));
    } });
    const logo = (u) => {
      if (!logoImg) return null;
      const bh = u * 4.2, bw = maxW * .5;
      const k = Math.min(bw / logoImg.width, bh / logoImg.height);
      const w = logoImg.width * k, h = logoImg.height * k;
      return { h: h + u * .8, paint: y => c.drawImage(logoImg, W / 2 - w / 2, y, w, h) };
    };

    function blocks(u) {
      const b = [logo(u)];
      if (data.mode === 'closed') {
        const f = signDateLabel(data.from), to = signDateLabel(data.to), r = signDateLabel(data.reopen);
        const dates = f && to && data.from !== data.to ? `מ${f} עד ${to}` : (f || to);
        b.push(text(data.name, u * 1.15, t.sub, 'bold', u * .5),
          text(data.title, u * 2.5, t.fg, 'bold', u * .3), rule(u),
          text(dates, u * 1.35, t.fg, 'normal', u * .35),
          text(r ? `חוזרים לפעילות ב${r}` : '', u * 1.3, t.accent, 'bold', u * .5),
          text(data.erev ? `בערב החג פתוחים עד ${data.erev}` : '', u * 1.05, t.sub, 'normal', u * .5),
          text(data.message, u * 1.05, t.fg, 'normal', u * .7),
          text(data.greeting, u * 1.9, t.accent, 'bold', u * .6));
      } else {
        b.push(text(data.name, u * 1.7, t.fg, 'bold', u * .2),
          text(data.hoursTitle, u * 1.6, t.accent, 'bold', u * .2), rule(u));
        const rows = SIGN_DAYS.map((d, i) => [d, (data.hours[i] || '').trim() || 'סגור']);
        const size = u * 1.12, lh = size * 1.75;
        b.push({ h: rows.length * lh + u * .6, paint: y => {
          rows.forEach(([d, hrs], i) => {
            const yy = y + i * lh;
            if (i) { c.fillStyle = t.sub; c.globalAlpha = .25; c.fillRect(m, yy - lh * .18, maxW, 2); c.globalAlpha = 1; }
            c.textBaseline = 'top';
            c.font = font(size, 'bold'); c.fillStyle = t.fg; c.textAlign = 'right'; c.fillText(d, W - m, yy);
            const closed = hrs === 'סגור';
            c.font = font(hrs.length > 14 ? size * .82 : size, closed ? 'bold' : 'normal');
            c.fillStyle = closed ? t.accent : t.fg; c.textAlign = 'left';
            if (!closed) c.direction = 'ltr'; // שעות נכתבות משמאל לימין
            c.fillText(hrs, m, yy); c.direction = 'rtl';
          });
        } });
        b.push(text(data.note, u * 1, t.sub, 'normal', u * .5));
      }
      b.push(text(data.phone ? 'טלפון: ' + data.phone : '', u * 1.1, t.fg, 'bold', 0));
      return b.filter(Boolean);
    }

    // מקטינים עד שהכול נכנס
    let u = W / 13, list, total;
    for (let i = 0; i < 6; i++) {
      list = blocks(u);
      total = list.reduce((s, x) => s + x.h, 0);
      if (total <= availH) break;
      u *= Math.max(.6, availH / total * .97);
    }
    let y = top + (availH - total) / 2;
    list.forEach(x => { x.paint(y); y += x.h; });
  }

  function decorate(c, t, W, H) {
    const a = t.accent;
    c.save();
    if (t.deco === 'frame') {
      c.strokeStyle = a; c.lineWidth = W * .012; c.strokeRect(W * .04, W * .04, W - W * .08, H - W * .08);
      c.lineWidth = W * .003; c.strokeRect(W * .058, W * .058, W - W * .116, H - W * .116);
    } else if (t.deco === 'band') {
      c.fillStyle = a; c.fillRect(0, 0, W, H * .025); c.fillRect(0, H - H * .025, W, H * .025);
    } else if (t.deco === 'corner') {
      const k = H > W ? 1 : .7; // בפורמט מרובע – פינות קטנות יותר
      c.fillStyle = a; c.globalAlpha = .9;
      c.beginPath(); c.moveTo(W, 0); c.lineTo(W - W * .3 * k, 0); c.lineTo(W, W * .3 * k); c.fill();
      c.beginPath(); c.moveTo(0, H); c.lineTo(W * .3 * k, H); c.lineTo(0, H - W * .3 * k); c.fill();
      c.globalAlpha = .35;
      c.beginPath(); c.moveTo(W, 0); c.lineTo(W - W * .42 * k, 0); c.lineTo(W, W * .42 * k); c.fill();
      c.beginPath(); c.moveTo(0, H); c.lineTo(W * .42 * k, H); c.lineTo(0, H - W * .42 * k); c.fill();
    } else if (t.deco === 'dots' || t.deco === 'stars') {
      let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
      for (let i = 0; i < 46; i++) {
        let x = rnd() * W, y = rnd() * H;
        // רק בשוליים, לא מאחורי הטקסט
        if (x > W * .12 && x < W * .88 && y > H * .1 && y < H * .9) { if (rnd() < .5) x = rnd() < .5 ? rnd() * W * .06 : W - rnd() * W * .06; else y = rnd() < .5 ? rnd() * H * .08 : H - rnd() * H * .08; }
        const r = W * (.006 + rnd() * .016);
        c.globalAlpha = .35 + rnd() * .5;
        c.fillStyle = i % 3 ? a : t.sub;
        if (t.deco === 'stars') {
          c.beginPath(); c.moveTo(x, y - r * 2); c.lineTo(x + r * .5, y - r * .5); c.lineTo(x + r * 2, y);
          c.lineTo(x + r * .5, y + r * .5); c.lineTo(x, y + r * 2); c.lineTo(x - r * .5, y + r * .5);
          c.lineTo(x - r * 2, y); c.lineTo(x - r * .5, y - r * .5); c.closePath(); c.fill();
        } else { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); }
      }
    }
    c.restore();
  }

  // ===== הורדה והדפסה =====
  const fileName = () => (data.mode === 'closed' ? 'שלט סגור לחג' : 'שעות פתיחה') + '.png';
  const download = () => canvas.toBlob(b => {
    const a = el('a', { href: URL.createObjectURL(b), download: fileName() });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'image/png');

  const printArea = el('div', { id: 'print-area' });
  const pageStyle = el('style');
  document.head.append(pageStyle);
  document.body.append(printArea);
  const print = () => {
    printArea.innerHTML = '';
    printArea.append(el('img', { src: canvas.toDataURL('image/png'), alt: '' }));
    pageStyle.textContent = `@page { size: ${data.paper || 'A4'} portrait; margin: 0; }`;
    setTimeout(() => window.print(), 100);
  };

  const paper = select([['A4', 'A4'], ['A5', 'A5']]);
  paper.value = data.paper || 'A4';
  paper.addEventListener('change', () => { data.paper = paper.value; save(); });

  const preview = el('div', { class: 'card sign-preview' },
    el('h2', {}, 'תצוגה מקדימה'),
    canvas,
    el('div', { class: 'sign-actions' },
      el('button', { type: 'button', class: 'btn', onclick: download }, '⬇ הורד תמונה (PNG)'),
      el('span', { class: 'sign-print' },
        el('button', { type: 'button', class: 'btn secondary', onclick: print }, '🖨 הדפס / PDF'), ' ', paper)),
    el('p', { class: 'hint' }, 'בהדפסה בחר "שמור כ-PDF" כדי לקבל קובץ.'));

  root.append(el('div', { class: 'sign-layout' }, form, preview),
    el('div', { class: 'next-tools' },
      el('h3', {}, 'עוד כלים לעסק:'),
      el('a', { class: 'btn secondary', href: '/posts/' }, '📣 פוסט לחג'), ' ',
      el('a', { class: 'btn secondary', href: '/whatsapp-qr/' }, '💬 QR לוואטסאפ')));

  renderForm();
  loadLogo();
}

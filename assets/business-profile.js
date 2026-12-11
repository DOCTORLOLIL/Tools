/* פרופיל עסק משותף – BULU
   פרטי העסק נשמרים פעם אחת בדפדפן (bulu-business) ומשמשים את כל הכלים לעסקים.
   בפעם הראשונה מנסים למלא אותם מכלים שכבר מולאו (חתימת מייל, פוסטים). */

const BIZ_ID_TYPES = ['עוסק פטור', 'עוסק מורשה', 'חברה בע"מ', 'עמותה', 'אחר / לא רשום'];

function bizLoad() {
  const p = loadData('business');
  if (p.name || p._imported) return p;
  try { // ייבוא חד פעמי מכלים אחרים
    const sig = JSON.parse(localStorage.getItem('bulu-signature') || '{}');
    const posts = loadData('posts');
    const pick = (...xs) => xs.find(x => x && String(x).trim()) || '';
    Object.assign(p, {
      name: pick(sig.company, posts.name),
      phone: pick(sig.phone, sig.wa),
      email: pick(sig.email),
      web: pick(sig.web),
      address: pick(sig.addr, posts.area)
    });
  } catch (e) {}
  p._imported = 1;
  return p;
}
function bizSave(p) { saveData('business', p); }

// טופס פרטי עסק. onChange נקרא בכל שינוי.
function bizForm(p, onChange) {
  const box = el('div', { class: 'biz-form' });
  const upd = () => { bizSave(p); onChange && onChange(); };
  const inp = (key, label, attrs) => {
    const i = el('input', attrs || {});
    i.value = p[key] || '';
    i.addEventListener('input', () => { p[key] = i.value; upd(); });
    return el('div', { class: 'field' }, el('label', {}, label), i);
  };
  const type = el('select');
  type.append(el('option', { value: '' }, 'בחר...'));
  BIZ_ID_TYPES.forEach(t => type.append(el('option', { value: t }, t)));
  type.value = p.idType || '';
  type.addEventListener('change', () => { p.idType = type.value; upd(); });

  const logoIn = el('input', { type: 'file', accept: 'image/*' });
  const logoRow = el('div');
  const paintLogo = () => {
    logoRow.innerHTML = '';
    logoRow.append(logoIn);
    if (p.logo) logoRow.append(el('img', { src: p.logo, class: 'biz-logo-thumb', alt: '' }),
      el('button', { type: 'button', class: 'link danger', onclick: () => { p.logo = ''; upd(); paintLogo(); } }, 'הסר לוגו'));
  };
  logoIn.addEventListener('change', () => {
    const f = logoIn.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 400 / Math.max(img.width, img.height));
      const c = el('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      p.logo = c.toDataURL('image/png');
      URL.revokeObjectURL(img.src);
      upd(); paintLogo();
    };
    img.src = URL.createObjectURL(f);
  });
  paintLogo();

  box.append(
    inp('name', 'שם העסק'),
    el('div', { class: 'sign-row' },
      el('div', { class: 'field' }, el('label', {}, 'סוג עוסק'), type),
      inp('idNum', 'מספר עוסק / ח.פ.', { inputmode: 'numeric', dir: 'ltr' }),
      inp('phone', 'טלפון', { type: 'tel', dir: 'ltr' })),
    el('div', { class: 'sign-row two' },
      inp('email', 'מייל', { type: 'email', dir: 'ltr' }),
      inp('web', 'אתר', { dir: 'ltr' })),
    inp('address', 'כתובת'),
    el('div', { class: 'field' }, el('label', {}, 'לוגו (לא חובה)'), logoRow),
    el('p', { class: 'hint' }, 'פרטי העסק נשמרים בדפדפן שלך ומשמשים גם בכלים האחרים באתר.'));
  return box;
}

// קישור וואטסאפ למספר ישראלי
function bizWaNum(phone) {
  let d = (phone || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '972' + d.slice(1);
  return d;
}

/* מחולל פוסטים – ייצוא תוכנית חודשית: קישור לכל פוסט, קובץ יומן ושליחה למייל.
   שום דבר לא נשמר אצלנו: הפוסט נשמר דחוס בתוך הקישור עצמו (אחרי ה-#). */

const POSTS_SITE = 'https://tools.bulu.ltd';
const POSTS_MAIL_URL = 'https://tmkerfftptzxnbejvbvp.supabase.co/functions/v1/send-posts-plan';
const POSTS_MAIL_KEY = 'sb_publishable_WAnxKcbKUuGiVW8skDZi7A_nhPWeRND';

// פוסט מתשובת ה-AI → מבנה קצר ונקי
function postsNorm(p) {
  const s = x => (typeof x === 'string' ? x.trim() : (typeof x === 'number' ? String(x) : ''));
  const arr = x => (Array.isArray(x) ? x.map(s).filter(Boolean) : []);
  const tag = t => (t.startsWith('#') ? t : '#' + t).replace(/\s+/g, '_');
  return {
    date: s(p.date), goal: s(p.goal), occasion: s(p.occasion),
    hook: s(p.hook), body: s(p.body), cta: s(p.cta),
    tags: [...arr(p.hashtags_he), ...arr(p.hashtags_en)].map(tag),
    img: s(p.image_idea),
    script: (Array.isArray(p.script) ? p.script : [])
      .filter(r => r && (s(r.say) || s(r.visual)))
      .map(r => ({ t: s(r.time), v: s(r.visual), s: s(r.say) }))
  };
}

// טקסט הפוסט להעתקה (בלי רעיון התמונה)
function postsText(n, withTags = true) {
  return [n.hook, n.body, n.cta, withTags ? n.tags.join(' ') : ''].filter(Boolean).join('\n\n');
}

// מזהה קבוע לתוכנית (לסימון "פורסם")
function postsPlanId(posts) {
  const str = posts.map(p => p.date + p.hook).join('|');
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// דחיסה לקישור: JSON → deflate → base64url
async function postsEncode(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  const cs = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const buf = new Uint8Array(await new Response(cs).arrayBuffer());
  let bin = '';
  buf.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function postsDecode(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  const ds = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return JSON.parse(await new Response(ds).text());
}

// קישור לדף "הפוסט של היום"
async function postsDayLink(data, posts, i, planId) {
  const payload = { v: 1, id: planId, b: (data.name || '').trim(), net: data.network || '', i, n: posts.length, p: posts[i] };
  return POSTS_SITE + '/posts/day/#' + await postsEncode(payload);
}

// שעה מקומית בירושלים → זמן UTC בפורמט של יומן
function postsJlmUTC(iso, hhmm) {
  const [y, m, d] = iso.split('-').map(Number);
  const [hh, mm] = hhmm.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Jerusalem', hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
  }).formatToParts(new Date(guess)).reduce((o, x) => (o[x.type] = x.value, o), {});
  const asJlm = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  const t = new Date(guess - (asJlm - guess));
  return t.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
}

// קובץ יומן (.ics): אירוע לכל פוסט עם תאריך, עם תזכורת, הטקסט המלא וקישור
async function postsICS(data, posts, hhmm) {
  const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  // שורות ארוכות נחתכות ל-75 בתים, כמו שהתקן דורש
  const fold = line => {
    const enc = new TextEncoder();
    if (enc.encode(line).length <= 75) return line;
    const out = []; let cur = '';
    for (const ch of line) {
      if (enc.encode(cur + ch).length > (out.length ? 74 : 75)) { out.push(cur); cur = ''; }
      cur += ch;
    }
    out.push(cur);
    return out.join('\r\n ');
  };
  const planId = postsPlanId(posts);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const biz = (data.name || '').trim();
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BULU//tools.bulu.ltd posts//HE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:' + esc('תוכנית פוסטים' + (biz ? ' – ' + biz : ''))];
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date)) continue;
    const link = await postsDayLink(data, posts, i, planId);
    const start = postsJlmUTC(p.date, hhmm);
    const end = new Date(Date.UTC(+start.slice(0, 4), +start.slice(4, 6) - 1, +start.slice(6, 8), +start.slice(9, 11), +start.slice(11, 13) + 15))
      .toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const desc = ['🔗 לפתיחה עם כפתורי העתקה: ' + link, '', postsText(p),
      p.img ? '\n📷 רעיון לתמונה: ' + p.img : '',
      p.script.length ? '\n🎬 תסריט:\n' + p.script.map(r => `${r.t}: ${r.v} | ${r.s}`).join('\n') : ''].join('\n');
    L.push('BEGIN:VEVENT',
      `UID:${planId}-${i}@tools.bulu.ltd`, 'DTSTAMP:' + stamp,
      'DTSTART:' + start, 'DTEND:' + end,
      'SUMMARY:' + esc(`📣 פוסט ${i + 1}/${posts.length}${data.network ? ' ל' + data.network : ''}: ${p.hook || p.goal || 'פוסט'}`.slice(0, 120)),
      'DESCRIPTION:' + esc(desc), 'URL:' + link,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT10M', 'DESCRIPTION:' + esc('הגיע הזמן לפרסם פוסט'), 'END:VALARM',
      'END:VEVENT');
  }
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

function postsDownload(name, text, type) {
  const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

// שליחה למייל – המייל לא נשמר, רק נשלח אליו
async function postsSendMail(to, data, posts, hhmm) {
  const planId = postsPlanId(posts);
  const links = [];
  for (let i = 0; i < posts.length; i++) links.push(await postsDayLink(data, posts, i, planId));
  const ics = await postsICS(data, posts, hhmm);
  const r = await fetch(POSTS_MAIL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: POSTS_MAIL_KEY, Authorization: 'Bearer ' + POSTS_MAIL_KEY },
    body: JSON.stringify({ to, business: (data.name || '').trim(), network: data.network || '', hour: hhmm, posts, links, ics })
  });
  let res = {};
  try { res = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error(res.error || 'send');
  return res;
}

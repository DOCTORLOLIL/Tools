// Cloudflare Worker: card-preview
// מוסיף לכרטיסים תצוגה מקדימה (שם, תיאור, לוגו) לוואטסאפ, פייסבוק וטלגרם.
// מחובר לכתובת: tools.bulu.ltd/card/*
// Service binding: SHABBAT → ה-Worker shabbat (סגירת המחולל בשבת; צפייה בכרטיס קיים לא נחסמת)

const SB_URL = 'https://tmkerfftptzxnbejvbvp.supabase.co';
const SB_KEY = 'sb_publishable_WAnxKcbKUuGiVW8skDZi7A_nhPWeRND';
const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fullUrl = u => !u ? '' : (/^https?:\/\//i.test(u) ? u : 'https://' + u);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const s0 = url.search.slice(1).split('&')[0];
    if (!SLUG_RE.test(s0) && env.SHABBAT) return env.SHABBAT.fetch(request); // לא כרטיס: בשבת המחולל סגור
    const page = await fetch(request);                 // הדף המקורי מ-GitHub Pages

    const slug = url.search.slice(1).split('&')[0];
    const isHtml = (page.headers.get('content-type') || '').includes('text/html');
    if (!SLUG_RE.test(slug) || !isHtml) return page;    // לא כרטיס: מחזירים כמו שהוא

    let d = null;
    try {
      const r = await fetch(`${SB_URL}/rest/v1/cards?slug=eq.${slug}&select=data`, {
        headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        cf: { cacheTtl: 60, cacheEverything: true }
      });
      const rows = await r.json();
      d = rows && rows[0] && rows[0].data;
    } catch (e) { /* אם Supabase לא זמין, מחזירים את הדף הרגיל */ }
    if (!d) return page;

    const title = `${d.c || 'כרטיס ביקור'} - כרטיס ביקור דיגיטלי`;
    const desc = [[d.n, d.t, d.b].filter(Boolean).join(' · '), d.s].filter(Boolean).join(' | ')
      || 'כרטיס ביקור דיגיטלי';
    const img = fullUrl(d.l || d.cv);
    const link = `${url.origin}${url.pathname}?${slug}`;

    const tags = `
<meta property="og:type" content="profile">
<meta property="og:site_name" content="כרטיס ביקור דיגיטלי">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(link)}">
${img ? `<meta property="og:image" content="${esc(img)}">` : ''}
<meta name="twitter:card" content="${img ? 'summary' : 'summary'}">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
${img ? `<meta name="twitter:image" content="${esc(img)}">` : ''}`;

    const out = new HTMLRewriter()
      .on('title', { element(e) { e.setInnerContent(title); } })
      .on('meta[name="description"]', { element(e) { e.setAttribute('content', desc); } })
      // תגיות השיתוף הכלליות של הדף (מ-scripts/og.py) יוצאות, כדי שוואטסאפ יציג את שם בעל הכרטיס.
      // אם לכרטיס אין תמונה, משאירים את התמונה הכללית.
      .on('meta[property^="og:"]', { element(e) { if (img || !/image/.test(e.getAttribute('property') || '')) e.remove(); } })
      .on('meta[name^="twitter:"]', { element(e) { if (img || !/image/.test(e.getAttribute('name') || '')) e.remove(); } })
      .on('head', { element(e) { e.append(tags, { html: true }); } })
      .transform(page);

    const res = new Response(out.body, out);
    res.headers.set('Cache-Control', 'public, max-age=60');
    return res;
  }
};

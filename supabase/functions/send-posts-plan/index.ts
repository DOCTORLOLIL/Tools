// שולח למשתמש את תוכנית הפוסטים החודשית במייל (Brevo), עם קובץ יומן מצורף.
// לא שומר את הפוסטים ולא את כתובת המייל עצמה. רק בונה מייל ושולח.
// הגנות: רק מהאתר, בדיקת מבנה ואורכים, קישורים רק לדף שלנו, ומכסות שליחה במסד הנתונים
// (mail_allow: לכל כתובת IP, לכל נמען ובסך הכול ליום). נשמר רק גיבוב, לא הכתובת עצמה.
// הקוד נמצא גם במאגר tools: supabase/functions/send-posts-plan/index.ts

const BREVO_KEY = Deno.env.get("BREVO_API_KEY") ?? "";
const SENDER = { name: "BULU מחוללים", email: "noreply@bulu.ltd" };
const ORIGINS = ["https://tools.bulu.ltd", "http://localhost:8765"];
const NETWORKS = ["אינסטגרם", "פייסבוק", "טיקטוק", "לינקדאין", "סטטוס וואטסאפ", ""];
const SB_URL = Deno.env.get("SUPABASE_URL")!;
const SB_SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

// בודק את המכסה ורושם את השליחה. אם הבדיקה נכשלת, לא שולחים.
async function allowed(ip: string, to: string) {
  const r = await fetch(`${SB_URL}/rest/v1/rpc/mail_allow`, {
    method: "POST",
    headers: { apikey: SB_SERVICE, Authorization: `Bearer ${SB_SERVICE}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_ip: ip, p_to: to }),
  });
  if (!r.ok) throw new Error("quota " + r.status);
  return (await r.json()) === true;
}

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const str = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");

function cors(origin: string) {
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(origin) ? origin : ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Vary": "Origin",
  };
}

function b64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

Deno.serve(async (req) => {
  const origin = req.headers.get("Origin") ?? "";
  const reply = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors(origin) } });

  if (req.method === "OPTIONS") return new Response(null, { headers: cors(origin) });
  if (req.method !== "POST") return reply({ error: "method" }, 405);
  if (!ORIGINS.includes(origin)) return reply({ error: "origin" }, 403);
  if (!BREVO_KEY) return reply({ error: "config" }, 500);

  const ip = req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "?";

  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return reply({ error: "bad" }, 400); }

  const to = str(b.to, 254);
  if (!/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/.test(to)) return reply({ error: "email" }, 400);
  const business = str(b.business, 100);
  const network = str(b.network, 30);
  if (!NETWORKS.includes(network)) return reply({ error: "bad" }, 400);
  const hour = /^\d{2}:\d{2}$/.test(String(b.hour)) ? String(b.hour) : "";

  const rawPosts = Array.isArray(b.posts) ? b.posts : [];
  const links = Array.isArray(b.links) ? b.links : [];
  if (!rawPosts.length || rawPosts.length > 31 || links.length !== rawPosts.length) return reply({ error: "bad" }, 400);
  if (!links.every((l) => typeof l === "string" && /^https:\/\/tools\.bulu\.ltd\/posts\/day\/#[A-Za-z0-9_-]{10,20000}$/.test(l))) {
    return reply({ error: "bad" }, 400);
  }
  const posts = rawPosts.map((p: any) => ({
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(p?.date)) ? String(p.date) : "",
    goal: str(p?.goal, 80), occasion: str(p?.occasion, 80),
    hook: str(p?.hook, 600), body: str(p?.body, 5000), cta: str(p?.cta, 600),
    tags: (Array.isArray(p?.tags) ? p.tags : []).slice(0, 40).map((t: unknown) => str(t, 60)).filter(Boolean),
    img: str(p?.img, 800),
    script: (Array.isArray(p?.script) ? p.script : []).slice(0, 20)
      .map((r: any) => ({ t: str(r?.t, 20), v: str(r?.v, 400), s: str(r?.s, 400) })),
  }));

  const ics = typeof b.ics === "string" ? b.ics : "";
  if (ics.length > 400_000 || !ics.startsWith("BEGIN:VCALENDAR") || !ics.includes("PRODID:-//BULU//")) {
    return reply({ error: "bad" }, 400);
  }

  try {
    if (!(await allowed(ip, to))) return reply({ error: "limit" }, 429);
  } catch {
    return reply({ error: "quota" }, 503);
  }

  // ===== בניית המייל =====
  const box = "background:#f6f8fb;border:1px solid #e3e7ef;border-radius:10px;padding:12px 14px;margin:6px 0;white-space:pre-wrap;line-height:1.7";
  const dateText = (iso: string) => iso
    ? new Date(iso + "T12:00:00Z").toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })
    : "";
  const blocks = posts.map((p, i) => {
    const text = [p.hook, p.body, p.cta].filter(Boolean).join("\n\n");
    const meta = [p.goal, p.occasion].filter(Boolean).join(" · ");
    const script = p.script.length
      ? `<p style="margin:10px 0 2px"><b>🎬 תסריט לסרטון</b></p><div style="${box}">${p.script.map((r) => `${esc(r.t)} – ${esc(r.v)}${r.s ? " | " + esc(r.s) : ""}`).join("<br>")}</div>`
      : "";
    return `<div style="border-top:2px solid #e3e7ef;padding-top:14px;margin-top:18px">
      <h3 style="margin:0;font-size:18px">פוסט ${i + 1}${p.date ? " · " + esc(dateText(p.date)) : ""}</h3>
      ${meta ? `<p style="margin:2px 0 6px;color:#6b7487;font-size:14px">${esc(meta)}</p>` : ""}
      <p style="margin:10px 0 2px"><b>📝 הטקסט</b></p>
      <div style="${box}">${esc(text)}</div>
      ${p.tags.length ? `<p style="margin:10px 0 2px"><b>#️⃣ האשטאגים</b></p><div style="${box}" dir="auto">${esc(p.tags.join(" "))}</div>` : ""}
      ${script}
      ${p.img ? `<p style="margin:10px 0 2px"><b>📷 רעיון לתמונה</b></p><div style="${box};background:#fffbea;border-color:#f3e3a6">${esc(p.img)}</div>` : ""}
      <p style="margin:10px 0 0"><a href="${esc(links[i])}" style="color:#1d5fd1">פתח באתר עם כפתורי העתקה ←</a></p>
    </div>`;
  }).join("");

  const title = "תוכנית הפוסטים שלך" + (business ? " – " + business : "");
  const html = `<div dir="rtl" style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1b2333;max-width:640px;margin:0 auto">
    <h2 style="margin:0 0 6px">${esc(title)}</h2>
    <p style="margin:0;color:#6b7487">${posts.length} פוסטים${network ? " ל" + esc(network) : ""}${hour ? " · שעת פרסום " + esc(hour) : ""}</p>
    <div style="background:#f0f6ff;border-radius:10px;padding:10px 14px;margin:14px 0">
      📅 <b>מצורף קובץ יומן.</b> פתח אותו כדי לקבל תזכורת בכל יום שיש בו פוסט, עם הטקסט המלא בתוך האירוע.
    </div>
    ${blocks}
    <p style="font-size:13px;color:#8a93a6;margin-top:28px;border-top:1px solid #e3e7ef;padding-top:12px">
      המייל נשלח לבקשתך ממחולל הפוסטים של <a href="https://tools.bulu.ltd/posts/" style="color:#8a93a6">tools.bulu.ltd</a>.
      את הפוסטים ואת כתובת המייל עצמה לא שמרנו (רק קוד מוצפן שלה, לזמן קצר, למניעת ספאם). התוכן נוצר בעזרת בינה מלאכותית – בדקו לפני פרסום.</p>
  </div>`;

  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": BREVO_KEY, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: SENDER, to: [{ email: to }], subject: title, htmlContent: html,
      attachment: [{ name: "posts-plan.ics", content: b64(ics) }],
    }),
  });
  if (!r.ok) return reply({ error: "send", status: r.status, detail: (await r.text()).slice(0, 300) }, 502);

  return reply({ ok: true });
});

/* סגירת האתר בשבת ובימים טובים – BULU
   מכניסת השבת (40 דקות לפני השקיעה ביום שישי, לפי ירושלים) ועד צאת השבת
   (50 דקות אחרי השקיעה במוצאי שבת) מוצגת הודעה במקום תוכן הדף.
   הכול מחושב לפי שעון ישראל, בלי קשר לאזור הזמן של הגולש. לבדיקה: ?shabbat-test=1 */
(function () {
  const LAT = 31.778, LNG = 35.235;        // ירושלים
  const BEFORE = 40, AFTER = 50;            // דקות לפני השקיעה / אחרי השקיעה

  // שקיעה (UTC) לתאריך נתון – לפי האלגוריתם של NOAA
  function sunset(y, m, d) {
    const rad = Math.PI / 180;
    const N = Math.floor(275 * m / 9) - Math.floor((m + 9) / 12) * (1 + Math.floor((y - 4 * Math.floor(y / 4) + 2) / 3)) + d - 30;
    const t = N + (18 - LNG / 15) / 24;
    const M = 0.9856 * t - 3.289;
    let L = M + 1.916 * Math.sin(M * rad) + 0.020 * Math.sin(2 * M * rad) + 282.634;
    L = (L + 360) % 360;
    let RA = Math.atan(0.91764 * Math.tan(L * rad)) / rad;
    RA = (RA + 360) % 360;
    RA += Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90;
    RA /= 15;
    const sinDec = 0.39782 * Math.sin(L * rad), cosDec = Math.cos(Math.asin(sinDec));
    const cosH = (Math.cos(90.833 * rad) - sinDec * Math.sin(LAT * rad)) / (cosDec * Math.cos(LAT * rad));
    const H = Math.acos(cosH) / rad / 15;
    let UT = (H + RA - 0.06571 * t - 6.622 - LNG / 15) % 24;
    if (UT < 0) UT += 24;
    return new Date(Date.UTC(y, m - 1, d) + UT * 3600000);
  }

  // התאריך ויום השבוע בישראל
  function israelDay(now) {
    const p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'short' })
      .formatToParts(now).forEach(x => { p[x.type] = x.value; });
    return { y: +p.year, m: +p.month, d: +p.day, wd: p.weekday };
  }

  // ימים טובים בישראל (היום עצמו; הסגירה מתחילה בערב שלפניו). לעדכן כשנגמרת הרשימה.
  const YOMTOV = ['2027-04-22', '2027-04-28', '2027-06-11', '2027-10-02', '2027-10-03', '2027-10-11', '2027-10-16', '2027-10-23',
    '2028-04-11', '2028-04-17', '2028-05-31', '2028-09-21', '2028-09-22', '2028-09-30', '2028-10-05', '2028-10-12'];
  const iso = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.toISOString().slice(0, 10); };
  const holy = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 6 || YOMTOV.includes(iso(y, m, d));
  const sunsetOf = (y, m, d) => { const t = new Date(Date.UTC(y, m - 1, d)); return sunset(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); };

  // מחזיר את שעת היציאה אם עכשיו שבת או יום טוב, אחרת null
  function shabbatEnd(now) {
    const t = israelDay(now), min = 60000;
    let start = null;
    if (holy(t.y, t.m, t.d) && now < sunsetOf(t.y, t.m, t.d).getTime() + AFTER * min) start = 0;   // היום קדוש ועוד לא יצא
    else if (holy(t.y, t.m, t.d + 1) && now >= sunsetOf(t.y, t.m, t.d).getTime() - BEFORE * min) start = 1; // ערב שבת / חג
    if (start === null) return null;
    let k = start;
    while (holy(t.y, t.m, t.d + k + 1)) k++;   // שבת וחג רצופים
    return new Date(sunsetOf(t.y, t.m, t.d + k).getTime() + AFTER * min);
  }

  const test = /[?&]shabbat-test=1/.test(location.search);
  // כרטיס ביקור קיים (/card/?שם-הכרטיס) נשאר פתוח בשבת; רק היצירה והעריכה נסגרות
  const cardView = location.pathname.startsWith('/card') && /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/.test(location.search.slice(1).split('&')[0]);

  function check() {
    if (cardView) return;
    const now = new Date();
    const end = test ? new Date(now.getTime() + 3600000) : shabbatEnd(now);
    const on = document.documentElement.classList.contains('bulu-shabbat');
    if (end && !on) close(end);
    else if (!end && on) location.reload();
  }

  function close(end) {
    document.documentElement.classList.add('bulu-shabbat');
    const css = document.createElement('style');
    css.textContent = 'html.bulu-shabbat body > *:not(#bulu-shabbat){display:none !important}' +
      '#bulu-shabbat{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#1e2a3a;color:#fff;' +
      'font-family:Arial,sans-serif;text-align:center;padding:24px;z-index:99999;direction:rtl}' +
      '#bulu-shabbat .b{max-width:460px}#bulu-shabbat .i{font-size:64px;line-height:1}' +
      '#bulu-shabbat h1{font-size:30px;margin:16px 0 8px}#bulu-shabbat p{font-size:18px;color:#c9d3df;line-height:1.6;margin:0}';
    document.head.append(css);
    const time = end.toLocaleTimeString('he-IL', { timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit' });
    const show = () => {
      if (document.getElementById('bulu-shabbat')) return;
      const box = document.createElement('div');
      box.id = 'bulu-shabbat';
      box.innerHTML = '<div class="b"><div class="i">🕯️🕯️</div><h1>שבת שלום!</h1>' +
        '<p>האתר סגור בשבת.<br>נשמח לראותך במוצאי שבת, אחרי ' + time + '.</p></div>';
      document.body.append(box);
    };
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }

  check();
  setInterval(check, 60000);
})();

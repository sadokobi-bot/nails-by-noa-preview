// תפריט הנגישות וכפתור החזרה למעלה. ההעדפות נשמרות רק בדפדפן של המשתמשת.
// את ההעדפות השמורות מחיל הסקריפט הקצר שבראש כל עמוד, לפני שהדף מצויר.
(function () {
  "use strict";
  var KEY = "noa-a11y", root = document.documentElement, prefs = {};
  try { prefs = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { /* בלי שמירה */ }
  var SIZES = ["רגיל", "גדול", "גדול מאוד"];
  var OPTIONS = [
    ["contrast", "ניגודיות גבוהה"],
    ["font", "גופן קריא", "אותיות פשוטות במקום הגופן של האתר"],
    ["space", "ריווח טקסט", "יותר מקום בין אותיות, מילים ושורות"],
    ["gray", "גווני אפור"],
    ["still", "בלי אנימציות"],
    ["links", "קישורים עם קו תחתון"],
    ["heads", "הדגשת כותרות"],
    ["focus", "מיקוד בולט", "מסגרת בולטת סביב מה שנבחר במקלדת"],
    ["cursor", "סמן עכבר גדול"]
  ];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* גלישה פרטית: תקף רק לעמוד הזה */ }
  }
  function apply() {
    [1, 2].forEach(function (n) { root.classList.toggle("a11y-size-" + n, n === (prefs.size || 0)); });
    OPTIONS.forEach(function (o) { root.classList.toggle("a11y-" + o[0], !!prefs[o[0]]); });
    window.dispatchEvent(new Event("resize"));
  }

  /* ---------- התפריט ---------- */
  var open = document.createElement("button");
  open.type = "button";
  open.className = "a11y-open";
  open.setAttribute("aria-label", "תפריט נגישות");
  open.setAttribute("aria-haspopup", "dialog");
  open.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11.5" cy="4.200" r="1.800"/><path d="M11.500 8.300v5.400h4.700l2.300 5h1.700M11.500 10.500h4.200M8.700 11.900a4.700 4.700 0 1 0 6 6.300"/></svg>';

  var panel = document.createElement("dialog");
  panel.className = "a11y";
  panel.setAttribute("aria-labelledby", "a11y-title");
  panel.innerHTML =
    '<div class="a11y__head"><h2 id="a11y-title">נגישות</h2><button type="button" class="a11y__close" aria-label="לסגור את התפריט"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
    '<p class="a11y__label" id="a11y-size">גודל התצוגה</p><div class="a11y__size" role="radiogroup" aria-labelledby="a11y-size">' +
    SIZES.map(function (s, i) { return '<button type="button" role="radio" data-size="' + i + '">' + s + "</button>"; }).join("") + "</div>" +
    OPTIONS.map(function (o) {
      return '<button type="button" class="a11y__row" role="switch" data-key="' + o[0] + '"' + (o[2] ? ' aria-describedby="a11y-' + o[0] + '"' : "") + ' aria-label="' + o[1] + '"><span>' + o[1] +
        (o[2] ? '<small id="a11y-' + o[0] + '">' + o[2] + "</small>" : "") + '</span><span class="a11y__switch" aria-hidden="true"></span></button>';
    }).join("") +
    '<div class="a11y__foot"><a href="accessibility.html">הצהרת נגישות</a><button type="button" class="a11y__reset">איפוס</button></div>';
  document.body.appendChild(open);
  document.body.appendChild(panel);

  var sizes = Array.prototype.slice.call(panel.querySelectorAll("[data-size]")), keys = panel.querySelectorAll("[data-key]");
  function show() {
    sizes.forEach(function (b, i) { var on = i === (prefs.size || 0); b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; });
    keys.forEach(function (b) { b.setAttribute("aria-checked", String(!!prefs[b.dataset.key])); });
  }
  // נפתח מעל הכפתור כשיש מקום, ובמסך נמוך תופס את כל הגובה
  function reveal() {
    panel.style.bottom = "";
    panel.showModal();
    var room = open.getBoundingClientRect().top - 12;
    if (panel.offsetHeight + 12 <= room) panel.style.bottom = window.innerHeight - room + "px";
  }
  // עצירת האנימציות משנה גם את מבנה הפתיחה והגלריה, ולכן טוענים את הדף מחדש והתפריט נשאר פתוח
  function reload() {
    save();
    try { sessionStorage.setItem(KEY, "open"); } catch (e) { /* נפתח בלי התפריט */ }
    location.reload();
  }
  function resize(i) { prefs.size = i; save(); apply(); show(); }
  open.addEventListener("click", reveal);
  panel.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (e.target === panel) {                                   // לחיצה מחוץ לתפריט סוגרת אותו
      var r = panel.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) panel.close();
      return;
    }
    if (!b) return;
    if (b.classList.contains("a11y__close")) { panel.close(); return; }
    if (b.dataset.size) { resize(Number(b.dataset.size)); return; }
    if (b.dataset.key) {
      prefs[b.dataset.key] = !prefs[b.dataset.key];
      if (b.dataset.key === "still") { reload(); return; }
    } else {
      var moved = prefs.still;
      prefs = {};
      if (moved) { reload(); return; }
    }
    save(); apply(); show();
  });
  panel.querySelector(".a11y__size").addEventListener("keydown", function (e) {
    var by = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    var i = ((prefs.size || 0) + by + sizes.length) % sizes.length;
    resize(i); sizes[i].focus();
  });
  show();
  try {
    if (sessionStorage.getItem(KEY)) { sessionStorage.removeItem(KEY); reveal(); }
  } catch (e) { /* אין מה לפתוח */ }

  /* ---------- חזרה למעלה ---------- */
  var up = document.querySelector(".to-top"), foot = document.querySelector(".foot"), form = document.querySelector("#contact");
  if (!up) return;
  var narrow = window.matchMedia("(max-width: 959px)"), cover = window.matchMedia("(max-width: 959px) and (orientation: portrait)");
  var hero = document.querySelector(".hero"), sticky = document.querySelector("#sticky"), due = 0, was = window.scrollY, back = false;
  function place() {
    due = 0;
    var H = window.innerHeight, y = window.scrollY, all = document.documentElement.scrollHeight - H;
    var below = Math.max(0, H - foot.getBoundingClientRect().top);              // כמה מהתחתית כבר על המסך. הכפתור נשאר מעליה
    var box = form ? form.getBoundingClientRect() : null;
    var typing = narrow.matches && box && box.top < H - 72 && !below;          // בנייד לא מסתירים את שדות הטופס
    if (Math.abs(y - was) > 6) { back = y < was; was = y; }
    // בנייד החץ מופיע רק כשגוללים חזרה למעלה או בסוף הדף, כדי לא להסתיר את הטקסט בזמן הקריאה
    var wanted = !narrow.matches || back || below > 0 || document.activeElement === up;
    up.classList.toggle("is-on", y > H * .9 && !typing && wanted);
    // בטלפון הכול בשורה אחת: "השאירי פרטים" מתקצר ומפנה מקום לחץ
    if (sticky) sticky.classList.toggle("is-short", narrow.matches && up.classList.contains("is-on"));
    open.classList.toggle("is-cover", cover.matches && !!hero && y < 40);          // שקוף רק כל עוד הוא על צילום הפתיחה, לפני שדף הקורסים עולה
    open.classList.toggle("is-above", !narrow.matches && up.classList.contains("is-on"));   // במחשב כפתור הנגישות עולה ומפנה מקום
    open.classList.toggle("is-aside", !!typing);
    [up, open].forEach(function (b) { b.style.setProperty("--lift", below + "px"); });
    up.style.setProperty("--read", all > 0 ? Math.min(1, y / all).toFixed(3) : 0);
  }
  var ask = function () { if (!due) due = requestAnimationFrame(place); };
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  place();
})();

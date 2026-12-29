// תנועה וניווט: התמונות בפתיחה, הסרגל הצף, מחוון הצבע והגדלת התמונות.
// הדף מלא ושמיש גם בלי הקובץ הזה. כשמבקשים פחות תנועה, הפתיחה נשארת סטטית ושום דבר לא זז לבד.
(function () {
  "use strict";

  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  // "עצירת תנועה" בתפריט הנגישות פועלת כמו ההגדרה במכשיר
  var calm = document.documentElement.classList.contains("a11y-still") ? { matches: true } : window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- פתיחה ---------- */
  var hero = $("#hero");
  var photo = hero.querySelector(".hero__photo img");
  var top = $(".top");
  var phone = window.matchMedia("(max-width: 959px)"), narrow = window.matchMedia("(max-width: 759px)");
  var courses = all(".course"), open = -1, ride = 0;

  var strip = hero.querySelector(".hero__courses"), slipMax = 0, down = hero.querySelector(".hero__down");

  function measure() {
    ["--slip", "--linger"].forEach(function (k) { hero.style.removeProperty(k); });
    // במחשב הסרגל יורד לאט מהדף, עד שהוא יושב בדיוק על הגבול בין הפתיחה לקורסים
    slipMax = phone.matches || calm.matches ? 0 : Math.max(0, hero.getBoundingClientRect().bottom - strip.getBoundingClientRect().top - strip.offsetHeight / 2);
    onScroll();
  }

  /* ---------- התמונות מתחלפות באות O ---------- */
  // בטלפון הצילום ממלא את כל המסך, ולכן הוא מתחלף לאט יותר
  var cover = window.matchMedia("(max-width: 959px) and (orientation: portrait)");
  function every() { return cover.matches ? 5400 : 3400; }     // כל כמה זמן מתחלפת תמונה, באלפיות שנייה
  var box = hero.querySelector(".hero__photo"), shine = box.querySelector(".hero__shine");
  var pause = $("#hero-pause"), slides = [photo], queue = [], at = 0, timer = 0;

  /* ---------- טלפון: האותיות ---------- */
  var noa = hero.querySelector(".hero__noa");
  function outline() {                     // האותיות חוזרות לרגע לקו דק. התנועה עצמה ב-style.css
    if (!cover.matches) return;
    noa.classList.remove("is-line"); void noa.offsetWidth; noa.classList.add("is-line");
  }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { noa.classList.toggle("is-away", !e[e.length - 1].isIntersecting); }).observe(hero);

  function loadSlide(spec) {
    var part = spec.split(":"), img = new Image();
    img.alt = "";                          // קישוט. התמונה הראשונה מתוארת ב-alt שלה
    img.width = 1440; img.height = 1920;
    img.sizes = photo.sizes;
    img.srcset = part[1].split(",").map(function (w) { return "images/" + part[0] + "-" + w + ".webp " + w + "w"; }).join(", ");
    img.src = "images/" + part[0] + "-700.webp";
    return img.decode().then(function () { box.insertBefore(img, shine); slides.push(img); }, function () {});
  }
  function nextSlide() {
    var from = slides[at];
    at = (at + 1) % slides.length;
    var to = slides[at];
    slides.forEach(function (s) { s.classList.remove("is-in"); s.classList.toggle("is-on", s === from); });
    photo.style.visibility = from === photo || to === photo ? "" : "hidden";
    shine.classList.remove("is-in");
    void to.offsetWidth;                   // מתחיל את האנימציה מחדש
    to.classList.add("is-in");
    shine.classList.add("is-in");
    outline();
    if (queue.length) loadSlide(queue.shift());
  }
  function tickSlides() {
    // עוצרים כשהתמונה לא על המסך, כשהדף מוסתר או כשביקשו לעצור
    var r = box.getBoundingClientRect();
    var away = r.bottom < 80 || r.top > window.innerHeight - 40;
    var resting = away || document.hidden || pause.classList.contains("is-paused");
    if (!resting && slides.length > 1) nextSlide();
    timer = setTimeout(tickSlides, every());
  }
  function startSlides() {
    var net = navigator.connection;
    if (calm.matches || !window.Promise || !photo.decode || (net && net.saveData)) return;
    var list = box.dataset.slides.split(" ");
    // התמונות נטענות אחת אחת, אחרי שהדף עצמו מוכן. בטלפון רק הבאה בתור, כדי לא להוריד תמונות שלא יראו
    if (phone.matches) { queue = list.slice(1); loadSlide(list[0]); }
    else list.reduce(function (p, spec) { return p.then(function () { return loadSlide(spec); }); }, Promise.resolve());
    pause.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(tickSlides, cover.matches ? 5000 : 3000);          // בטלפון קודם מסתיימת הכניסה של NOA והכיתוב
  }
  pause.addEventListener("click", function () {
    var stopped = pause.classList.toggle("is-paused");
    pause.setAttribute("aria-label", stopped ? "להמשיך את החלפת התמונות" : "לעצור את החלפת התמונות");
  });
  if (document.readyState === "complete") startSlides();
  else window.addEventListener("load", startSlides);

  /* ---------- כותרת עליונה ---------- */
  function onScroll() {
    var y = window.scrollY;
    if (slipMax && y < window.innerHeight * 1.2) {
      hero.style.setProperty("--slip", Math.min(slipMax, y * .4).toFixed(1) + "px");
      hero.style.setProperty("--linger", clamp((strip.getBoundingClientRect().top - 84) / 80, 0, 1).toFixed(2));   // נמוג לפני שהוא מגיע לסרגל העליון
    }
    // בטלפון הצילום נשאר מעט מאחור, והטקסט נמוג לפני שדף הקורסים מכסה אותו
    if (!calm.matches && y < window.innerHeight * 1.2) {
      box.style.transform = cover.matches ? "translateY(" + (y * .3).toFixed(1) + "px)" : "";
      [noa, words].forEach(function (el) {
        el.style.transform = cover.matches ? "translateY(" + (y * .14).toFixed(1) + "px)" : "";
        el.style.opacity = cover.matches ? clamp(1.12 - y / (window.innerHeight * .62), 0, 1).toFixed(3) : "";
      });
    }
    down.classList.toggle("is-gone", y > 40);      // החץ סיים את התפקיד שלו
    top.classList.toggle("is-floating", y > 24);
    tuck(y);
  }

  // בטלפון הסרגל מפנה את המסך כשקוראים למטה, וחוזר בגלילה קטנה למעלה.
  // בזמן שקוראים על קורס הוא נשאר, ומציג את שלושת הקורסים במקום חלקי הדף. כך מחליפים קורס בלי לחזור לתמונות
  var words = hero.querySelector(".hero__text");
  var panel = $(".courses__panel"), sticky = $("#sticky"), seen = window.scrollY, went = 0, reading = false;
  function tuck(y) {
    var step = y - seen, H = window.innerHeight;
    seen = y;
    if (!narrow.matches) { top.classList.remove("is-tucked", "is-courses"); reading = false; delete sticky.dataset.course; return; }
    went = step * went < 0 ? step : went + step;
    var r = panel.getBoundingClientRect(), now = r.top < 96 && r.bottom > H * .4;
    if (now !== reading) {
      reading = now;
      top.classList.toggle("is-courses", now);
      went = 0;
    }
    if (reading && courses[open]) sticky.dataset.course = courses[open].querySelector("a[data-course]").dataset.course;
    else delete sticky.dataset.course;
    if (reading || ride || y < H * .8 || went < -8) top.classList.remove("is-tucked");
    else if (went > 32) top.classList.add("is-tucked");
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  var width = 0, height = 0, resizeTimer;
  window.addEventListener("resize", function () {
    // בנייד סרגל הדפדפן משנה את הגובה תוך כדי גלילה. מתעלמים משינוי כזה
    if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 140) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(start, 120);
  });
  function start() { width = window.innerWidth; height = window.innerHeight; measure(); }
  if (calm.addEventListener) calm.addEventListener("change", start);
  start();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start);

  /* ---------- גלילה רכה בלחיצה על קישור בדף ---------- */
  // יוצאת לאט ונוחתת ברכות. בקפיצה ארוכה מסך עדין מרכך את מה שעובר בדרך. כל נגיעה של המשתמשת עוצרת אותה
  var veil = document.createElement("div"), goal = "", flight = null;
  veil.className = "veil";
  veil.setAttribute("aria-hidden", "true");
  document.body.appendChild(veil);

  function endRide() {
    if (!ride) return;
    cancelAnimationFrame(ride);
    ride = 0; goal = "";
    seen = window.scrollY; went = 0;       // הנחיתה לא נחשבת גלילה למטה, והסרגל נשאר
    veil.style.opacity = "";
    if (flight) { flight.land(); flight = null; }
    markNav();
  }
  function glide(el, mark, cell) {
    endRide();
    var gap = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(el).scrollMarginTop);
    // היעד נמדד בכל פריים, כי תמונות שנטענות בדרך יכולות להזיז אותו
    var end = function () {
      if (el.id === "main") return 0;
      return clamp(el.getBoundingClientRect().top + window.scrollY - (gap || 0), 0, document.documentElement.scrollHeight - window.innerHeight);
    };
    var from = window.scrollY, far = Math.abs(end() - from) / window.innerHeight, last = 0, spent = 0;
    if (calm.matches || far < .01) { window.scrollTo({ top: end(), behavior: "instant" }); return; }
    var time = phone.matches ? Math.min(820, 380 + 170 * Math.sqrt(far)) : Math.min(1350, 620 + 240 * Math.sqrt(far)), haze = clamp((far - 1.2) / 3, 0, 1) * .62;
    goal = mark || el.id;
    if (cell) flight = fly(cell, $("#tab-" + goal));
    ride = requestAnimationFrame(function step(now) {
      // פריים איטי (למשל כשתמונה נטענת) מאט רגע את התנועה, ולא מקפיץ אותה קדימה
      spent += last ? Math.min(now - last, 28) : 0;
      last = now;
      var t = Math.min(1, spent / time), way = 1 - Math.pow(1 - Math.pow(t, 1.5), 3);
      window.scrollTo({ top: from + (end() - from) * way, behavior: "instant" });
      veil.style.opacity = (haze * Math.pow(Math.sin(Math.PI * Math.pow(t, .75)), 1.5)).toFixed(3);
      if (flight) flight.move(t);
      if (t < 1) ride = requestAnimationFrame(step); else endRide();
    });
    markNav();
  }
  // הכרטיס שנלחץ בסרגל עף אל התמונה של אותו קורס. שני הקצוות נמדדים בכל פריים, כי הדף זז תוך כדי
  function fly(cell, tab) {
    if (phone.matches || !tab) return null;
    var box = document.createElement("div"), before = document.createElement("div"), after = tab.cloneNode(true);
    box.className = "flyer"; box.setAttribute("aria-hidden", "true"); box.inert = true;
    before.className = "flyer__from"; before.appendChild(cell.querySelector("span").cloneNode(true));
    after.removeAttribute("id"); after.removeAttribute("role"); after.setAttribute("aria-selected", "true");
    box.appendChild(before); box.appendChild(after);
    document.body.appendChild(box);
    cell.classList.add("is-flying"); tab.classList.add("is-awaited");
    var move = function (t) {
      var a = cell.getBoundingClientRect(), b = tab.getBoundingClientRect(), w = clamp(t * 1.12, 0, 1), mix = function (x, y) { return x + (y - x) * w; };
      w = w * w * (3 - 2 * w);
      box.style.transform = "translate(" + mix(a.left, b.left).toFixed(1) + "px," + mix(a.top, b.top).toFixed(1) + "px)";
      box.style.width = mix(a.width, b.width).toFixed(1) + "px";
      box.style.height = mix(a.height, b.height).toFixed(1) + "px";
      box.style.setProperty("--in", clamp((w - .12) / .5, 0, 1).toFixed(3));
    };
    move(0);
    return { move: move, land: function () { box.remove(); cell.classList.remove("is-flying"); tab.classList.remove("is-awaited"); } };
  }
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (type) {
    window.addEventListener(type, endRide, { passive: true, capture: true });
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]:not(.skip)');
    if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var el = document.getElementById(a.hash.slice(1));
    if (!el) return;
    e.preventDefault();
    try { if (location.hash !== a.hash) history.pushState(null, "", a.hash); } catch (err) { /* קובץ מקומי */ }
    glide(el);
    // כמו בקישור רגיל, המשך הניווט במקלדת מתחיל מהמקום החדש
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  });

  /* ---------- בחירת קורס ---------- */
  var tabs = all(".tab"), onOpen = null, inView = {};
  var menu = all(".top__nav a");

  function markNav() {
    menu.forEach(function (a) {
      var id = a.hash.slice(1);
      // תוך כדי גלילה מסומן היעד, כדי שהקו לא יקפוץ בין החלקים שבדרך
      var on = goal ? id === goal || (id === "courses" && indexOf("#" + goal) >= 0) : id === "works" || id === "about" ? inView[id] : inView.courses && (id === "courses" || id === courses[open].id);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  function openCourse(i, focus, swiped) {
    if (focus) tabs[i].focus({ preventScroll: narrow.matches });
    if (!swiped) bring(i);
    if (i === open) return;
    var first = open < 0;
    open = i;
    tabs.forEach(function (t, n) {
      t.setAttribute("aria-selected", String(n === i));
      t.tabIndex = n === i ? 0 : -1;
      courses[n].hidden = n !== i;
      courses[n].classList.toggle("is-entering", n === i && !first);
    });
    // בקורס שנפתח טוענים את התמונות מיד. תמונת הצבע במחוון מתחילה מוסתרת, והדפדפן היה מעכב אותה
    if (!first) courses[i].querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
    if (onOpen) onOpen(courses[i]);
    markNav();
  }
  // בנייד התמונות הן חפיסה שמחליקים באצבע. הקורס שבמרכז נפתח מתחתיה, והתמונה זזה קצת בתוך המסגרת
  var deck = $("#course-tabs"), aim = -1, dots = document.createElement("div");
  dots.className = "deck-dots"; dots.setAttribute("aria-hidden", "true");
  tabs.forEach(function () { dots.appendChild(document.createElement("i")); });
  deck.after(dots);
  function deckRange() { return deck.scrollWidth - deck.clientWidth; }
  function bring(i) {
    if (!narrow.matches) return;
    var left = -deckRange() * i / (tabs.length - 1);
    if (Math.abs(deck.scrollLeft - left) < 2) return;
    aim = i;                               // בדרך לקורס השלישי לא פותחים את השני
    deck.scrollTo({ left: left, behavior: open < 0 || calm.matches ? "instant" : "smooth" });
  }
  function onDeck() {
    if (!narrow.matches) return;
    var at = Math.abs(deck.scrollLeft) / (deckRange() || 1) * (tabs.length - 1), now = Math.round(at);
    tabs.forEach(function (t, n) {
      t.style.setProperty("--x", clamp(n - at, -1, 1).toFixed(3));
      dots.children[n].classList.toggle("is-on", n === now);
    });
    if (aim >= 0) { if (Math.abs(at - aim) < .03) aim = -1; return; }
    if (now !== open) openCourse(now, false, true);
  }
  deck.addEventListener("scroll", onDeck, { passive: true });
  deck.addEventListener("touchstart", function () { aim = -1; }, { passive: true });
  window.addEventListener("resize", function () { if (narrow.matches && width !== window.innerWidth) { var i = open; open = -1; bring(i); open = i; onDeck(); } });
  function indexOf(hash) { return courses.map(function (c) { return "#" + c.id; }).indexOf(hash); }

  $("#course-tabs").setAttribute("role", "tablist");
  $("#course-tabs").setAttribute("aria-labelledby", "courses-title");
  tabs.forEach(function (t, i) {
    t.setAttribute("role", "tab");
    t.setAttribute("aria-controls", courses[i].id);
    courses[i].setAttribute("role", "tabpanel");
    courses[i].setAttribute("aria-labelledby", t.id);
    t.addEventListener("click", function (e) { e.preventDefault(); openCourse(i); });
    t.addEventListener("keydown", function (e) {
      var n = tabs.length, to = { ArrowLeft: (i + 1) % n, ArrowRight: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
      if (e.key === " ") { e.preventDefault(); openCourse(i); }
      if (to !== undefined) { e.preventDefault(); openCourse(to, true); }
    });
  });
  // קישור לקורס מהתפריט פותח אותו וגולל אל אזור הקורסים
  function goToCourse(hash, cell) {
    var i = indexOf(hash);
    if (i < 0) return false;
    if (reading) {                         // מחליפים קורס ונשארים באותו חלק: מי שקראה את התוכנית תגיע לתוכנית של הקורס החדש
      var plan = courses[open].querySelector(".course__plan").getBoundingClientRect().top < window.innerHeight * .5;
      openCourse(i);
      glide(plan ? courses[i].querySelector(".course__plan") : panel, hash.slice(1));
      return true;
    }
    openCourse(i);
    glide($("#courses"), hash.slice(1), cell);
    return true;
  }
  menu.concat(all(".hero__courses a")).forEach(function (a) {
    a.addEventListener("click", function (e) { if (goToCourse(a.hash, a.parentNode === strip ? a : null)) e.preventDefault(); });
  });
  openCourse(Math.max(0, indexOf(location.hash)));
  onDeck();
  if (indexOf(location.hash) >= 0) window.addEventListener("load", function () { $("#courses").scrollIntoView(); });

  /* ---------- מחוון הצבע ---------- */
  var slider = $("#polish-range");
  var polish = $("#polish .polish__frame");
  var demo = 0;
  function paint(v) {
    polish.style.setProperty("--c", v + "%");
    slider.setAttribute("aria-valuetext", Math.round(v) + " אחוז");
  }
  function stopDemo() { cancelAnimationFrame(demo); demo = -1; }
  slider.addEventListener("input", function () { stopDemo(); paint(+slider.value); });
  slider.addEventListener("pointerdown", stopDemo);
  slider.addEventListener("keydown", stopDemo);

  function playDemo() {
    if (demo) return;
    var t0 = performance.now(), D = 1900;
    (function step(now) {
      var t = clamp((now - t0) / D, 0, 1);
      var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      slider.value = Math.round(e * 58); paint(e * 58);
      demo = t < 1 ? requestAnimationFrame(step) : -1;
    })(t0);
  }

  /* ---------- הגדלת תמונה ---------- */
  var viewer = $("#viewer"), works = all(".works__grid a[data-name]"), current = 0;
  function show(i) {
    current = (i + works.length) % works.length;
    var a = works[current], img = $("#viewer-img");
    img.src = a.href;
    img.alt = a.querySelector("img").alt;
    $("#viewer-name").textContent = a.dataset.name;
    $("#viewer-kind").textContent = a.dataset.kind;
    $("#viewer-count").textContent = current + 1 + " מתוך " + works.length;
    if (phone.matches) [1, -1].forEach(function (d) { new Image().src = works[(current + d + works.length) % works.length].href; });
  }
  // התמונה הולכת עם האצבע: ימינה לעבודה הבאה, שמאלה לקודמת (כמו שקוראים בעברית), ולמטה כדי לסגור.
  // שתי הקשות מגדילות את המקום שהקישו עליו, ואז אפשר לגרור ולבחון את הפרטים
  function viewerTouch() {
    var img = $("#viewer-img"), box = viewer.querySelector("figure"), a = null, axis = "", dx = 0, dy = 0, zoom = 1, px = 0, py = 0, tap = 0, busy = false;
    var put = function (x, y, s, ms) {
      img.style.transition = ms && !calm.matches ? "transform " + ms + "ms cubic-bezier(.2, .7, .2, 1)" : "none";
      img.style.transform = x || y || s !== 1 ? "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + s.toFixed(3) + ")" : "";
    };
    var dim = function (v) { viewer.style.setProperty("--dim", v.toFixed(2)); };
    var reset = function () { zoom = 1; px = py = 0; busy = false; dim(1); put(0, 0, 1); };
    var keep = function () {               // בהגדלה התמונה לא נגררת אל מחוץ למסך
      var w = Math.max(0, (img.offsetWidth * zoom - box.clientWidth) / 2 + 24), h = Math.max(0, (img.offsetHeight * zoom - box.clientHeight * .7) / 2 + 24);
      px = clamp(px, -w, w); py = clamp(py, -h, h);
    };
    var turn = function (dir) {
      busy = true;
      put(dir * window.innerWidth, 0, 1, 170);
      setTimeout(function () {
        show(current + dir);
        put(-dir * window.innerWidth * .6, 0, 1);
        void img.offsetWidth;
        put(0, 0, 1, 260); busy = false;
      }, calm.matches ? 0 : 150);
    };
    viewer.addEventListener("close", reset);
    ["#viewer-next", "#viewer-prev"].forEach(function (b) { $(b).addEventListener("click", reset); });
    box.addEventListener("touchstart", function (e) {
      a = e.touches.length === 1 && !busy && !e.target.closest("button") ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, px: px, py: py } : null;
      axis = ""; dx = dy = 0;
    }, { passive: true });
    box.addEventListener("touchmove", function (e) {
      if (!a || e.touches.length > 1) { a = null; return; }
      dx = e.touches[0].clientX - a.x; dy = e.touches[0].clientY - a.y;
      if (!axis && Math.max(Math.abs(dx), Math.abs(dy)) > 7) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (!axis) return;
      if (zoom > 1) { px = a.px + dx; py = a.py + dy; keep(); put(px, py, zoom); }
      else if (axis === "x") put(dx, 0, 1);
      else { var d = Math.max(0, dy); put(0, d, 1 - Math.min(.16, d / 1600)); dim(1 - Math.min(.7, d / 420)); }
    }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (!a) return;
      var fast = Math.abs(axis === "x" ? dx : dy) / Math.max(1, e.timeStamp - a.t) > .45, from = a;
      a = null;
      if (!axis) {
        if (e.target !== img) return;
        e.preventDefault();
        if (e.timeStamp - tap < 380) {
          var r = img.getBoundingClientRect();
          tap = 0;
          if (zoom > 1) { zoom = 1; px = py = 0; }
          else { zoom = 2.4; px = (r.left + r.width / 2 - from.x) * 1.4; py = (r.top + r.height / 2 - from.y) * 1.4; keep(); }
          put(px, py, zoom, 280);
        } else tap = e.timeStamp;
        return;
      }
      if (zoom > 1) return;
      if (axis === "x" && (Math.abs(dx) > 70 || fast && Math.abs(dx) > 24)) turn(dx > 0 ? 1 : -1);
      else if (axis === "y" && (dy > 110 || fast && dy > 40)) viewer.close();
      else { dim(1); put(0, 0, 1, 260); }
    });
    box.addEventListener("touchcancel", function () { a = null; if (zoom === 1) { dim(1); put(0, 0, 1, 200); } });
  }
  if (viewer.showModal) {
    works.forEach(function (a, i) {
      a.setAttribute("aria-haspopup", "dialog");
      a.addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        show(i);
        viewer.showModal();
      });
    });
    $("#viewer-next").addEventListener("click", function () { show(current + 1); });
    $("#viewer-prev").addEventListener("click", function () { show(current - 1); });
    $("#viewer-close").addEventListener("click", function () { viewer.close(); });
    viewer.addEventListener("click", function (e) { if (e.target.closest("button, img") === null) viewer.close(); });
    if ("ontouchstart" in window) viewerTouch();
    viewer.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(current + 1);
      if (e.key === "ArrowRight") show(current - 1);
    });
  }

  /* ---------- דברים שקורים כשמגיעים אליהם ---------- */
  // הציטוט מתפרק למילים שנכנסות אחת אחרי השנייה. הטקסט המלא נשאר לקוראי מסך
  var quote = $("#quote");
  if (!calm.matches && "IntersectionObserver" in window) {
    var said = quote.querySelector("blockquote"), copy = document.createElement("span");
    copy.className = "sr";
    copy.textContent = said.textContent;
    [[".quote__one", .1, .13], [".quote__all", 1, .16]].forEach(function (part) {
      var el = said.querySelector(part[0]), list = el.textContent.split(" ");
      el.setAttribute("aria-hidden", "true");
      el.textContent = "";
      list.forEach(function (w, i) {
        var s = document.createElement("span");
        s.className = "word"; s.textContent = w;
        s.style.setProperty("--d", (part[1] + i * part[2]).toFixed(2) + "s");
        el.append(s, " ");
      });
    });
    said.prepend(copy);
    // מתנגן כשהציטוט באמת על המסך, ומתאפס כשיוצאים ממנו לגמרי
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      if (e.intersectionRatio >= .55) quote.classList.add("is-playing");
      else if (!e.isIntersecting) quote.classList.remove("is-playing");
    }, { threshold: [0, .55] }).observe(quote);
  } else quote.classList.add("is-playing");

  /* ---------- המספרים ליד התמונה של נועה ---------- */
  // כל ספרה היא סליל שמתגלגל עד המספר שכתוב ב-HTML. קורא מסך מקבל את המספר עצמו
  var stats = $(".about__facts");
  if (!calm.matches && "IntersectionObserver" in window) {
    var reels = 0;
    var buildReels = function () {
      all(".about__facts strong").forEach(function (box) {
        var value = box.textContent, roll = document.createElement("span"), said = document.createElement("span");
        roll.className = "roll"; roll.setAttribute("aria-hidden", "true");
        said.className = "sr"; said.textContent = value;
        value.split("").forEach(function (c) {
          var el = document.createElement("span"), wait = .1 + reels * .12;
          if (/\d/.test(c)) {
            var steps = 10 + Number(c);
            el.className = "roll__reel";
            for (var i = 0; i <= steps; i++) { var d = document.createElement("span"); d.textContent = i % 10; el.appendChild(d); }
            el.style.setProperty("--y", (-steps * 1.2) + "em");
            el.style.setProperty("--w", digitWidth(box, c) + "em");
            el.style.setProperty("--t", (1.3 + reels * .15).toFixed(2) + "s");
            reels++;
          } else { el.className = "roll__sign"; el.textContent = c; wait += 1.1; }
          el.style.setProperty("--wait", wait.toFixed(2) + "s");
          roll.appendChild(el);
        });
        box.textContent = "";
        box.appendChild(said); box.appendChild(roll);
      });
      stats.classList.add("is-live");
      // מתגלגל כשמגיעים, ומתאפס כשיוצאים לגמרי מהמסך
      new IntersectionObserver(function (entries) {
        var e = entries[entries.length - 1];
        if (e.intersectionRatio >= .6) stats.classList.add("is-set");
        else if (!e.isIntersecting) stats.classList.remove("is-set");
      }, { threshold: [0, .6] }).observe(stats);
    };
    // הרוחב של כל ספרה כמו בפונט עצמו, כדי שהמספר ייראה מסודר כשהוא נעצר
    var digitWidth = function (box, c) {
      var s = document.createElement("span");
      s.textContent = c; s.style.cssText = "position:absolute;visibility:hidden";
      box.appendChild(s);
      var w = s.getBoundingClientRect().width / parseFloat(getComputedStyle(box).fontSize);
      s.remove();
      return w.toFixed(4);
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildReels); else buildReels();
  }

  if (!narrow.matches) courses.forEach(function (c) { c.querySelector(".steps").tabIndex = 0; });

  /* ---------- טלפון: תוכנית הלימודים נפתחת ונסגרת ---------- */
  // הכפתור מוסתר במחשב, ושם התוכנית תמיד פתוחה. העיצוב והתנועה ב-style.css
  var planBox = $("#courses"), planKeys = courses.map(function (c) {
    var plan = c.querySelector(".course__plan"), head = plan.querySelector(".course__planhead"), name = head.querySelector("h4"), body = plan.querySelector(".plan-body"), box = document.createElement("div");
    body.id = c.id + "-body";
    box.className = "plan-toggle";
    box.innerHTML = '<button type="button" aria-expanded="false" aria-controls="' + body.id + '" aria-labelledby="' + name.id + '" aria-describedby="' + c.id + '-sum"></button><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg><small id="' + c.id + '-sum">' + plan.dataset.sum + "</small>";
    name.after(box);
    var key = box.querySelector("button");
    key.addEventListener("click", function () {
      planBox.style.setProperty("--count", plan.querySelectorAll(".steps li").length);      // הלב של הליווי נכנס אחרי השלב האחרון
      var on = planBox.classList.toggle("is-plan-open");
      // כשהשורה נמוכה במסך הדף מלווה אותה למעלה, כדי שהפתיחה תיראה ולא תקרה מתחת לקצה
      if (on && head.getBoundingClientRect().top > window.innerHeight * .4) glide(plan, c.id);
      planKeys.forEach(function (k) { k.setAttribute("aria-expanded", String(on)); });
    });
    return key;
  });

  /* ---------- העבודות: מניפה שמסתובבת לאט, ואפשר לגרור אותה ---------- */
  (function () {
    var box = $("#works"), list = $(".works__grid"), cards = Array.prototype.slice.call(list.children), n = cards.length;
    var stop = $("#works-pause"), label = $("#fan-text"), name = label.children[0], kind = label.children[1];
    var pos = phone.matches ? 8 : 3, to = pos, speed = 0, open = 0, raf = 0, last = 0, front = -1;     // pos: איזו עבודה במרכז, גם באמצע הדרך. בנייד לא פותחים בזו שכבר מופיעה בציטוט שמעל
    var SIDE = .75;                                                           // גודל התמונות שבצד, ביחס לזו שבמרכז
    var w = 0, gap = 0, push = .17, bend = 1, away = true, held = false, over = false, halted = false, wait = 0;

    function size() {
      var full = box.clientWidth;
      w = cards[0].offsetWidth;
      push = narrow.matches ? .165 : .17;
      gap = w * SIDE + (narrow.matches ? 12 : clamp(full * .014, 17, 26));
      var drop = clamp(full * .055, 18, 110);
      bend = full * full / (8 * drop);                                       // רדיוס הקשת, לפי כמה היא יורדת בקצות המסך
      list.style.setProperty("--drop", Math.round(drop * .45) + "px");
      place();
    }
    // המרחק של כרטיס מהמרכז, בדרך הקצרה סביב המעגל
    function far(i) { var d = ((i - pos) % n + n) % n; return d > n / 2 ? d - n : d; }
    function place() {
      cards.forEach(function (li, i) {
        var d = far(i), a = Math.abs(d), near = Math.max(0, 1 - a);
        near = near * near * (3 - 2 * near);
        var x = -(d * gap + clamp(d, -1, 1) * w * push) * open, turn = x / bend, seen = a < n / 2 - .6;
        li.style.transform = "translate(" + (Math.sin(turn) * bend).toFixed(1) + "px," + ((1 - Math.cos(turn)) * bend).toFixed(1) + "px) rotate(" + turn.toFixed(4) + "rad) scale(" + (SIDE + (1 - SIDE) * near).toFixed(4) + ")";
        li.style.zIndex = Math.round(100 - a * 10);
        li.style.visibility = seen ? "" : "hidden";
        li.style.setProperty("--near", near.toFixed(3));
      });
      var now = ((Math.round(pos) % n) + n) % n;
      if (now !== front) {
        if (front >= 0) cards[front].classList.remove("is-front");
        front = now;
        cards[now].classList.add("is-front");
        var a = cards[now].querySelector("a");
        name.textContent = a.dataset.name || "עוד עבודות באינסטגרם";
        kind.textContent = a.dataset.kind || "@noa.s_nails_";
        kind.dir = a.dataset.kind ? "" : "ltr";
        label.classList.remove("is-new"); void label.offsetWidth; label.classList.add("is-new");
      }
      cards[front].classList.toggle("is-still", !held && open > .98 && Math.abs(pos - to) < .02);
    }
    function step(now) {
      var dt = Math.min(.032, (now - (last || now)) / 1000); last = now;
      if (!held) {                                                             // קפיץ מרוסן: יוצא רך ונעצר בלי לקפוץ
        speed += ((to - pos) * 46 - speed * 13.6) * dt;
        pos += speed * dt;
      }
      if (box.classList.contains("is-in") && open < 1) open = Math.min(1, open + (1 - open) * dt * 3.4 + .0008);
      if (!held && Math.abs(to - pos) < .0008 && Math.abs(speed) < .002) { pos = to; speed = 0; }
      place();
      if (held || pos !== to || open < 1) raf = requestAnimationFrame(step); else { raf = 0; last = 0; }
    }
    function run() { if (!raf) { last = 0; raf = requestAnimationFrame(step); } }
    function go(k) {
      to = k; wait = 0;
      if (calm.matches) { pos = to; speed = 0; place(); } else run();
    }

    box.classList.add("is-fan");
    if (calm.matches) open = 1;
    size();
    window.addEventListener("resize", size);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);

    $("#fan-next").addEventListener("click", function () { go(Math.round(to) + 1); });
    $("#fan-prev").addEventListener("click", function () { go(Math.round(to) - 1); });

    // מתקדמת לבד כל כמה שניות, חוץ מכשמסתכלים מקרוב, גוררים או עצרו אותה
    stop.hidden = calm.matches;
    stop.addEventListener("click", function () {
      halted = stop.classList.toggle("is-paused");
      stop.setAttribute("aria-label", halted ? "להמשיך את תנועת התמונות" : "לעצור את תנועת התמונות");
    });
    list.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") over = true; });
    list.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") over = false; });
    // באצבע: מי שנגעה בגלריה ממשיכה בקצב שלה. התנועה חוזרת רק אחרי שיוצאים מהאזור וחוזרים
    box.addEventListener("touchstart", function () { over = true; }, { passive: true });
    // סוגרים תמונה מוגדלת, והגלריה כבר עומדת על אותה עבודה
    viewer.addEventListener("close", function () { if (phone.matches) go(Math.round(pos) + Math.round(far(cards.indexOf(works[current].parentNode)))); });
    setInterval(function () {
      if (calm.matches || halted || away || held || over || document.hidden || viewer.open || open < .98 || box.contains(document.activeElement) && document.activeElement.matches(":focus-visible")) { wait = 0; return; }
      if (++wait >= 6) go(Math.round(to) + 1);
    }, 500);

    // גרירה בעכבר והחלקה באצבע. בעזיבה ממשיכה קצת לפי המהירות ונעצרת על עבודה
    var x0 = 0, y0 = 0, from = 0, trail = [], dragged = false;
    list.addEventListener("dragstart", function (e) { e.preventDefault(); });
    list.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      x0 = e.clientX; y0 = e.clientY; from = pos; trail = [[e.timeStamp, e.clientX]]; dragged = false;
      var move = function (m) {
        if (!dragged && Math.abs(m.clientX - x0) < 7) return;
        if (!dragged && m.pointerType === "touch" && Math.abs(m.clientY - y0) > Math.abs(m.clientX - x0)) return;      // גוללת את הדף, לא את הגלריה
        if (!dragged) { dragged = held = true; x0 = m.clientX; from = pos; list.classList.add("is-dragging"); try { list.setPointerCapture(m.pointerId); } catch (err) { /* כבר שוחרר */ } }
        pos = to = from + (m.clientX - x0) / gap; speed = 0;
        trail.push([m.timeStamp, m.clientX]); if (trail.length > 5) trail.shift();
        run();
      };
      var end = function (u) {
        list.removeEventListener("pointermove", move); list.removeEventListener("pointerup", end); list.removeEventListener("pointercancel", end);
        if (!held) return;
        held = false; list.classList.remove("is-dragging");
        if (u.type === "pointercancel") { go(Math.round(from)); return; }                                           // הדפדפן לקח את התנועה לגלילה
        var a = trail[0], b = trail[trail.length - 1], v = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) * 1000 / gap : 0;
        speed = clamp(v, -8, 8);
        go(Math.round(pos + clamp(v * .22, -2.4, 2.4)));
      };
      list.addEventListener("pointermove", move); list.addEventListener("pointerup", end); list.addEventListener("pointercancel", end);
    });
    // לחיצה על עבודה בצד מביאה אותה למרכז, ולחיצה על זו שבמרכז מגדילה אותה
    list.addEventListener("click", function (e) {
      var li = e.target.closest("li");
      if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; return; }
      if (li && !li.classList.contains("is-front") && e.detail) { e.preventDefault(); e.stopPropagation(); go(Math.round(pos) + Math.round(far(cards.indexOf(li)))); }
    }, true);
    // מקלדת: Tab מביא כל עבודה למרכז, והחיצים מסובבים
    cards.forEach(function (li, i) {
      li.querySelector("a").addEventListener("focus", function () { if (this.matches(":focus-visible")) go(Math.round(pos) + Math.round(far(i))); });
    });
    list.addEventListener("keydown", function (e) {
      var by = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
      if (!by) return;
      e.preventDefault();
      cards[((Math.round(to) + by) % n + n) % n].querySelector("a").focus({ preventScroll: true });
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { away = !e[e.length - 1].isIntersecting; if (!away) run(); else if (phone.matches) over = false; }, { threshold: .3 }).observe(list);
      new IntersectionObserver(function (e, io) {
        if (!e[e.length - 1].isIntersecting) return;
        io.disconnect();
        list.querySelectorAll("img").forEach(function (img) { img.loading = "eager"; });
      }, { rootMargin: "900px 0px" }).observe(box);
    }
  })();

  // הצילום שמאחורי הציטוט זז לאט מהדף, והפתיחה מגיבה לעכבר
  if (!calm.matches) {
    window.addEventListener("scroll", function () {
      var r = quote.getBoundingClientRect(), H = window.innerHeight;
      if (r.bottom > 0 && r.top < H) quote.style.setProperty("--view", clamp((H - r.top) / (H + r.height), 0, 1).toFixed(3));
    }, { passive: true });
    if (window.matchMedia("(hover: hover) and (min-width: 960px)").matches) hero.addEventListener("pointermove", function (e) {
      hero.style.setProperty("--mx", (e.clientX / window.innerWidth * 2 - 1).toFixed(2));
      hero.style.setProperty("--my", (e.clientY / window.innerHeight * 2 - 1).toFixed(2));
    });
  }

  if (!("IntersectionObserver" in window)) {
    all(".steps li").forEach(function (li) { li.classList.add("is-done"); });
    all(".about > *, .works, .contact").forEach(function (el) { el.classList.add("is-in"); });
    $("#course-tabs").classList.add("is-open");
    return;
  }

  function once(els, options, fn) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); }
      });
    }, options);
    els.forEach(function (el) { io.observe(el); });
  }

  // התמונה שלו מתחילה מוסתרת, והדפדפן היה מעכב את הטעינה. לכן טוענים אותה מיד אחרי הדף
  window.addEventListener("load", function () { $("#about img").loading = "eager"; });
  // כל חלק בסיפור של נועה נכנס פעם אחת, כשמגיעים אליו (או כשכבר עברו אותו)
  var scenes = all(".about > *, .works, .contact");
  if (calm.matches) scenes.forEach(function (el) { el.classList.add("is-in"); });
  else once(scenes, { rootMargin: "100000px 0px " + (phone.matches ? "-6%" : "-22%") + " 0px" }, function (el) { el.classList.add("is-in"); });

  // תמונות הקורסים נפתחות כשהן נכנסות למסך
  var rack = $("#course-tabs");
  var openRack = function () { rack.classList.add("is-open"); setTimeout(function () { rack.classList.add("is-settled"); }, 1300); };
  if (calm.matches) openRack(); else once([rack], { rootMargin: "100000px 0px " + (phone.matches ? "0px" : "-10%") + " 0px" }, openRack);

  // שלבי הלימוד נבנים כשמגיעים אליהם, ושוב בכל פעם שפותחים קורס
  var stepsIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { stepsIO.unobserve(e.target); e.target.classList.add("is-done"); }
    });
  }, { rootMargin: "100000px 0px -14% 0px" });
  function playSteps(course) {
    course.querySelectorAll(".steps li").forEach(function (li) {
      li.classList.toggle("is-done", calm.matches);
      if (!calm.matches) stepsIO.observe(li);
    });
  }
  courses.forEach(playSteps);
  onOpen = playSteps;
  if (!calm.matches) {
    once([polish], { threshold: .55 }, playDemo);
    slider.value = 0; paint(0);
  }

  // סימון החלק הנוכחי בתפריט. באזור הקורסים מסומן הקורס הפתוח
  var nav = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { inView[e.target.id] = e.isIntersecting; });
    markNav();
  }, { rootMargin: "-45% 0px -54% 0px" });
  nav.observe($("#courses"));
  nav.observe($("#about"));
  nav.observe($("#works"));
})();

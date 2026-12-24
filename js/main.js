// טופס שנפתח בווטסאפ: מרכיב הודעה מהשדות ופותח שיחה עם נועה. שום פרט לא נשמר ולא נשלח מהאתר.
(function () {
  "use strict";

  var PHONE = "972538918091";

  var form = document.getElementById("lead-form");
  var nameField = document.getElementById("f-name");
  var note = document.getElementById("f-note");
  var error = document.getElementById("f-name-error");
  var previews = document.querySelectorAll(".preview__bubble");
  var sticky = document.getElementById("sticky");
  var picks = Array.prototype.slice.call(form.querySelectorAll('input[data-group="course"]'));

  // שם הקבוצה ניתן כאן, כדי שבלי JavaScript השדה לא יתווסף לכתובת של ווטסאפ
  picks.forEach(function (p) { p.name = "course"; });
  picks[picks.length - 1].checked = true;

  function message() {
    var name = nameField.value.trim();
    var picked = picks.filter(function (p) { return p.checked; })[0];
    var course = picked ? picked.value : "";
    var extra = note.value.trim();

    var lines = [name ? "היי נועה, אני " + name + "." : "היי נועה."];
    lines.push(course
      ? "אשמח לקבל פרטים על " + course + "."
      : "אשמח לקבל פרטים על הקורסים ולהבין מה מתאים לי.");
    if (extra) lines.push(extra);
    return lines.join("\n");
  }

  // המגבלה עצמה היא maxlength ב-index.html. כאן רק המונה
  var count = document.getElementById("f-note-count"), max = note.maxLength;
  function refresh() {
    var used = note.value.length;
    count.textContent = used ? used + " מתוך " + max : "עד " + max + " תווים";
    count.classList.toggle("is-full", used >= max);
    var m = message();
    previews.forEach(function (p) { p.textContent = m; });
  }

  function showError(on) {
    error.hidden = !on;
    if (on) nameField.setAttribute("aria-invalid", "true");
    else nameField.removeAttribute("aria-invalid");
  }

  form.addEventListener("input", function () {
    if (nameField.value.trim()) showError(false);
    refresh();
  });
  form.addEventListener("change", refresh);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!nameField.value.trim()) {
      showError(true);
      nameField.focus();
      return;
    }
    var url = "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(message());
    var win = window.open(url, "_blank");
    if (win) win.opener = null;
    else window.location.href = url; // כשהדפדפן חוסם חלון חדש
  });

  // קישור "לשאול על..." מסמן מראש את הקורס המתאים בטופס
  document.querySelectorAll("a[data-course]").forEach(function (a) {
    a.addEventListener("click", function () {
      picks.forEach(function (p) { p.checked = p.value === a.dataset.course; });
      refresh();
    });
  });

  // הכפתור הצף בנייד: מופיע אחרי הפתיחה, ונעלם כשהטופס או הכפתור של הקורס על המסך
  if ("IntersectionObserver" in window) {
    var visible = { hero: true, contact: false, foot: false };
    var update = function () { sticky.hidden = Object.keys(visible).some(function (k) { return visible[k]; }); };
    var watch = function (target, key) {
      new IntersectionObserver(function (entries) {
        visible[key] = entries[entries.length - 1].isIntersecting;
        update();
      }).observe(typeof target === "string" ? document.querySelector(target) : target);
    };
    watch(".hero", "hero");
    watch(".contact", "contact");
    watch(".foot", "foot");
    document.querySelectorAll("a[data-course]").forEach(function (a, i) { watch(a, "course" + i); });
  }

  refresh();
})();

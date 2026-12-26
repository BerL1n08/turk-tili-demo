/* Test sahifasi: teskari taymer va javoblarni darhol saqlash.
   Vaqtni server hisoblaydi — bu yerdagi taymer faqat ko'rsatadi. Vaqt tugasa forma o'zi yuboriladi;
   brauzer yopilib qolsa ham server saqlangan javoblar bilan testni yakunlaydi. */
(function () {
  "use strict";
  var bar = document.querySelector("[data-quiz]");
  var form = document.querySelector("[data-quiz-form]");
  if (!bar || !form) return;

  var status = bar.querySelector("[data-status]");
  var answered = bar.querySelector("[data-answered]");
  var timer = bar.querySelector("[data-timer]");
  var csrf = form.querySelector("input[name=csrfmiddlewaretoken]").value;
  var submitting = false;

  function finishNow() {
    if (submitting) return;
    submitting = true;
    form.submit();
  }

  // --- Taymer -------------------------------------------------------------
  var left = parseInt(bar.getAttribute("data-seconds-left"), 10);
  if (timer && !isNaN(left)) {
    var endsAt = Date.now() + left * 1000;
    var tick = function () {
      var s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      var m = Math.floor(s / 60);
      timer.textContent = (m < 10 ? "0" : "") + m + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
      timer.classList.toggle("is-low", s <= 60);
      if (s <= 0) { finishNow(); return; }
      setTimeout(tick, 250);
    };
    tick();
  }

  // --- Har bir belgilashni darhol saqlash -----------------------------------
  function countAnswered() {
    var names = {};
    form.querySelectorAll("input[type=radio]:checked").forEach(function (r) { names[r.name] = 1; });
    answered.textContent = Object.keys(names).length;
  }

  form.addEventListener("change", function (e) {
    var input = e.target;
    if (!input.matches("input[type=radio]")) return;
    countAnswered();
    status.textContent = "…";
    fetch(bar.getAttribute("data-answer-url"), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-CSRFToken": csrf },
      body: JSON.stringify({ question: input.getAttribute("data-question"), choice: input.value })
    }).then(function (res) {
      return res.json().then(function (data) { return { res: res, data: data }; });
    }).then(function (r) {
      if (r.data.closed) { finishNow(); return; }        // vaqt serverda tugagan
      status.textContent = r.res.ok ? "✓ " + bar.getAttribute("data-msg-saved") : bar.getAttribute("data-msg-error");
      status.classList.toggle("is-error", !r.res.ok);
    }).catch(function () {
      // Internet uzilsa — javob forma bilan yakunlashda baribir yuboriladi
      status.textContent = bar.getAttribute("data-msg-error");
      status.classList.add("is-error");
    });
  });

  // --- Yakunlash tugmasi ----------------------------------------------------
  form.addEventListener("submit", function (e) {
    if (submitting) return;
    if (!window.confirm(bar.getAttribute("data-msg-confirm"))) { e.preventDefault(); return; }
    submitting = true;
  });
})();

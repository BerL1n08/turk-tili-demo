/* Demo: sahifalar haqiqiy saytdan olingan nusxa, server yo'q. Shuning uchun hech qanday so'rov yuborilmaydi:
   forma va demoda bo'lmagan havolalar o'rniga qisqa izoh chiqadi. scripts/build_demo.py <head>ga qo'shadi. */
(function () {
  "use strict";
  var me = document.currentScript, root = document.documentElement;
  if (window.self !== window.top) root.classList.add("is-embedded");

  // Tanishtiruv sahifasida kun/tun almashsa, oyna ichidagi demo ham darhol almashadi
  window.addEventListener("storage", function (e) {
    if (e.key === "theme" && e.newValue) root.setAttribute("data-theme", e.newValue);
  });

  window.fetch = function () {
    return Promise.resolve(new Response('{"ok":true}', { status: 200, headers: { "Content-Type": "application/json" } }));
  };

  var toast = null, hide = 0;
  function say(text) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "demo-toast";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.hidden = false;
    toast.textContent = text;
    clearTimeout(hide);
    hide = setTimeout(function () { toast.hidden = true; }, 4000);
  }

  function run(form, button) {
    var go = form.getAttribute("data-demo-go");
    if (button && button.name === "language") go = form.getAttribute("data-demo-" + button.value);
    if (go) { window.location.href = go; return; }
    say(form.getAttribute("data-demo-msg") || me.getAttribute("data-save"));
  }

  window.addEventListener("submit", function (e) {
    e.preventDefault();
    e.stopImmediatePropagation();
    run(e.target, e.submitter);
  }, true);
  HTMLFormElement.prototype.submit = function () { run(this, null); };  // taymer tugaganda quiz.js chaqiradi

  document.addEventListener("DOMContentLoaded", function () {
    if (window.location.hash === "#namuna") say(me.getAttribute("data-sample"));
  });

  window.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a[data-demo-off], .related-widget-wrapper-link") : null;
    if (!a) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    say(a.getAttribute("data-demo-off") || me.getAttribute("data-off"));
  }, true);
})();

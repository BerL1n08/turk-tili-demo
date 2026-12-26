/* O'qituvchi paneli: kun/tun tugmalari (chap panel).
   Tanlov localStorage("theme") da saqlanadi — o'quvchi sayti bilan bir xil kalit,
   Django admin'ning theme.js fayli ham shu qiymatni o'qiydi. */
(function () {
  "use strict";
  var root = document.documentElement;

  function resolved() {
    var t = root.getAttribute("data-theme");
    if (t === "light" || t === "dark") return t;
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function sync() {
    var current = resolved();
    document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
      var on = btn.getAttribute("data-set-theme") === current;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("theme", theme); } catch (e) {}
    sync();
  }

  document.querySelectorAll("[data-set-theme]").forEach(function (btn) {
    btn.addEventListener("click", function () { setTheme(btn.getAttribute("data-set-theme")); });
  });
  // Telefondagi bitta tugma: kun <-> tun
  document.querySelectorAll("[data-toggle-theme]").forEach(function (btn) {
    btn.addEventListener("click", function () { setTheme(resolved() === "dark" ? "light" : "dark"); });
  });
  sync();
})();

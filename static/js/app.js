/* Turk tili platformasi — kichik yordamchi skriptlar (JS o'chiq bo'lsa ham sayt ishlayveradi). */
(function () {
  "use strict";

  var root = document.documentElement;

  // --- Kun / tun rejimi ---------------------------------------------------
  // Tanlov brauzerda (localStorage) saqlanadi. Boshlang'ich holat <head>dagi skriptda qo'yilgan.
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem("theme", theme); } catch (e) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0E1014" : "#E30A17");
  }

  document.querySelectorAll("[data-theme-toggle]").forEach(function (input) {
    input.checked = root.getAttribute("data-theme") === "dark";
    input.addEventListener("change", function () {
      setTheme(input.checked ? "dark" : "light");
    });
  });

  // --- Fayl tanlash: tanlangan fayl nomini ko'rsatish ---------------------
  document.querySelectorAll(".file-input input[type=file]").forEach(function (input) {
    var out = input.parentElement.querySelector("[data-file-name]");
    if (!out) return;
    var empty = out.textContent;
    var clear = input.closest(".form-field").querySelector("[data-file-clear]");
    function show() {
      out.textContent = input.files.length ? input.files[0].name : empty;
      if (clear) clear.hidden = !input.files.length;
    }
    input.addEventListener("change", show);
    if (clear) clear.addEventListener("click", function () {
      input.value = "";
      show();
      input.focus();
    });
  });

  // --- Javobni ikki marta yuborib qo'ymaslik ------------------------------
  // Sekin internetda tugma ikki marta bosilsa, ikkala fayl yuklash imkoniyati birdan sarflanmasin.
  var answer = document.getElementById("answer-form");
  if (answer) {
    var sending = false;
    answer.addEventListener("submit", function (e) {
      if (sending) e.preventDefault();
      sending = true;
    });
    window.addEventListener("pageshow", function () { sending = false; });
  }

  // --- O'chirishdan oldin so'rash -----------------------------------------
  document.querySelectorAll("[data-confirm]").forEach(function (button) {
    button.addEventListener("click", function (e) {
      if (!window.confirm(button.getAttribute("data-confirm"))) e.preventDefault();
    });
  });

  // --- "Ilova kabi o'rnatish" taklifi (bosh sahifa) -------------------------
  // Android/Chrome: brauzer o'zi "o'rnatish mumkin" desa (beforeinstallprompt). iPhone: Safari bunday
  // xabar bermaydi — yo'riqnoma ko'rsatamiz. O'rnatilgan yoki yopib qo'yilgan bo'lsa — ko'rinmaydi.
  var box = document.querySelector("[data-install]");
  if (box) {
    var installed = window.navigator.standalone === true ||
      (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
    var dismissed = false;
    try { dismissed = localStorage.getItem("install-closed") === "1"; } catch (e) {}
    var go = box.querySelector("[data-install-go]");
    var prompt = null;

    if (!installed && !dismissed) {
      window.addEventListener("beforeinstallprompt", function (e) {
        e.preventDefault();
        prompt = e;
        box.hidden = false;
      });
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
        box.querySelector("[data-install-ios]").hidden = false;
        go.hidden = true;
        box.hidden = false;
      }
    }
    go.addEventListener("click", function () {
      if (!prompt) return;
      prompt.prompt();
      prompt = null;
      box.hidden = true;
    });
    window.addEventListener("appinstalled", function () { box.hidden = true; });
    box.querySelector("[data-install-close]").addEventListener("click", function () {
      box.hidden = true;
      try { localStorage.setItem("install-closed", "1"); } catch (e) {}
    });
  }
})();

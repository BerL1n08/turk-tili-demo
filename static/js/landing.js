/* Tanishtiruv sahifasi: o'qituvchi paneli demosini oyna kengligiga moslab kichraytirish. */
(function () {
  "use strict";
  document.querySelectorAll("[data-scale]").forEach(function (box) {
    var frame = box.querySelector("iframe"), full = parseInt(box.getAttribute("data-scale"), 10);
    function fit() { frame.style.transform = "scale(" + box.clientWidth / full + ")"; }
    fit();
    window.addEventListener("resize", fit);
  });
})();

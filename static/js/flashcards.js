/* Lug'at mashqi: so'z -> tarjimasi -> "Bildim" / "Bilmadim".
   Bilmagan so'z shu mashqda bir necha kartochkadan keyin yana chiqadi. Serverga BIRINCHI javob saqlanadi:
   mashq davomida eslab qolingan so'z ham keyingi safar yana bir marta tekshiriladi. */
(function () {
  "use strict";
  var root = document.querySelector("[data-fc]");
  var data = document.getElementById("fc-cards");
  if (!root || !data) return;

  function el(name) { return root.querySelector("[data-fc-" + name + "]"); }
  var queue = JSON.parse(data.textContent);
  var total = queue.length, done = 0, open = false, hard = [];

  function show() {
    if (!queue.length) { finish(); return; }
    open = false;
    el("word").textContent = queue[0].tr;
    el("answer").textContent = "";
    el("answer").hidden = true;
    el("hint").hidden = false;
    el("choices").classList.remove("is-on");
    el("yes").disabled = el("no").disabled = true;
    el("count").textContent = done + " / " + total;
    el("bar").style.width = (done * 100 / total) + "%";
  }

  function flip() {
    if (open) return;
    open = true;
    el("answer").hidden = false;
    el("answer").textContent = queue[0].uz;
    el("hint").hidden = true;
    el("choices").classList.add("is-on");
    el("yes").disabled = el("no").disabled = false;
  }

  function save(card, known) {
    fetch(root.getAttribute("data-save-url"), {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-CSRFToken": root.getAttribute("data-csrf") },
      body: JSON.stringify({ tr: card.tr, uz: card.uz, known: known })
    }).then(function (res) {
      el("error").textContent = res.ok ? "" : root.getAttribute("data-msg-error");
    }).catch(function () { el("error").textContent = root.getAttribute("data-msg-error"); });
  }

  function answer(known) {
    if (!open) return;
    var card = queue.shift();
    if (!card.answered) { card.answered = true; save(card, known); }
    if (known) {
      done++;
    } else {
      if (hard.indexOf(card) < 0) hard.push(card);
      queue.splice(Math.min(3, queue.length), 0, card);
    }
    show();
    if (queue.length) el("card").focus({ preventScroll: true });
  }

  function finish() {
    el("bar").style.width = "100%";
    el("count").textContent = total + " / " + total;
    el("play").hidden = true;
    el("perfect").hidden = hard.length > 0;
    el("hard").hidden = hard.length === 0;
    hard.forEach(function (card) {
      var row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      row.className = "vocab__row";
      dt.textContent = card.tr;
      dt.lang = "tr";
      dd.textContent = card.uz;
      row.appendChild(dt);
      row.appendChild(dd);
      el("hard-list").appendChild(row);
    });
    el("done").hidden = false;
    el("done").focus({ preventScroll: true });
  }

  el("card").addEventListener("click", flip);
  el("yes").addEventListener("click", function () { answer(true); });
  el("no").addEventListener("click", function () { answer(false); });
  root.hidden = false;
  show();
})();

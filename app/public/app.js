// Worthy of Them: static demo. Reads data/demo.json and cached images only.
// No model or AI calls at view time. Payments are a sandbox: nothing is sent anywhere.
(function () {
  "use strict";
  var app = document.getElementById("app");

  // All text goes in with textContent, never innerHTML, so data can't inject markup.
  function h(tag, props, kids) {
    var e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      if (k === "text") e.textContent = props[k];
      else if (k === "class") e.className = props[k];
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), props[k]);
      else e.setAttribute(k, props[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }

  // Light per-browser storage. Falls back to memory if the browser blocks it.
  var mem = {};
  function get(k) { try { var v = localStorage.getItem(k); return v === null ? mem[k] : v; } catch (e) { return mem[k]; } }
  function set(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }

  function money(n, cur) { return cur + " " + n; }

  function render(data, a) {
    var cur = data.currency || "RM";
    var skey = "wot-funded-" + a.id, seenKey = "wot-seen-" + a.id;
    var funded = Math.max(0, Math.min(a.cards.length, parseInt(get(skey) || "0", 10) || 0));
    var photo = a.images[0] && a.images[0].status === "ready" ? a.images[0].src : null;
    var timers = [];
    function later(f, ms) { timers.push(setTimeout(f, ms)); }
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }

    // ---- stage (intro sequence) ----
    var imgPhoto = photo ? h("img", { src: photo, alt: "Real photo of " + a.name }) : null;
    var imgMel = h("img", { src: a.still_art, alt: "AI-illustrated picture of " + a.name + " waiting in a shelter kennel" });
    var imgHope = h("img", { src: a.images[5].src, alt: "AI-illustrated picture of " + a.name + " at home, a hoped-for future", class: "hide" });
    if (imgPhoto) imgMel.classList.add("hide");
    var cap = h("div", { class: "cap", text: a.captions.start });
    var skip = h("button", { class: "skip", text: "Skip", type: "button" });
    var badge = h("div", { class: "badge", text: imgPhoto ? a.art_label + " once the story starts" : a.art_label });
    var stage = h("div", { class: "stage", role: "button", tabindex: "0", "aria-label": "Play the story" },
      [imgPhoto, imgMel, imgHope, badge, cap, skip]);

    function setCap(t) { cap.style.opacity = 0; setTimeout(function () { cap.textContent = t; cap.style.opacity = 1; }, 320); }

    var plan = h("section", { class: "plan" });
    function toPlan() {
      clearTimers(); skip.style.display = "none";
      imgMel.classList.remove("hide"); imgHope.classList.remove("hide");
      if (imgPhoto) imgPhoto.classList.add("hide");
      plan.style.display = "block";
      setCap(a.captions.plan);
      set(seenKey, "1");
    }
    var playing = false;
    function play() {
      if (playing) return; playing = true; skip.style.display = "block";
      imgMel.classList.add("hide"); imgHope.classList.add("hide");
      if (imgPhoto) { imgPhoto.classList.remove("hide"); imgPhoto.style.transform = "scale(1.07)"; }
      else { imgMel.classList.remove("hide"); imgMel.style.transform = "scale(1.07)"; }
      setCap(a.captions.history);
      later(function () { imgMel.classList.remove("hide"); setCap(a.captions.still); }, 1600);
      later(function () { setCap(a.captions.question); }, 4800);
      later(function () { imgHope.classList.remove("hide"); setCap(a.captions.hope); }, 6400);
      later(toPlan, 9800);
    }
    stage.addEventListener("click", function (e) { if (e.target !== skip) play(); });
    stage.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); play(); } });
    skip.addEventListener("click", function (e) { e.stopPropagation(); toPlan(); });

    // ---- plan: four flip cards ----
    var cards = a.cards.map(function (c, i) {
      var front = h("div", { class: "face front" }, [
        h("img", { src: a.still_art, alt: "", style: "object-position:" + c.crop }),
        h("div", { class: "lab", text: c.card + " · " + c.title })]);
      var back = h("div", { class: "face back" }, [
        h("img", { src: a.images[5].src, alt: "", style: "object-position:" + c.crop }),
        h("div", { class: "lab", text: c.card + " · " + c.title + " ✓" })]);
      var el = h("div", { class: "card" }, [
        h("div", { class: "inner" }, [front, back]),
        h("div", { class: "sub" }, [h("span", { text: c.sub }), h("br"), h("b", { text: money(c.price, cur) })])]);
      return el;
    });
    var cum = []; a.cards.reduce(function (s, c) { s += c.price; cum.push(s); return s; }, 0);
    var progBar = h("i");
    var note = h("div", { class: "note" });
    var btns = h("div", { class: "btns" });
    var doneBox = h("div", { class: "done-box" }, [
      h("h3", { text: a.name + " is fully funded" }),
      h("div", { class: "muted", text: "Every card is flipped. In the full product, every donor receives this printable, signed by the animal." }),
      h("div", { class: "sig", text: "\u201CThank you for my life!\u201D \uD83D\uDC3E" }),
      h("button", { type: "button", text: "Print my copy", onclick: function () { window.print(); } })]);

    function paint(animate) {
      cards.forEach(function (c, i) {
        var on = i < funded;
        if (animate && on && !c.classList.contains("flipped")) setTimeout(function () { c.classList.add("flipped"); }, i * 230);
        else c.classList.toggle("flipped", on);
      });
      progBar.style.width = Math.round(cum[funded - 1] / a.goal * 100 || 0) + "%";
      Array.prototype.forEach.call(btns.children, function (b, i) { b.disabled = (i + 1) <= funded; });
      note.textContent = funded === 0
        ? "Choose an amount. It flips that card and every card to its left."
        : funded < a.cards.length
          ? funded + " of " + a.cards.length + " cards flipped. The rest of " + a.name + "'s plan is still waiting."
          : "All four cards flipped. " + a.name + " is fully funded!";
      doneBox.style.display = funded === a.cards.length ? "block" : "none";
      if (funded > 0) setCap(a.cards[funded - 1].done);
    }
    a.cards.forEach(function (c, i) {
      var last = i === a.cards.length - 1;
      btns.appendChild(h("button", {
        type: "button", class: "give" + (last ? " top" : ""),
        text: (last ? "Fund " + a.name + " " : "Give ") + money(cum[i], cur),
        onclick: function () { if (i + 1 <= funded) return; funded = i + 1; set(skey, String(funded)); paint(true); }
      }));
    });

    var coach = h("div", { class: "coach" }, [
      h("h3", { text: "Photo coach" }),
      h("div", { class: "muted", text: "A plain checklist for rescuers. It is not a score and makes no promise about adoption." }),
      h("ul", {}, (data.photo_coach || []).map(function (t) { return h("li", { text: t }); }))]);

    plan.appendChild(h("h2", { text: a.name + "'s game plan" }));
    plan.appendChild(h("div", { class: "cohort", text: a.cohort_text || a.cohort_note || "" }));
    plan.appendChild(h("div", { class: "cards" }, cards));
    plan.appendChild(h("div", { class: "progress", role: "progressbar", "aria-label": "Funding progress" }, [progBar]));
    plan.appendChild(btns);
    plan.appendChild(note);
    plan.appendChild(doneBox);
    plan.appendChild(coach);
    plan.appendChild(h("button", { class: "reset", type: "button", text: "Start over (sandbox)", onclick: function () {
      clearTimers(); playing = false; funded = 0; set(skey, "0"); set(seenKey, "");
      plan.style.display = "none"; skip.style.display = "none";
      imgHope.classList.add("hide"); if (imgPhoto) imgMel.classList.add("hide"); imgMel.style.transform = "";
      cap.textContent = a.captions.start; paint(false);
    } }));

    // ---- printable: six panels, one per image slot ----
    var panels = [
      [a.still_art, "50% 40%", "Waiting"], [a.still_art, "50% 30%", a.cards[0].title], [a.still_art, "50% 55%", a.cards[1].title],
      [a.still_art, "50% 75%", a.cards[2].title], [a.images[5].src, "50% 40%", a.cards[3].title], [a.images[5].src, "50% 60%", "Home"]
    ].map(function (p) {
      return h("div", { class: "ps-panel" }, [h("img", { src: p[0], alt: "", style: "object-position:" + p[1] }), h("p", { text: p[2] })]);
    });
    var sheet = h("div", { class: "print-sheet" }, [
      h("h2", { text: a.name + "'s journey" }),
      h("div", { class: "ps-grid" }, panels),
      h("div", { class: "ps-sign", text: "\u201CThank you for my life!\u201D \uD83D\uDC3E  \u2014 " + a.name }),
      h("div", { class: "ps-fine", text: a.art_label + ". " + (a.hypothetical_without_help ? a.hypothetical_label + " " : "") + a.sample_label + " Sandbox demo: no real money moved." })]);

    app.textContent = "";
    app.appendChild(stage);
    if (a.hypothetical_without_help) app.appendChild(h("p", { class: "hypo", text: a.hypothetical_label }));
    app.appendChild(plan);
    app.appendChild(h("p", { class: "muted", text: a.sample_label }));
    app.appendChild(sheet);

    paint(false);
    if (get(seenKey) === "1" || funded > 0) {  // repeat views go straight to the cards
      imgMel.classList.remove("hide"); imgHope.classList.remove("hide"); if (imgPhoto) imgPhoto.classList.add("hide");
      plan.style.display = "block"; cap.textContent = a.captions.plan;
    }
  }

  fetch("data/demo.json").then(function (r) { return r.json(); }).then(function (data) {
    render(data, data.animals[0]);
  }).catch(function () {
    app.textContent = "";
    app.appendChild(h("p", { class: "muted", text: "Could not load the demo data. If you opened this file directly, serve the folder over http instead (for example: python3 -m http.server)." }));
  });
})();

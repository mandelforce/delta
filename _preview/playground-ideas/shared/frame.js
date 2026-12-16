/* Builds the shared parts of each mockup page: top bar, hero copy, notes.
   Exposes window.PG with small helpers for the idea scripts. */
(function () {
  "use strict";
  var params = new URLSearchParams(location.search);
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = mq.matches || params.get("rm") === "1";
  var phone = params.get("phone") === "1";
  if (reduced) document.documentElement.classList.add("rm");
  if (phone) document.body.classList.add("phone");

  var ideas = window.IDEAS || [];
  var slug = document.body.dataset.idea;
  var i = ideas.findIndex(function (d) { return d.slug === slug; });
  var idea = ideas[i];

  // the gallery: index.html locally, the artifact's root page when published
  var HOME = location.protocol === "file:" || /\/_preview\//.test(location.pathname) ? "index.html" : "./";
  function qs() {
    var p = [];
    if (params.get("rm") === "1") p.push("rm=1");
    if (phone) p.push("phone=1");
    return p.length ? "?" + p.join("&") : "";
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }

  // Top bar
  var bar = document.querySelector(".topbar");
  if (bar && idea) {
    var prev = ideas[(i + ideas.length - 1) % ideas.length], next = ideas[(i + 1) % ideas.length];
    bar.innerHTML =
      '<a class="home" href="' + HOME + qs() + '"><b aria-hidden="true">Δ</b> Playground ideas</a>' +
      '<span class="tgls">' +
      '<button class="tgl" type="button" id="tgl-phone" aria-pressed="' + phone + '">Phone width</button>' +
      '<button class="tgl" type="button" id="tgl-rm" aria-pressed="' + reduced + '"' + (mq.matches ? ' disabled title="Your system already asks for reduced motion"' : "") + '>Reduced motion</button>' +
      '</span>' +
      '<nav class="pager" aria-label="Ideas">' +
      '<a href="' + prev.slug + '.html' + qs() + '" rel="prev"><span aria-hidden="true">←</span><span class="visually-hidden">Previous idea: ' + esc(prev.name) + '</span></a>' +
      '<span class="count">' + (i + 1) + ' / ' + ideas.length + '</span>' +
      '<a href="' + next.slug + '.html' + qs() + '" rel="next"><span class="visually-hidden">Next idea: ' + esc(next.name) + '</span><span aria-hidden="true">→</span></a>' +
      '</nav>';
    document.getElementById("tgl-phone").addEventListener("click", function () {
      phone = !phone;
      this.setAttribute("aria-pressed", phone);
      document.body.classList.toggle("phone", phone);
      if (phone) params.set("phone", "1"); else params.delete("phone");
      try { history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : "") + location.hash); } catch (e) {}
      bar.querySelectorAll(".pager a, .home").forEach(function (a) { a.href = a.getAttribute("href").split("?")[0] + qs(); });
      window.dispatchEvent(new Event("resize"));
    });
    document.getElementById("tgl-rm").addEventListener("click", function () {
      if (params.get("rm") === "1") params.delete("rm"); else params.set("rm", "1");
      location.search = params.toString();
    });
  }

  // Hero copy (same words as the live site)
  var text = document.querySelector(".hero-text");
  if (text) {
    text.innerHTML =
      '<img class="hero-logo" src="assets/delta-logo.png" alt="" width="400" height="236">' +
      '<p class="hero-kicker">Play with possibilities. Create positive change.</p>' +
      '<p class="hero-title" role="heading" aria-level="2"><span>Interactive experiences</span> <span class="accent">that create meaning.</span></p>' +
      '<p class="hero-lead">DELTA helps teams design games, stories, XR and learning experiences that change how people think, from the first idea to the playtest. We are media psychologist Christian Roth, PhD, and a network of creative partners.</p>' +
      '<div class="hero-actions"><a class="btn btn-primary" href="#notes">See the work <span aria-hidden="true">→</span></a><a class="btn btn-ghost" href="#notes">Book a free call</a></div>';
  }

  // Notes
  var notes = document.querySelector(".notes");
  if (notes && idea) {
    document.title = idea.name + " · Δ playground idea " + (i + 1);
    notes.id = "notes";
    notes.innerHTML = '<div class="notes-inner">' +
      '<h1>' + (i + 1) + '. ' + esc(idea.name) + '</h1>' +
      '<p class="tagline">' + esc(idea.tagline) + '</p>' +
      '<p class="badges"><span class="badge red">' + esc(idea.family) + '</span>' +
      '<span class="badge">Effort ' + idea.effort + '</span>' +
      '<span class="badge">' + (idea.status === "Full" ? "Full mockup" : "Simpler sketch") + '</span>' +
      '<span class="badge">' + esc(idea.theme) + '</span></p>' +
      '<dl>' +
      '<div><dt>First 5 seconds</dt><dd>' + esc(idea.first5) + '</dd></div>' +
      '<div><dt>Meaning and the link to DELTA</dt><dd>' + esc(idea.meaning) + '</dd></div>' +
      '<div><dt>On a phone</dt><dd>' + esc(idea.mobile) + '</dd></div>' +
      '<div><dt>With reduced motion</dt><dd>' + esc(idea.motion) + '</dd></div>' +
      '<div><dt>Effort: ' + idea.effort + '</dt><dd>' + esc(idea.effortWhy) + '</dd></div>' +
      '<div><dt>Risks</dt><dd>' + esc(idea.risks) + '</dd></div>' +
      '</dl>' +
      '<p class="try"><strong>Keyboard:</strong> ' + esc(idea.keys) + ' Use “Reduced motion” and “Phone width” at the top to preview both.</p>' +
      '</div>';
  }

  // Text boxes: handle Enter and the submit button ourselves. Inside a sandboxed frame
  // (such as a published artifact) the browser blocks real form submission and never
  // fires "submit", so the pages would ignore what visitors type.
  function submitForm(form) { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.isComposing || !e.target.form || e.target.tagName !== "INPUT") return;
    e.preventDefault(); submitForm(e.target.form);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("form button");
    if (!b || (b.getAttribute("type") || "submit") !== "submit") return;
    e.preventDefault(); submitForm(b.form);
  });

  // Helpers for the idea scripts
  var live = document.createElement("p");
  live.className = "visually-hidden";
  live.setAttribute("aria-live", "polite");
  document.body.appendChild(live);

  window.PG = {
    reduced: reduced,
    announce: function (msg) { live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 30); },
    svgPoint: function (svg, evt) {
      var pt = svg.createSVGPoint();
      pt.x = evt.clientX; pt.y = evt.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    },
    el: function (tag, attrs, parent) {
      var n = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (var k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    },
    // pixels on screen per SVG unit (to keep handles a fixed size)
    scale: function (svg) {
      var vb = svg.viewBox.baseVal;
      return vb.width / (svg.getBoundingClientRect().width || vb.width);
    },
    ease: function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    tween: function (ms, step, done) {
      if (reduced || ms <= 0) { step(1); if (done) done(); return function () {}; }
      var t0 = performance.now(), id;
      (function f(now) {
        var t = Math.min(1, (now - t0) / ms);
        step(PG.ease(t));
        if (t < 1) id = requestAnimationFrame(f); else if (done) done();
      })(t0);
      return function () { cancelAnimationFrame(id); };
    }
  };
})();

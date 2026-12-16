/* DELTA Innovative Learning — small, dependency-free interactions */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".nav-toggle");
  var toggleLabel = toggle && toggle.querySelector(".nav-toggle-label");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- Header state: border when scrolled; hide small logo while hero logo is visible */
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle("is-scrolled", y > 8);
    header.classList.toggle("at-top", y < window.innerHeight * 0.45);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---- Mobile navigation */
  function setNav(open) {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("nav-open", open);
    if (toggleLabel) toggleLabel.textContent = open ? "Close" : "Menu";
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setNav(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", function (mq) {
      if (mq.matches) setNav(false);
    });
  }

  /* ---- Active section in navigation */
  var links = Array.prototype.slice.call(document.querySelectorAll(".site-nav a[href^='#']"));
  // sections that belong to a nav item without having their own
  var alias = {};
  var current = null;
  function setActive(id) {
    id = alias[id] || id;
    if (id === current) return;
    current = id;
    links.forEach(function (a) {
      var match = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", match);
      if (match) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id]").forEach(function (s) { sectionObserver.observe(s); });
  }

  /* ---- Reveal on scroll */
  var revealables = document.querySelectorAll(".reveal, .perspectives-figure");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0 });
    revealables.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---- Perspectives: highlight the matching triangle */
  var figure = document.querySelector(".perspectives-figure");
  if (figure) document.querySelectorAll(".perspective").forEach(function (item) {
    var cls = "hl-" + item.getAttribute("data-tri");
    item.addEventListener("mouseenter", function () { figure.classList.add(cls); });
    item.addEventListener("mouseleave", function () { figure.classList.remove(cls); });
  });

  /* ---- Hero: Δ playground --------------------------------------------
     A red Λ (like the A in the logo) crossed by a grey prism. Visitors drag
     the points; where the prism's light face crosses the Λ the red turns warm,
     as it does in the logo. All shapes are rebuilt from the points below. */
  (function playground() {
    var root = document.getElementById("playground");
    if (!root) return;
    var svg = root.querySelector("svg");
    var handlesLayer = svg.querySelector(".pg-handles");
    var valueEl = document.getElementById("pg-value");
    var hintEl = document.getElementById("pg-hint");
    var resetBtn = document.getElementById("pg-reset");
    var VB = { w: 640, h: 700 };

    // Starting positions (in SVG units, viewBox 0 0 640 700)
    var START = {
      apex:  { x: 560, y: 24 },   // prism: top corner
      left:  { x: 24,  y: 575 },  // prism: far left corner
      inner: { x: 408, y: 575 },  // prism: inner fold
      tip:   { x: 610, y: 680 },  // prism: bottom tip
      top:   { x: 290, y: 110 }   // top of the red Λ
    };
    var LABELS = {
      apex: "Prism, top corner", left: "Prism, left corner", inner: "Prism, inner fold",
      tip: "Prism, bottom tip", top: "Top of the red delta"
    };
    var LIMITS = {
      top: { x1: 120, x2: 460, y1: 20, y2: 480 }
    };
    var BASE = { y: 590, cx: 290, outer: 140, inner: 69, half: 28 };
    var pts = clone(START);

    function clone(o) {
      var c = {};
      for (var k in o) c[k] = { x: o[k].x, y: o[k].y };
      return c;
    }
    function P(p) { return p.x.toFixed(1) + " " + p.y.toFixed(1); }
    function poly(list) { return "M" + list.map(P).join(" L") + " Z"; }

    function lambda(top) {
      var by = BASE.y, cx = BASE.cx;
      var f = (by - 250) / (by - 110); // inner apex sits at the same relative height as in the logo's A
      var innerApex = { x: cx + (top.x - cx) * f, y: by + (top.y - by) * f };
      return [
        { x: top.x - BASE.half, y: top.y }, { x: top.x + BASE.half, y: top.y },
        { x: cx + BASE.outer, y: by }, { x: cx + BASE.inner, y: by },
        innerApex,
        { x: cx - BASE.inner, y: by }, { x: cx - BASE.outer, y: by }
      ];
    }

    var el = {
      lambda: svg.querySelector("#pg-lambda"),
      facet: svg.querySelector(".pg-facet"),
      dark: svg.querySelector("#pg-face-dark"),
      light: svg.querySelector("#pg-face-light"),
      base: svg.querySelector("#pg-face-base"),
      clipLight: svg.querySelector("#pg-clip-light-path"),
      clipBase: svg.querySelector("#pg-clip-base-path"),
      ghost: svg.querySelector("#pg-ghost")
    };
    el.ghost.setAttribute("d", poly([START.apex, START.left, START.tip]));

    // Build the handles
    var handles = {};
    Object.keys(START).forEach(function (key) {
      var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "pg-handle");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-roledescription", "draggable point");
      g.setAttribute("aria-label", LABELS[key] + ". Use the arrow keys to move it.");
      g.dataset.key = key;
      g.innerHTML = '<circle class="pulse"/><circle class="hit"/><circle class="ring"/><circle class="dot"/>';
      handlesLayer.appendChild(g);
      handles[key] = g;
    });

    // Keep handles a constant size on screen, whatever the SVG's rendered size
    function sizeHandles() {
      var s = VB.w / (svg.getBoundingClientRect().width || VB.w);
      Object.keys(handles).forEach(function (k) {
        var c = handles[k].children;
        c[0].setAttribute("r", 14 * s);
        c[1].setAttribute("r", 22 * s);
        c[2].setAttribute("r", 11 * s);
        c[2].setAttribute("stroke-width", 2 * s);
        c[3].setAttribute("r", 6 * s);
        c[3].setAttribute("stroke-width", 2 * s);
      });
    }

    function render() {
      var L = lambda(pts.top);
      el.lambda.setAttribute("d", poly(L));
      el.facet.setAttribute("d", poly([
        { x: 0, y: pts.top.y }, { x: pts.top.x - 22, y: pts.top.y },
        { x: pts.top.x + 70, y: BASE.y + 10 }, { x: 0, y: BASE.y + 10 }
      ]));
      var light = poly([pts.apex, pts.left, pts.inner]);
      var base = poly([pts.left, pts.inner, pts.tip]);
      el.dark.setAttribute("d", poly([pts.apex, pts.inner, pts.tip]));
      el.light.setAttribute("d", light);
      el.base.setAttribute("d", base);
      el.clipLight.setAttribute("d", light);
      el.clipBase.setAttribute("d", base);
      Object.keys(handles).forEach(function (k) {
        var c = handles[k].children;
        for (var i = 0; i < c.length; i++) { c[i].setAttribute("cx", pts[k].x); c[i].setAttribute("cy", pts[k].y); }
      });
      var changed = Object.keys(START).some(function (k) {
        return Math.abs(pts[k].x - START[k].x) > 0.5 || Math.abs(pts[k].y - START[k].y) > 0.5;
      });
      root.classList.toggle("is-changed", changed);
      valueEl.textContent = changed && root.classList.contains("is-touched") ? "See? You're already playing." : "";
      if (root.classList.contains("is-touched")) resetBtn.hidden = !changed;
    }

    function clamp(key, p) {
      var lim = LIMITS[key] || { x1: 6, x2: VB.w - 6, y1: 6, y2: VB.h - 6 };
      return { x: Math.min(lim.x2, Math.max(lim.x1, p.x)), y: Math.min(lim.y2, Math.max(lim.y1, p.y)) };
    }

    function touch() {
      if (!root.classList.contains("is-touched")) {
        root.classList.add("is-touched");
        hintEl.hidden = true;
      }
      cancelDemo();
    }

    function toSvg(evt) {
      var pt = svg.createSVGPoint();
      pt.x = evt.clientX; pt.y = evt.clientY;
      return pt.matrixTransform(svg.getScreenCTM().inverse());
    }

    // Pointer dragging (mouse, pen and touch)
    var drag = null;
    handlesLayer.addEventListener("pointerdown", function (e) {
      var h = e.target.closest(".pg-handle");
      if (!h) return;
      e.preventDefault();
      touch();
      var key = h.dataset.key, p = toSvg(e);
      drag = { key: key, h: h, dx: pts[key].x - p.x, dy: pts[key].y - p.y, id: e.pointerId };
      h.setPointerCapture(e.pointerId);
      h.classList.add("is-dragging");
      document.body.classList.add("pg-dragging");
      h.focus({ preventScroll: true });
    });
    handlesLayer.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var p = toSvg(e);
      pts[drag.key] = clamp(drag.key, { x: p.x + drag.dx, y: p.y + drag.dy });
      render();
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.h.classList.remove("is-dragging");
      document.body.classList.remove("pg-dragging");
      drag = null;
    }
    handlesLayer.addEventListener("pointerup", endDrag);
    handlesLayer.addEventListener("pointercancel", endDrag);

    // Keyboard: arrow keys move the focused point (Shift = bigger steps)
    handlesLayer.addEventListener("keydown", function (e) {
      var h = e.target.closest(".pg-handle");
      if (!h) return;
      var step = e.shiftKey ? 40 : 10, dx = 0, dy = 0;
      if (e.key === "ArrowLeft") dx = -step;
      else if (e.key === "ArrowRight") dx = step;
      else if (e.key === "ArrowUp") dy = -step;
      else if (e.key === "ArrowDown") dy = step;
      else return;
      e.preventDefault();
      touch();
      var k = h.dataset.key;
      pts[k] = clamp(k, { x: pts[k].x + dx, y: pts[k].y + dy });
      render();
    });

    // Smooth transition between two sets of points
    var anim = null;
    function animateTo(target, ms, done) {
      if (anim) cancelAnimationFrame(anim);
      if (reduceMotion || ms <= 0) { pts = clone(target); render(); if (done) done(); return; }
      var from = clone(pts), t0 = performance.now();
      (function step(now) {
        var t = Math.min(1, (now - t0) / ms);
        var e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        Object.keys(target).forEach(function (k) {
          pts[k] = { x: from[k].x + (target[k].x - from[k].x) * e, y: from[k].y + (target[k].y - from[k].y) * e };
        });
        render();
        if (t < 1) anim = requestAnimationFrame(step); else { anim = null; if (done) done(); }
      })(t0);
    }

    resetBtn.addEventListener("click", function () {
      animateTo(START, 700, function () { resetBtn.hidden = true; });
    });

    // A short, one-time, gentle hint that the shapes can move.
    // It waits until the visitor has had time to read the headline.
    var demoTimer = null, demoRunning = false;
    function cancelDemo() {
      if (demoTimer) clearTimeout(demoTimer);
      if (demoRunning && anim) { cancelAnimationFrame(anim); anim = null; }
      demoRunning = false;
    }
    if (!reduceMotion) {
      demoTimer = setTimeout(function () {
        demoRunning = true;
        var nudge = clone(START);
        nudge.apex = { x: 532, y: 44 };
        animateTo(nudge, 900, function () {
          if (!demoRunning) return;
          animateTo(START, 900, function () { demoRunning = false; });
        });
      }, 4000);
    }

    sizeHandles();
    render();
    window.addEventListener("resize", sizeHandles);
  })();

  /* ---- Project photos with a hidden twist (Life Down the Well) */
  document.querySelectorAll("[data-twist]").forEach(function (box) {
    var btn = box.querySelector(".twist-btn");
    var before = box.querySelector(".twist-before");
    var after = box.querySelector(".twist-after");
    if (!btn || !before || !after) return;
    btn.addEventListener("click", function () {
      var on = !box.classList.contains("is-revealed");
      box.classList.toggle("is-revealed", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? "Back to the start" : "Reveal the twist";
      before.setAttribute("aria-hidden", on ? "true" : "false");
      after.setAttribute("aria-hidden", on ? "false" : "true");
    });
  });

  /* ---- Current year in footer */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();

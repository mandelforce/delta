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
  var alias = { how: "approach" };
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
  document.querySelectorAll(".perspective").forEach(function (item) {
    var cls = "hl-" + item.getAttribute("data-tri");
    item.addEventListener("mouseenter", function () { figure.classList.add(cls); });
    item.addEventListener("mouseleave", function () { figure.classList.remove(cls); });
  });

  /* ---- Hero: the Δ layers respond gently to the pointer */
  var hero = document.querySelector(".hero");
  var visual = document.querySelector(".hero-delta");
  if (hero && visual && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    var frame = null;
    hero.addEventListener("pointermove", function (e) {
      if (frame) return;
      frame = requestAnimationFrame(function () {
        var r = hero.getBoundingClientRect();
        visual.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        visual.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
        frame = null;
      });
    });
    hero.addEventListener("pointerleave", function () {
      visual.style.setProperty("--mx", 0);
      visual.style.setProperty("--my", 0);
    });
  }

  /* ---- Current year in footer */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();

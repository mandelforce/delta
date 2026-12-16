/* Δ tangram engine shared by mockups 01–03.
   Seven pieces of a Δ on a triangle grid. Drag to move (snaps to the grid),
   tap to turn 60°, F (or the Flip button) to mirror. Keyboard: arrows, R, F. */
(function () {
  "use strict";
  var L = window.Lattice;

  var COLORS = {
    big: "#BE1E2D", trapA: "#9E1015", rhoA: "#C9CBCD", trapB: "#7A0E0E",
    rhoB: "#DCDDDE", smA: "#DA6D40", smB: "#EE9A8B"
  };

  // state → lattice cells. Visual transform is: translate(t) · mirror(F) · rotate(j·60°)
  function cellsOf(piece, st) {
    return piece.cells.map(function (c) {
      return c.map(function (v) {
        var w = L.rot(v, st.j);
        if (st.F < 0) w = L.flip(w);
        return [w[0] + st.t[0], w[1] + st.t[1]];
      });
    });
  }
  // solver placement {k, f, t} (rotate after flip) → our state (mirror after rotate)
  function fromSolution(p) {
    return p.f ? { j: -p.k, F: -1, t: p.t.slice() } : { j: p.k, F: 1, t: p.t.slice() };
  }
  function outline(cells) {
    // boundary edges = edges used by one cell only; chain them into a loop
    var count = {}, edges = [];
    cells.forEach(function (c) {
      for (var i = 0; i < 3; i++) {
        var a = c[i], b = c[(i + 1) % 3];
        var k1 = a + ">" + b, k2 = b + ">" + a;
        if (count[k2]) { count[k2]--; } else { count[k1] = (count[k1] || 0) + 1; edges.push([a, b, k1]); }
      }
    });
    var open = edges.filter(function (e) { return count[e[2]] > 0; });
    var next = {};
    open.forEach(function (e) { next[e[0].join(",")] = e; });
    var start = open[0], loop = [start[0]], cur = start;
    for (var n = 0; n < open.length; n++) {
      var nx = next[cur[1].join(",")];
      if (!nx || nx === start) break;
      loop.push(nx[0]); cur = nx;
    }
    return loop;
  }

  function create(opts) {
    var svg = opts.svg, layer = opts.layer, s = opts.unit, O = opts.origin;
    var reduced = window.PG && PG.reduced;
    var pieces = L.PIECES.map(function (p) {
      var g = PG.el("g", { "class": "tg-piece", tabindex: "0", role: "button",
        "aria-roledescription": "movable piece",
        "aria-label": p.name + ". Arrow keys move it, R turns it, F flips it." }, layer);
      var pts = outline(p.cells).map(function (v) { var q = L.toXY(v, s); return q.x.toFixed(2) + " " + q.y.toFixed(2); });
      PG.el("path", { d: "M" + pts.join(" L") + " Z", fill: (opts.colors || COLORS)[p.id] }, g);
      g.dataset.id = p.id;
      return { def: p, g: g, st: { j: 0, F: 1, t: [0, 0] }, up: 0, home: { j: 0, F: 1, t: [0, 0] } };
    });
    var byId = {};
    pieces.forEach(function (p) { byId[p.def.id] = p; });
    var active = null;
    // Snapping: a fine grid (a quarter triangle) so pieces can sit anywhere, plus a
    // "magnet" that clicks a piece onto the whole-triangle grid when it's dropped close to it.
    var fine = opts.snap || 4, magnet = opts.magnet == null ? .3 : opts.magnet;
    function snap(fa, fb) {
      var w = L.nearestPoint(fa, fb), dx = (w[0] - fa) + (w[1] - fb) / 2, dy = (w[1] - fb) * L.H;
      if (Math.hypot(dx, dy) < magnet) return w;
      var f = L.nearestPoint(fa * fine, fb * fine);
      return [f[0] / fine, f[1] / fine];
    }

    function px(t) { var q = L.toXY(t, s); return { x: O.x + q.x, y: O.y + q.y }; }
    function apply(p, drag) {
      var P = drag ? { x: px(p.st.t).x + drag.x, y: px(p.st.t).y + drag.y } : px(p.st.t);
      p.g.style.transform = "translate(" + P.x.toFixed(2) + "px," + P.y.toFixed(2) + "px) scale(" + p.st.F + ",1) rotate(" + (-60 * p.st.j) + "deg)";
    }
    function centerPx(p, st) {
      var c = L.centroid(cellsOf(p.def, st || p.st)), q = L.toXY(c, s);
      return { x: O.x + q.x, y: O.y + q.y };
    }
    function keepInside(p) {
      var B = opts.bounds, guard = 0;
      while (guard++ < 40) {
        var c = centerPx(p);
        if (c.x < B.x0) p.st.t = [p.st.t[0] + 1, p.st.t[1]];
        else if (c.x > B.x1) p.st.t = [p.st.t[0] - 1, p.st.t[1]];
        else if (c.y < B.y0) p.st.t = [p.st.t[0] + 1, p.st.t[1] - 1];
        else if (c.y > B.y1) p.st.t = [p.st.t[0], p.st.t[1] + 1];
        else break;
      }
    }
    function changed(why, p) { if (opts.onChange) opts.onChange(api, why, p); }
    function front(p) { layer.appendChild(p.g); }
    function setActive(p) {
      if (active) active.g.classList.remove("is-active");
      active = p; if (p) p.g.classList.add("is-active");
    }

    function turn(p, dir) {
      var c0 = centerPx(p);
      var st = { j: p.st.j + (p.st.F > 0 ? dir : -dir), F: p.st.F, t: [0, 0] };
      var c1 = centerPx(p, st);
      var f = L.fromXY(c0.x - c1.x, c0.y - c1.y, s);
      st.t = snap(f[0], f[1]);
      p.st = st; keepInside(p); apply(p); changed("turn", p);
    }
    function flip(p) {
      var c0 = centerPx(p);
      var st = { j: p.st.j, F: -p.st.F, t: [0, 0] };
      var c1 = centerPx(p, st);
      var f = L.fromXY(c0.x - c1.x, c0.y - c1.y, s);
      st.t = snap(f[0], f[1]);
      p.st = st; keepInside(p); apply(p); changed("flip", p);
    }

    // Pointer: drag to move, tap to turn
    var drag = null;
    layer.addEventListener("pointerdown", function (e) {
      var g = e.target.closest(".tg-piece");
      if (!g || e.button > 0) return;
      e.preventDefault();
      var p = byId[g.dataset.id];
      var pt = PG.svgPoint(svg, e);
      drag = { p: p, x0: pt.x, y0: pt.y, d: { x: 0, y: 0 }, t0: performance.now(), id: e.pointerId, moved: false };
      // bring to front first: moving the element after capturing the pointer would drop the capture
      front(p); setActive(p);
      try { g.setPointerCapture(e.pointerId); } catch (err) {}
      g.classList.add("is-dragging");
      g.focus({ preventScroll: true });
      if (opts.onStart) opts.onStart(api, p);
    });
    window.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var pt = PG.svgPoint(svg, e);
      drag.d = { x: pt.x - drag.x0, y: pt.y - drag.y0 };
      if (Math.hypot(drag.d.x, drag.d.y) > 6 * PG.scale(svg)) drag.moved = true;
      if (drag.moved) apply(drag.p, drag.d);
    });
    function end(e) {
      if (!drag || e.pointerId !== drag.id) return;
      var p = drag.p;
      p.g.classList.remove("is-dragging");
      if (!drag.moved) { apply(p); turn(p, 1); }
      else {
        var f = L.fromXY(drag.d.x, drag.d.y, s);
        p.st.t = snap(p.st.t[0] + f[0], p.st.t[1] + f[1]);
        keepInside(p); apply(p); changed("move", p);
      }
      drag = null;
    }
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    layer.addEventListener("focusin", function (e) {
      var g = e.target.closest(".tg-piece"); if (g) setActive(byId[g.dataset.id]);
    });

    layer.addEventListener("keydown", function (e) {
      var g = e.target.closest(".tg-piece");
      if (!g) return;
      var p = byId[g.dataset.id], t = p.st.t, k = e.shiftKey ? 1 / fine : 1; // Shift = fine steps
      if (e.key === "ArrowLeft") p.st.t = [t[0] - k, t[1]];
      else if (e.key === "ArrowRight") p.st.t = [t[0] + k, t[1]];
      else if (e.key === "ArrowUp") { p.st.t = (p.up++ % 2) ? [t[0] - k, t[1] + k] : [t[0], t[1] + k]; }
      else if (e.key === "ArrowDown") { p.st.t = (p.up++ % 2) ? [t[0] + k, t[1] - k] : [t[0], t[1] - k]; }
      else if (e.key === "r" || e.key === "R" || e.key === "Enter" || e.key === " ") { e.preventDefault(); turn(p, e.shiftKey ? -1 : 1); PG.announce(p.def.name + " turned."); return; }
      else if (e.key === "f" || e.key === "F") { e.preventDefault(); flip(p); PG.announce(p.def.name + " flipped."); return; }
      else return;
      e.preventDefault();
      if (opts.onStart) opts.onStart(api, p);
      keepInside(p); apply(p); changed("move", p);
    });

    // Place all pieces at once. targets: {id: {j, F, t}}; picks the shortest turn.
    function set(targets, why) {
      var used = {};
      pieces.forEach(function (p) {
        var tg = targets[p.def.id];
        if (!tg) return;
        var j = tg.j;
        while (j - p.st.j > 3) j -= 6;
        while (p.st.j - j > 3) j += 6;
        p.st = { j: j, F: tg.F, t: tg.t.slice() };
        apply(p);
      });
      changed(why || "set");
    }
    // Map a solver solution onto pieces, swapping same-shaped pieces if that means less travel
    function setSolution(sol, offset, why) {
      var targets = {};
      // trapB/rhoB are copies of trapA/rhoA shifted by one row, so they can swap places
      var pairs = { trapA: "trapB", rhoA: "rhoB" }, delta = [0, -1];
      sol.forEach(function (x) { targets[x.id] = fromSolution({ k: x.k, f: x.f, t: [x.t[0] + offset[0], x.t[1] + offset[1]] }); });
      function swapState(st, sign) { // same cells, other piece of the pair
        var w = L.rot(delta, st.j); if (st.F < 0) w = L.flip(w);
        return { j: st.j, F: st.F, t: [st.t[0] - sign * w[0], st.t[1] - sign * w[1]] };
      }
      function d(p, tg) { var c1 = centerPx(p), c2 = centerPx(p, tg); return Math.hypot(c1.x - c2.x, c1.y - c2.y); }
      Object.keys(pairs).forEach(function (a) {
        var b = pairs[a], pa = byId[a], pb = byId[b];
        var aAsB = swapState(targets[b], -1), bAsA = swapState(targets[a], 1);
        if (d(pa, aAsB) + d(pb, bAsA) < d(pa, targets[a]) + d(pb, targets[b])) {
          targets[a] = aAsB; targets[b] = bAsA;
        }
      });
      set(targets, why);
    }
    function home(offset, why) {
      var t = {};
      pieces.forEach(function (p) { t[p.def.id] = { j: 0, F: 1, t: offset ? offset.slice() : [0, 0] }; });
      set(t, why || "home");
    }
    function cellKeys() {
      var seen = {}, overlap = false;
      pieces.forEach(function (p) {
        cellsOf(p.def, p.st).forEach(function (c) { var k = L.key(c); if (seen[k]) overlap = true; seen[k] = true; });
      });
      return { keys: seen, overlap: overlap };
    }
    function offHome(offset) {
      offset = offset || [0, 0];
      return pieces.some(function (p) { return ((p.st.j % 6) + 6) % 6 !== 0 || p.st.F !== 1 || p.st.t[0] !== offset[0] || p.st.t[1] !== offset[1]; });
    }

    pieces.forEach(function (p) { apply(p); });
    if (!reduced) setTimeout(function () { svg.classList.add("tg-ready"); }, 50);

    var api = {
      pieces: pieces, byId: byId, set: set, setSolution: setSolution, home: home, cellKeys: cellKeys,
      offHome: offHome, turn: turn, flip: flip, active: function () { return active; },
      cellsPath: function (cells, off) {
        off = off || [0, 0];
        return cells.map(function (c) {
          return "M" + c.map(function (v) { var q = px([v[0] + off[0], v[1] + off[1]]); return q.x.toFixed(1) + " " + q.y.toFixed(1); }).join(" L") + " Z";
        }).join(" ");
      },
      outlinePath: function (cells, off) {
        off = off || [0, 0];
        return "M" + outline(cells).map(function (v) { var q = px([v[0] + off[0], v[1] + off[1]]); return q.x.toFixed(1) + " " + q.y.toFixed(1); }).join(" L") + " Z";
      }
    };
    return api;
  }

  window.Tangram = { create: create, COLORS: COLORS, fromSolution: fromSolution };
})();

/* DELTA Innovative Learning — Δ playground: "It comes alive".
   Seven pieces of a Δ. Visitors pull them apart, build something and say what it is;
   the shape then behaves like what they named (a bird flaps, a boat sails, a rocket fires).
   Built from the mockups in _preview/playground-ideas/ (idea 19). No dependencies. */
(function () {
  "use strict";
  var root = document.getElementById("playground");
  if (!root || !document.getElementById("pg-svg")) return;
  var reducedMQ = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Small helpers (what the mockups called PG) */
  var live = document.getElementById("pg-cap");
  var PG = {
    reduced: reducedMQ.matches,
    announce: function (msg) { if (!live) return; live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 30); },
    svgPoint: function (svg, evt) { var pt = svg.createSVGPoint(); pt.x = evt.clientX; pt.y = evt.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); },
    el: function (tag, attrs, parent) { var n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; },
    scale: function (svg) { var vb = svg.viewBox.baseVal; return vb.width / (svg.getBoundingClientRect().width || vb.width); }
  };

  /* Text box: handle Enter and the → button directly (also works where form submission is blocked) */
  root.addEventListener("keydown", function (e) {
    if (e.key !== "Enter" || e.isComposing || !e.target.form || e.target.tagName !== "INPUT") return;
    e.preventDefault(); e.target.form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  root.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("form button");
    if (!b || (b.getAttribute("type") || "submit") !== "submit") return;
    e.preventDefault(); b.form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });

  // the no-JavaScript picture is replaced by the movable pieces
  var still = root.querySelector(".pg-static");
  if (still) still.parentNode.removeChild(still);

  /* ---- Triangle grid ---- */
/* Triangle-lattice helpers shared by the tangram mockups (01–03).
   A lattice point is (a, b): screen x = (a + b/2)·s, screen y = −b·(√3/2)·s.
   A unit cell is an up triangle U(a,b) or a down triangle D(a,b). */
(function (root) {
  "use strict";
  var H = Math.sqrt(3) / 2;

  function U(a, b) { return [[a, b], [a + 1, b], [a, b + 1]]; }
  function D(a, b) { return [[a + 1, b], [a + 1, b + 1], [a, b + 1]]; } // both counter-clockwise
  function key(cell) {
    return cell.map(function (v) { return v[0] + "," + v[1]; }).sort().join("|");
  }
  function rot(v, k) { // 60° steps counter-clockwise (on screen: as you'd expect, anticlockwise)
    var a = v[0], b = v[1];
    k = ((k % 6) + 6) % 6;
    for (var i = 0; i < k; i++) { var t = a; a = -b; b = t + b; }
    return [a, b];
  }
  function flip(v) { return [-v[0] - v[1], v[1]]; } // mirror left ↔ right
  function toXY(v, s) { return { x: (v[0] + v[1] / 2) * s, y: -v[1] * H * s }; }
  function fromXY(x, y, s) { var b = -y / (H * s); return [x / s - b / 2, b]; }
  function nearestPoint(fa, fb) {
    // nearest lattice point to fractional (fa, fb), in screen distance
    var best = null, bd = Infinity;
    [Math.floor(fa), Math.ceil(fa)].forEach(function (a) {
      [Math.floor(fb), Math.ceil(fb)].forEach(function (b) {
        var dx = (a - fa) + (b - fb) / 2, dy = (b - fb) * H, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = [a, b]; }
      });
    });
    return best;
  }

  /* The seven pieces: a Δ of side 4 cut along the lattice.
     Cells are given in their home position (the assembled Δ). */
  var PIECES = [
    { id: "big",   name: "Large triangle",     cells: [U(0, 2), U(1, 2), U(0, 3), D(0, 2)] },
    { id: "trapA", name: "Trapezoid",          cells: [U(0, 1), D(0, 1), U(1, 1)] },
    { id: "rhoA",  name: "Diamond",            cells: [D(1, 1), U(2, 1)] },
    { id: "trapB", name: "Second trapezoid",   cells: [U(0, 0), D(0, 0), U(1, 0)] },
    { id: "rhoB",  name: "Second diamond",     cells: [D(1, 0), U(2, 0)] },
    { id: "smA",   name: "Small triangle",     cells: [D(2, 0)] },
    { id: "smB",   name: "Second small triangle", cells: [U(3, 0)] }
  ];

  // Transform the cells of a piece: flip, then rotate k·60°, then translate by t
  function place(cells, k, f, t) {
    return cells.map(function (c) {
      return c.map(function (v) {
        var w = f ? flip(v) : v;
        w = rot(w, k);
        return [w[0] + t[0], w[1] + t[1]];
      });
    });
  }
  function centroid(cells) {
    var a = 0, b = 0, n = 0;
    cells.forEach(function (c) { c.forEach(function (v) { a += v[0]; b += v[1]; n++; }); });
    return [a / n, b / n];
  }

  /* Parse a silhouette drawn as text: rows top → bottom, one character per cell,
     'x' = filled. Cells alternate up/down along a row like a real triangle grid. */
  function parse(rows) {
    var R = rows.length, out = [];
    rows.forEach(function (row, i) {
      var b = R - 1 - i;
      for (var c = 0; c < row.length; c++) {
        if (row[c] !== "x") continue;
        var d = c - b;
        if (((d % 2) + 2) % 2 === 0) out.push(U(d / 2, b));
        else out.push(D((d - 1) / 2, b));
      }
    });
    return out;
  }

  /* Small exact-cover solver: which placements of the 7 pieces fill the cells? */
  function solve(targetCells, limit) {
    var target = {};
    targetCells.forEach(function (c) { target[key(c)] = true; });
    var orient = PIECES.map(function (p) {
      var seen = {}, list = [];
      for (var f = 0; f < 2; f++) for (var k = 0; k < 6; k++) {
        var cells = place(p.cells, k, f, [0, 0]);
        // normalise so a fixed reference cell sits on the origin, to dedupe
        var ks = cells.map(key).sort().join("/");
        // translate-invariant signature
        var minA = Infinity, minB = Infinity;
        cells.forEach(function (c) { c.forEach(function (v) { if (v[1] < minB || (v[1] === minB && v[0] < minA)) { minB = v[1]; minA = v[0]; } }); });
        var sig = place(cells, 0, 0, [-minA, -minB]).map(key).sort().join("/");
        if (seen[sig]) continue;
        seen[sig] = true;
        list.push({ k: k, f: f, cells: cells });
      }
      return list;
    });
    var tkeys = Object.keys(target), solutions = [];
    var used = {};
    // candidate translations: align any vertex of the piece to any vertex of the target
    var tverts = {};
    targetCells.forEach(function (c) { c.forEach(function (v) { tverts[v[0] + "," + v[1]] = v; }); });
    var tv = Object.keys(tverts).map(function (k) { return tverts[k]; });
    function placements(pi) {
      var res = [];
      orient[pi].forEach(function (o) {
        var v0 = o.cells[0][0], seen = {};
        tv.forEach(function (v) {
          var t = [v[0] - v0[0], v[1] - v0[1]];
          for (var j = 0; j < 3; j++) {
            var tt = [v[0] - o.cells[0][j][0], v[1] - o.cells[0][j][1]];
            var sk = tt.join(",");
            if (seen[sk]) continue; seen[sk] = true;
            var cells = place(o.cells, 0, 0, tt), keys = cells.map(key);
            if (keys.every(function (k) { return target[k]; })) res.push({ k: o.k, f: o.f, t: tt, keys: keys });
          }
        });
      });
      return res;
    }
    var P = PIECES.map(function (_, i) { return placements(i); });
    var sol = [];
    function rec(i) {
      if (solutions.length >= (limit || 1)) return;
      if (i === PIECES.length) { solutions.push(sol.slice()); return; }
      for (var j = 0; j < P[i].length; j++) {
        var p = P[i][j];
        if (p.keys.some(function (k) { return used[k]; })) continue;
        p.keys.forEach(function (k) { used[k] = true; });
        sol.push({ id: PIECES[i].id, k: p.k, f: p.f, t: p.t });
        rec(i + 1);
        sol.pop();
        p.keys.forEach(function (k) { delete used[k]; });
      }
    }
    if (tkeys.length === 16) rec(0);
    return solutions;
  }

  var api = { H: H, U: U, D: D, key: key, rot: rot, flip: flip, toXY: toXY, fromXY: fromXY,
    nearestPoint: nearestPoint, PIECES: PIECES, place: place, centroid: centroid, parse: parse, solve: solve };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Lattice = api;
})(window);


  /* ---- Outlines the seven pieces can make (used by the #try= links) ---- */
/* Outlines that can each be built from exactly the seven Δ pieces (checked by Lattice.solve).
   Drawn as text: one character per triangle cell, 'x' = filled. */
window.SHAPES = [
  { id: "delta", word: "Δ", label: "Δ", caption: "Δ. Change, made of seven pieces.",
    rows: ["...x...", "..xxx..", ".xxxxx.", "xxxxxxx"] },
  { id: "boat", word: "Boat", label: "a boat", caption: "A boat. Learning is a journey.",
    rows: [".....x..", "....xxx.", "...xxxxx", ".xxxxxxx"] },
  { id: "bird", word: "Bird", label: "a bird", caption: "A bird. Rise above it to see the whole system.",
    rows: ["..xx.....xx", "...xx...xx.", "....xxxxx..", ".....xxx..."] },
  { id: "bridge", word: "Bridge", label: "a bridge", caption: "A bridge. Connecting people and ideas.",
    rows: [".xxxxxxxxx.", "xxx..x..xxx"] },
  { id: "mountains", word: "Mountains", label: "mountains", caption: "Mountains. A good challenge.",
    rows: ["......x......", ".....xxx...x.", "..xxxxxxxxxxx"] },
  { id: "tent", word: "Tent", label: "a tent", caption: "A tent. A safe place to try things.",
    rows: ["......x....", ".....xxx...", "....xx.xx..", "...xx...xx.", "..xx.....xx"] }
];


  /* ---- Tangram engine ---- */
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


  /* ---- It comes alive ---- */
{
  const L = Lattice, UNIT = 72, O = { x: 116, y: 375 };
  const svg = document.getElementById("pg-svg"), corner = document.getElementById("playground"), alive = document.getElementById("pg-alive");
  const cap = document.getElementById("pg-cap"), sub = document.getElementById("pg-sub"), form = document.getElementById("pg-form"), input = document.getElementById("pg-name");
  const sugg = document.getElementById("pg-sugg"), flipBtn = document.getElementById("pg-flip"), resetBtn = document.getElementById("pg-reset");
  const behind = document.getElementById("pg-behind"), front = document.getElementById("pg-front");

  // What a name makes the shape do. Order matters: the first match wins.
  const BEHAVIOURS = [
    ["slither", /snake|serpent|python|cobra|viper/],
    ["inch", /worm|caterpillar|larva|\bslug/],
    ["fly", /bird|eagle|crow|swan|dove|plane|kite|butterfly|dragon|angel|owl|gull|duck|wing|\bbat\b|parrot|hawk|goose|\bbee\b|moth|pigeon|phoenix|\bfly\b/],
    ["swim", /fish|whale|shark|dolphin|submarine|\bseal\b|octopus|turtle|\bray\b|mermaid|seahorse|swim/],
    ["bob", /boat|ship|sail|yacht|canoe|ferry|raft|\bark\b/],
    ["beat", /heart|love|kiss/],
    ["launch", /rocket|arrow|spaceship|ufo|\bjet\b|firework/],
    ["sunrise", /mountain|hill|volcano|pyramid|island|landscape|valley|sunset|sunrise|alps|rainbow/],
    ["glow", /lighthouse|lamp|lantern|candle|fire|torch/],
    ["home", /house|home|tent|castle|church|temple|\bhut\b|cabin|camp|tower|barn|cottage|village|school|igloo/],
    ["bloom", /flower|blossom|bloom|rose|tulip|daisy|lily|orchid|petal|poppy|lotus/],
    ["grow", /tree|plant|forest|seed|cactus|leaf|bush|garden|mushroom/],
    ["chat", /people|team|friends|family|\bus\b|\bwe\b|crowd|couple|group|meeting|conversation/],
    ["dance", /person|\bme\b|dancer|\bman\b|woman|child|\bkid|robot|\bcat\b|\bdog\b|\bfox\b|horse|monster|giraffe|rabbit|bunny|bear|dino|elephant|penguin|frog|baby|girl|\bboy\b|king|queen|alien|\bi\b/],
    ["drive", /\bcar\b|train|\bbus\b|bike|bicycle|tractor|truck|wagon|\btank\b|\bvan\b|taxi/],
    ["sleep", /moon|night|sleep|dream|cloud|\bbed\b|tired/],
    ["rain", /rain|storm|waterfall|shower|umbrella/],
    ["spin", /star|\bsun\b|wheel|diamond|crystal|\bgem\b|snow|flake|windmill|planet|galaxy/]
  ];
  const RUDE = /fuck|shit|dick|cock|penis|pussy|cunt|nazi|hitler|porn|\bsex/;
  const GUESS_WORD = { boat: "boat", bird: "bird", bridge: "bridge", mountains: "mountain", tent: "tent", delta: "" };
  let named = false, anims = [], timers = [], touched = false;

  const tg = Tangram.create({
    svg, layer: document.getElementById("pg-layer"), unit: UNIT, origin: O,
    bounds: { x0: 30, x1: 490, y0: 30, y1: 470 },
    onChange(api, why) {
      const off = api.offHome();
      corner.classList.toggle("is-changed", off);
      resetBtn.hidden = !off || !touched;
      if (why === "home") { stop(); form.hidden = true; touched = false; cap.textContent = "Seven pieces of a delta. Pull a piece out and make something."; return; }
      if (!off) return;
      if (!touched) return;
      if (form.hidden) { form.hidden = false; }
      if (!named) suggest();
    },
    onStart() { touched = true; quietInvite(); if (named) { stop(); cap.textContent = "Changed it? Then what is it now?"; } }
  });
  document.getElementById("pg-ghost").setAttribute("d", tg.outlinePath(L.PIECES.flatMap(p => p.cells)));
  // each piece gets an inner group, so it can move without disturbing its place on the grid
  tg.pieces.forEach(p => { const w = PG.el("g", {}); p.g.insertBefore(w, p.g.firstChild); w.appendChild(p.g.querySelector("path")); p.w = w; });

  /* ---------- geometry: from the page (global) to a piece's own coordinates ---------- */
  const rotV = (v, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }; };
  function T(p) { const q = L.toXY(p.st.t, UNIT); return { x: O.x + q.x, y: O.y + q.y }; }
  function toGlobal(p, v) { const r = rotV(v, -60 * p.st.j), t = T(p); return { x: t.x + p.st.F * r.x, y: t.y + r.y }; }
  function vecToLocal(p, d) { return rotV({ x: p.st.F * d.x, y: d.y }, 60 * p.st.j); }
  function toLocal(p, g) { const t = T(p); return vecToLocal(p, { x: g.x - t.x, y: g.y - t.y }); }
  function centre(p) { return toGlobal(p, (q => ({ x: q.x, y: q.y }))(L.toXY(L.centroid(p.def.cells), UNIT))); }
  // animate one piece with frames written in page terms: move (dx, dy), turn (rot°) and scale around point h
  function move(p, frames, h, opts) {
    if (PG.reduced) return;
    const lh = toLocal(p, h);
    const kf = frames.map(f => {
      const ld = vecToLocal(p, { x: f.dx || 0, y: f.dy || 0 });
      return { transform: `translate(${ld.x.toFixed(1)}px,${ld.y.toFixed(1)}px) translate(${lh.x.toFixed(1)}px,${lh.y.toFixed(1)}px) rotate(${((f.rot || 0) * p.st.F).toFixed(1)}deg) scale(${f.s || 1}) translate(${(-lh.x).toFixed(1)}px,${(-lh.y).toFixed(1)}px)` };
    });
    anims.push(p.w.animate(kf, Object.assign({ duration: 1000, iterations: Infinity, easing: "ease-in-out" }, opts)));
  }
  function moveAll(frames, origin, opts) {
    if (PG.reduced) return;
    alive.style.transformOrigin = `${origin.x}px ${origin.y}px`; alive.style.transformBox = "view-box";
    anims.push(alive.animate(frames, Object.assign({ duration: 2600, iterations: Infinity, easing: "ease-in-out" }, opts)));
  }
  function stop() {
    named = false; anims.forEach(a => a.cancel()); anims = []; timers.forEach(clearTimeout); timers = [];
    behind.innerHTML = ""; front.innerHTML = ""; sub.hidden = true;
  }

  /* ---------- a gentle guess, from how much the arrangement overlaps known outlines ---------- */
  function guess() {
    const mine = Object.keys(tg.cellKeys().keys).map(k => k.split("|").map(v => v.split(",").map(n => Math.round(+n))));
    const set = new Set(mine.map(L.key)), mc = L.centroid(mine);
    // still mostly the Δ? then it's too early to guess
    if (L.PIECES.flatMap(p => p.cells).filter(c => set.has(L.key(c))).length >= 12) return "";
    let best = null, score = 0;
    SHAPES.forEach(s => {
      if (s.id === "delta") return;
      const cells = L.parse(s.rows), sc = L.centroid(cells);
      const base = L.nearestPoint(mc[0] - sc[0], mc[1] - sc[1]);
      for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) {
        const n = cells.filter(c => set.has(L.key(c.map(v => [v[0] + base[0] + da, v[1] + base[1] + db])))).length / 16;
        if (n > score) { score = n; best = s.id; }
      }
    });
    return score >= .8 ? GUESS_WORD[best] : "";
  }
  function suggest() { cap.textContent = "What is it? Type a word and press Enter."; }

  /* ---------- the payoff ---------- */
  function name() {
    const v = input.value.trim().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
    if (!v) return input.focus();
    const low = v.toLowerCase();
    if (RUDE.test(low)) { stop(); cap.textContent = "Let’s keep it friendly. What else could it be?"; input.select(); return; }
    stop(); named = true;
    const ps = tg.pieces.map(p => ({ p, c: centre(p) }));
    const xs = ps.map(o => o.c.x), ys = ps.map(o => o.c.y);
    const B = { x0: Math.min(...xs) - 40, x1: Math.max(...xs) + 40, y0: Math.min(...ys) - 40, y1: Math.max(...ys) + 40 };
    const C = { x: (B.x0 + B.x1) / 2, y: (B.y0 + B.y1) / 2 }, W = B.x1 - B.x0;
    const hit = BEHAVIOURS.find(([, re]) => re.test(low)), kind = hit ? hit[0] : "breathe";
    const byX = [...ps].sort((a, b) => a.c.x - b.c.x), byY = [...ps].sort((a, b) => a.c.y - b.c.y);
    const add = (html, where = behind) => { where.insertAdjacentHTML("beforeend", html); };
    // the real outline box of the pieces, in SVG units
    const realBox = () => { const r = document.getElementById("pg-layer").getBoundingClientRect(), m = svg.getScreenCTM().inverse(), pt = (x, y) => { const q = svg.createSVGPoint(); q.x = x; q.y = y; return q.matrixTransform(m); }, a = pt(r.left, r.top), b = pt(r.right, r.bottom); return { x0: a.x, y0: a.y, x1: b.x, y1: b.y }; };

    ({
      fly() {
        let wings = ps.filter(o => Math.abs(o.c.x - C.x) > W * .2);
        if (wings.length < 2) wings = [byX[0], byX[byX.length - 1]];
        // all pieces of one wing turn together around a shared shoulder near the body
        wings.forEach(o => { const left = o.c.x < C.x; move(o.p, [{ rot: 0 }, { rot: left ? 20 : -20 }], { x: C.x + (left ? -W * .12 : W * .12), y: C.y }, { duration: 420, direction: "alternate" }); });
        moveAll([{ transform: "translateY(0)" }, { transform: "translateY(-20px)" }, { transform: "translateY(0)" }], C);
        add(`<path class="cue" d="M${B.x1} ${B.y0 - 10} q10 -10 20 0 q10 -10 20 0"/><path class="cue" d="M${B.x0 - 30} ${B.y0 + 30} q8 -8 16 0 q8 -8 16 0"/>`);
      },
      swim() {
        const tail = byX[0];
        move(tail.p, [{ rot: -16 }, { rot: 16 }], { x: tail.c.x + 30, y: tail.c.y }, { duration: 500, direction: "alternate" });
        moveAll([{ transform: "translateX(-14px)" }, { transform: "translateX(14px)" }], C, { duration: 3000, direction: "alternate" });
        add(`<circle class="cue" cx="${B.x1 + 16}" cy="${B.y0 + 10}" r="6"/><circle class="cue" cx="${B.x1 + 30}" cy="${B.y0 - 16}" r="9"/><circle class="cue" cx="${B.x1 + 20}" cy="${B.y0 - 44}" r="5"/>`);
      },
      bob() {
        const sail = byY[0];
        move(sail.p, [{ rot: -6 }, { rot: 6 }], { x: sail.c.x, y: sail.c.y + 40 }, { duration: 1300, direction: "alternate" });
        moveAll([{ transform: "rotate(-3deg)" }, { transform: "rotate(3deg) translateY(5px)" }], { x: C.x, y: B.y1 }, { duration: 1300, direction: "alternate" });
        add(`<path class="cue" d="M${B.x0 - 50} ${B.y1 + 6} q30 -14 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0"/>`, front);
      },
      beat() {
        ps.forEach(o => { const d = { x: (o.c.x - C.x) * .1, y: (o.c.y - C.y) * .1 }; move(o.p, [{}, { dx: d.x, dy: d.y }, {}, { dx: d.x * .5, dy: d.y * .5 }, {}, {}], o.c, { duration: 1100, easing: "ease-out" }); });
        [-1, 1].forEach(sg => add(`<path class="cue" d="M${C.x + sg * (W / 2 + 14)} ${C.y - 16} l${sg * 16} -10 M${C.x + sg * (W / 2 + 18)} ${C.y + 4} l${sg * 18} 0 M${C.x + sg * (W / 2 + 14)} ${C.y + 24} l${sg * 16} 10"/>`));
      },
      launch() {
        // no jump: the rocket stays put and flames flicker under its lowest pieces
        const m = svg.getScreenCTM().inverse(), pt = (x, y) => { const q = svg.createSVGPoint(); q.x = x; q.y = y; return q.matrixTransform(m); };
        const bottoms = tg.pieces.map(p => { const r = p.g.getBoundingClientRect(), a = pt(r.left, r.top), z = pt(r.right, r.bottom); return { x: (a.x + z.x) / 2, y: z.y, w: z.x - a.x }; });
        const lowest = Math.max(...bottoms.map(o => o.y));
        const jets = bottoms.filter(o => o.y > lowest - 14).sort((a, b) => a.x - b.x).filter((o, i, arr) => i === 0 || o.x - arr[i - 1].x > 40).slice(0, 3);
        const k = Math.max(.55, Math.min(1.35, W / 260, (494 - lowest) / 64)); // smaller when the shape sits low
        add(jets.map(j => `<g transform="translate(${j.x.toFixed(1)} ${(j.y - 8).toFixed(1)}) scale(${k.toFixed(2)})"><g class="flame-in">
          <path fill="#DA6D40" d="M-17 0 C-17 20 -7 34 0 60 C7 34 17 20 17 0 Z"/>
          <path fill="#BE1E2D" opacity=".55" d="M-17 0 C-17 12 -10 20 -6 30 C-2 18 2 18 6 30 C10 20 17 12 17 0 Z"/>
          <path fill="#FFE3C4" d="M-8 0 C-8 11 -3 19 0 33 C3 19 8 11 8 0 Z"/></g>
          <circle class="smoke" cx="-24" cy="62" r="8"/><circle class="smoke" cx="22" cy="68" r="10"/></g>`).join(""));
        if (!PG.reduced) {
          behind.querySelectorAll(".flame-in").forEach((fl, i) => { fl.style.transformBox = "fill-box"; fl.style.transformOrigin = "50% 0";
            anims.push(fl.animate([{ transform: "scale(1, .8)" }, { transform: "scale(.92, 1.15)" }, { transform: "scale(1.05, .9)" }, { transform: "scale(.95, 1.12)" }], { duration: 420, delay: i * 90, iterations: Infinity, direction: "alternate", easing: "ease-in-out" })); });
          behind.querySelectorAll(".smoke").forEach((c, i) => anims.push(c.animate([{ transform: "translateY(-10px) scale(.6)", opacity: 0 }, { opacity: .7, offset: .3 }, { transform: "translateY(16px) scale(1.2)", opacity: 0 }], { duration: 1600, delay: i * 350, iterations: Infinity })));
          anims.push(alive.animate([{ transform: "translateX(-.7px)" }, { transform: "translateX(.7px)" }], { duration: 70, iterations: Infinity, direction: "alternate" }));
        }
      },
      slither() {
        // a wave runs through the body from tail to head; a forked tongue flicks at the front
        byX.forEach((o, i) => move(o.p, [{ dy: -12, rot: -7 }, { dy: 12, rot: 7 }], o.c, { duration: 700, direction: "alternate", delay: -i * 160 }));
        moveAll([{ transform: "translateX(-8px)" }, { transform: "translateX(8px)" }], C, { duration: 2600, direction: "alternate" });
        const head = byX[byX.length - 1], R = realBox(), tx = R.x1 - 2, ty = head.c.y;
        add(`<g transform="translate(${tx.toFixed(1)} ${ty.toFixed(1)})"><path class="tongue" id="pg-tongue" d="M0 0 h18 l8 -6 M18 0 l8 6"/></g>`, front);
        if (!PG.reduced) { const t = document.getElementById("pg-tongue"); t.style.transformBox = "fill-box"; t.style.transformOrigin = "0 50%";
          anims.push(t.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(0)", offset: .55 }, { transform: "scaleX(1)", offset: .65 }, { transform: "scaleX(1)", offset: .8 }, { transform: "scaleX(0)", offset: .9 }, { transform: "scaleX(0)" }], { duration: 1800, iterations: Infinity })); }
      },
      inch() {
        // bunch up and stretch out, with a hump in the middle, like an inchworm
        ps.forEach(o => { const rel = (o.c.x - C.x) / (W / 2 || 1); move(o.p, [{}, { dx: -(o.c.x - C.x) * .14, dy: -16 * Math.max(0, 1 - Math.abs(rel)) }], o.c, { duration: 900, direction: "alternate" }); });
        moveAll([{ transform: "translateX(-6px)" }, { transform: "translateX(6px)" }], C, { duration: 1800, direction: "alternate" });
        const R = realBox(), gy = R.y1 + 4;
        add(`<path class="soil" d="M${R.x0 - 50} ${gy} L${R.x1 + 50} ${gy}"/>` + Array.from({ length: 9 }, (_, i) => `<circle class="crumb" cx="${(R.x0 - 40 + i * (R.x1 - R.x0 + 80) / 8).toFixed(1)}" cy="${gy + 8 + (i % 3) * 4}" r="${1.5 + (i % 2)}"/>`).join(""), front);
      },
      bloom() {
        // petals open out from the centre, on a stem with two leaves
        const R = realBox(), sy = Math.min(497, R.y1 + 90), ly = (Math.max(R.y1, C.y) + sy) / 2;
        // the stem starts behind the flower's centre, the leaves sit just below the flower
        add(`<path class="stem" d="M${C.x} ${C.y} C${C.x - 8} ${ly} ${C.x + 8} ${ly} ${C.x} ${sy}"/>
          <ellipse class="leaf" cx="${C.x - 20}" cy="${ly}" rx="22" ry="8" transform="rotate(-30 ${C.x - 20} ${ly})"/>
          <ellipse class="leaf" cx="${C.x + 20}" cy="${ly + 12}" rx="22" ry="8" transform="rotate(30 ${C.x + 20} ${ly + 12})"/>`);
        add(`<circle class="pollen" cx="${C.x}" cy="${C.y}" r="${Math.max(8, W * .05).toFixed(1)}"/>`, front);
        ps.forEach((o, i) => {
          const d = { x: (C.x - o.c.x) * .7, y: (C.y - o.c.y) * .7 };
          move(o.p, [{ dx: d.x, dy: d.y, s: .4, offset: 0 }, { dx: d.x, dy: d.y, s: .4, offset: i * .05 }, { s: 1, offset: Math.min(.95, .45 + i * .05) }, { s: 1, offset: 1 }], o.c, { duration: 2200, iterations: 1, fill: "both", easing: "ease-out" });
        });
        timers.push(setTimeout(() => {
          ps.forEach((o, i) => move(o.p, [{}, { dx: (o.c.x - C.x) * .05, dy: (o.c.y - C.y) * .05 }], o.c, { duration: 1800, direction: "alternate", delay: i * 120 }));
          moveAll([{ transform: "rotate(-2deg)" }, { transform: "rotate(2deg)" }], { x: C.x, y: sy }, { duration: 2400, direction: "alternate" });
        }, PG.reduced ? 0 : 2200));
      },
      sunrise() {
        add(`<circle class="sun" id="pg-sun" cx="${B.x1 - 10}" cy="${B.y0 + 30}" r="34"/>`);
        if (!PG.reduced) anims.push(document.getElementById("pg-sun").animate([{ transform: "translateY(80px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 2200, easing: "cubic-bezier(.22,.8,.24,1)", fill: "both" }));
      },
      home() {
        // a little scene: sun in the corner, a passing cloud, grass under the house
        const R = realBox(), gy = R.y1 + 2;
        const tufts = Array.from({ length: 13 }, (_, i) => { const x = R.x0 - 40 + i * (R.x1 - R.x0 + 80) / 12, h = 8 + (i * 7 % 5) * 2; return `<path class="tuft" d="M${x - 5} ${gy} q3 ${-h * .6} 2 ${-h} M${x} ${gy} q1 ${-h * .8} 0 ${-h - 4} M${x + 5} ${gy} q-2 ${-h * .6} -1 ${-h}"/>`; }).join("");
        add(`<g id="pg-sunc"><circle class="sun" cx="462" cy="62" r="28"/>${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path class="ray" d="M${462 + 38 * Math.cos(a)} ${62 + 38 * Math.sin(a)} L${462 + 50 * Math.cos(a)} ${62 + 50 * Math.sin(a)}"/>`; }).join("")}</g>
          <path class="cloud" id="pg-cloud" d="M36 104 a20 20 0 0 1 22 -24 a26 26 0 0 1 48 -6 a18 18 0 0 1 26 18 a14 14 0 0 1 -2 28 h-84 a16 16 0 0 1 -10 -16 z"/>`);
        add(`<path class="ground" d="M${R.x0 - 60} ${gy} L${R.x1 + 60} ${gy}"/><g id="pg-grass">${tufts}</g>`, front);
        if (!PG.reduced) {
          anims.push(document.getElementById("pg-cloud").animate([{ transform: "translateX(0)" }, { transform: "translateX(46px)" }], { duration: 9000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }));
          const sun = document.getElementById("pg-sunc"); sun.style.transformBox = "fill-box"; sun.style.transformOrigin = "center";
          anims.push(sun.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(45deg)" }], { duration: 6000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }));
          anims.push(document.getElementById("pg-sunc").animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, fill: "backwards" }));
          document.querySelectorAll("#pg-grass .tuft").forEach((t, i) => { t.style.transformBox = "fill-box"; t.style.transformOrigin = "50% 100%"; anims.push(t.animate([{ transform: "skewX(-6deg)" }, { transform: "skewX(6deg)" }], { duration: 1800, delay: i * 120, iterations: Infinity, direction: "alternate", easing: "ease-in-out" })); });
        }
      },
      glow() {
        add(`<circle class="glow" id="pg-glow" cx="${C.x}" cy="${C.y}" r="${W * .75}"/>`);
        if (!PG.reduced) anims.push(document.getElementById("pg-glow").animate([{ opacity: 1 }, { opacity: .5 }], { duration: 1800, iterations: Infinity, direction: "alternate" }));
      },
      grow() {
        [...byY].reverse().forEach((o, i) => move(o.p, [{ s: .2, offset: 0 }, { s: .2, offset: i * .08 }, { s: 1, offset: Math.min(1, i * .08 + .3) }, { s: 1, offset: 1 }], o.c, { duration: 2400, iterations: 1, fill: "both", easing: "ease-out" }));
        timers.push(setTimeout(() => moveAll([{ transform: "rotate(-2deg)" }, { transform: "rotate(2deg)" }], { x: C.x, y: B.y1 }, { duration: 1800, direction: "alternate" }), 2400));
        add(`<path class="cue" d="M${B.x0 - 30} ${B.y1 + 4} L${B.x1 + 30} ${B.y1 + 4}"/>`);
      },
      chat() {
        ps.forEach((o, i) => move(o.p, [{ rot: 0 }, { rot: i % 2 ? 9 : -9 }, { rot: 0 }, { rot: 0 }], { x: o.c.x, y: o.c.y + 30 }, { duration: 1600, delay: i * 230 }));
        add(`<path class="cue" d="M${B.x1 - 10} ${B.y0 - 6} h56 a10 10 0 0 1 10 10 v20 a10 10 0 0 1 -10 10 h-40 l-12 12 v-12 h-4 a10 10 0 0 1 -10 -10 v-20 a10 10 0 0 1 10 -10 z"/><circle class="cue-ink" cx="${B.x1 + 12}" cy="${B.y0 + 19}" r="3"/><circle class="cue-ink" cx="${B.x1 + 24}" cy="${B.y0 + 19}" r="3"/><circle class="cue-ink" cx="${B.x1 + 36}" cy="${B.y0 + 19}" r="3"/>`);
      },
      dance() {
        ps.forEach((o, i) => move(o.p, [{ rot: i % 2 ? -10 : 10 }, { rot: i % 2 ? 10 : -10 }], o.c, { duration: 450, direction: "alternate", delay: i * 60 }));
        moveAll([{ transform: "translateY(0)" }, { transform: "translateY(-10px)" }], C, { duration: 450, direction: "alternate" });
        add(`<text class="cue-text" x="${B.x1 + 4}" y="${B.y0 + 10}">♪</text><text class="cue-text" x="${B.x0 - 24}" y="${B.y0 + 40}">♫</text>`);
      },
      drive() {
        const low2 = ps.filter(o => o.c.y > C.y + 10);
        (low2.length ? low2 : byY.slice(-2)).forEach(o => move(o.p, [{ rot: 0 }, { rot: 360 }], o.c, { duration: 900, easing: "linear" }));
        moveAll([{ transform: "translateX(-10px)" }, { transform: "translateX(10px)" }], C, { duration: 2200, direction: "alternate" });
        add(`<path class="cue" d="M${B.x0 - 60} ${C.y - 20} h36 M${B.x0 - 76} ${C.y + 2} h50 M${B.x0 - 56} ${C.y + 24} h30"/><path class="cue" d="M${B.x0 - 30} ${B.y1 + 6} L${B.x1 + 30} ${B.y1 + 6}"/>`);
      },
      sleep() {
        ps.forEach(o => move(o.p, [{ s: 1 }, { s: 1.04 }], o.c, { duration: 2200, direction: "alternate" }));
        add(`<text class="cue-text" id="pg-z1" x="${B.x1 - 4}" y="${B.y0 + 6}">z</text><text class="cue-text" id="pg-z2" x="${B.x1 + 14}" y="${B.y0 - 18}" style="font-size:28px">z</text><text class="cue-text" id="pg-z3" x="${B.x1 + 36}" y="${B.y0 - 46}" style="font-size:36px">Z</text>`);
        if (!PG.reduced) ["pg-z1", "pg-z2", "pg-z3"].forEach((id, i) => anims.push(document.getElementById(id).animate([{ opacity: .2, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 1400, delay: i * 300, iterations: Infinity, direction: "alternate" })));
      },
      rain() {
        const drops = Array.from({ length: 9 }, (_, i) => `<path class="cue drop" d="M${B.x0 + 10 + i * (W - 20) / 8} ${B.y1 + 12 + (i % 3) * 10} l-4 14"/>`).join("");
        add(drops, front);
        if (!PG.reduced) front.querySelectorAll(".drop").forEach((d, i) => anims.push(d.animate([{ transform: "translateY(-6px)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "translateY(28px)", opacity: 0 }], { duration: 900, delay: i * 110, iterations: Infinity })));
        ps.forEach((o, i) => move(o.p, [{ dy: 0 }, { dy: 3 }], o.c, { duration: 700, direction: "alternate", delay: i * 90 }));
      },
      spin() {
        ps.forEach((o, i) => move(o.p, [{ rot: 0 }, { rot: 360 }], o.c, { duration: 2400, iterations: 1, delay: i * 140, easing: "cubic-bezier(.22,.8,.24,1)", fill: "both" }));
        timers.push(setTimeout(() => moveAll([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], C, { duration: 24000, easing: "linear" }), 3200));
        add(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, r1 = W * .62, r2 = r1 + 16; return `<path class="cue" d="M${C.x + r1 * Math.cos(a)} ${C.y + r1 * Math.sin(a)} L${C.x + r2 * Math.cos(a)} ${C.y + r2 * Math.sin(a)}"/>`; }).join(""));
      },
      breathe() {
        ps.forEach((o, i) => move(o.p, [{ s: 1 }, { s: 1.06 }], o.c, { duration: 1600, direction: "alternate", delay: i * 200 }));

      }
    })[kind]();
    // the only visible words: theirs, signed
    // the label goes above the shape when the effect needs the space below (flames, grass, waves…)
    const RB = realBox(), below = ["bob", "rain", "grow", "drive", "launch", "home", "inch", "bloom"].includes(kind);
    const ly = below ? (RB.y0 > 76 ? RB.y0 - 22 : Math.min(492, RB.y1 + 96)) : Math.min(478, RB.y1 + 40);
    // only an unknown word is shown, as the shape gently breathes
    if (kind === "breathe") { const t = PG.el("text", { "class": "label-word", x: C.x, y: ly, "text-anchor": "middle" }, front); t.textContent = "“" + v + "”"; }

    const thing = /^(a|an|the|my|our|your|some)\b/i.test(v) || /s$/.test(low) && !/ss$/.test(low) ? v : (/^[aeiou]/i.test(v) ? "an " : "a ") + v;
    cap.innerHTML = "";
    const st = document.createElement("strong");
    if (kind === "breathe") { st.textContent = "“" + v.charAt(0).toUpperCase() + v.slice(1) + ".” "; cap.append(st); }
    else { st.textContent = "It’s " + thing.charAt(0).toLowerCase() + thing.slice(1) + ". "; cap.append(st); }
    sub.hidden = false;
    PG.announce(cap.textContent + " " + sub.textContent);
  }
  form.addEventListener("submit", e => { e.preventDefault(); name(); input.blur(); });
  // a wordless invitation: the top piece starts slightly pulled out, and nudges once or twice
  let inviteAnim = null;
  function quietInvite() { if (inviteAnim) { inviteAnim.cancel(); inviteAnim = null; } }
  if (!/^#try=/.test(location.hash)) {
    tg.set({ big: { j: 0, F: 1, t: [-0.25, 0.5] } }, "invite");
    if (!PG.reduced) setTimeout(() => {
      if (touched) return;
      inviteAnim = tg.byId.big.w.animate([{ transform: "none" }, { transform: "translateY(-8px)" }, { transform: "none" }, { transform: "translateY(-5px)" }, { transform: "none" }], { duration: 1400, delay: 0, easing: "ease-in-out" });
    }, 2500);
  }
  // A ready-made example to share or test: …#try=bird (or boat, bridge, mountains, tent)
  const tryId = (location.hash.match(/^#try=(\w+)/) || [])[1], ex = SHAPES.find(x => x.id === tryId && x.id !== "delta");
  if (ex) {
    const cells = L.parse(ex.rows);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    cells.forEach(c => c.forEach(v => { const q = L.toXY(v, UNIT); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }));
    const f = L.fromXY(260 - O.x - (x0 + x1) / 2, 250 - O.y - (y0 + y1) / 2, UNIT);
    tg.setSolution(L.solve(cells, 1)[0], L.nearestPoint(f[0], f[1]), "example");
    touched = true; form.hidden = false;
    setTimeout(() => { input.value = GUESS_WORD[ex.id] || ex.id; name(); }, PG.reduced ? 0 : 700);
  }
  flipBtn.addEventListener("click", () => tg.flip(tg.active() || tg.byId.big));
  resetBtn.addEventListener("click", () => { stop(); input.value = ""; tg.home(); resetBtn.hidden = true; });
}
})();

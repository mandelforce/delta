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
})(this);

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

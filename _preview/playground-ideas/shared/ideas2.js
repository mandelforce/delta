/* Round 2: versions of the approach that best lets visitors feel they made the meaning. */
window.IDEAS = (window.IDEAS || []).concat([
  {
    slug: "13-what-do-you-see", name: "What do you see?", family: "Round 2 · You made meaning",
    tagline: "One ambiguous shape. Your answer turns it into that thing. Turn it over and it becomes something else.",
    status: "Full", effort: "S", theme: "Meaning-making, perspective",
    first5: "They see seven triangles in a V shape and the question “What do you see?”. They tap “A bird” and small details appear: the shape now is a bird. Then “Turn it over” gives the same pieces upside down: “And now?”",
    meaning: "The shape never changes. Only the reading does. The page lets the visitor feel that the bird came from them, and that the same pieces mean something else from another side. That is meaning-making and perspective-taking in two taps, with nothing to build.",
    mobile: "Large tap targets (chips). It works one-handed in two taps.",
    motion: "The details appear without drawing in, and turning over is instant.",
    effortWhy: "Small: one fixed arrangement, a few decorations per reading and a free-text option.",
    risks: "The suggested readings steer people. The “Something else” option matters, so that people can bring their own meaning. The decorations need a good illustrator’s hand.",
    keys: "Tab to the answers and press Enter; the pieces can still be moved."
  },
  {
    slug: "14-it-comes-alive", name: "It comes alive", family: "Round 2 · You made meaning",
    tagline: "Build anything and name it. The shape starts behaving like what you named.",
    status: "Full", effort: "M", theme: "Meaning-making, agency",
    first5: "They pull the Δ apart and the field “What is it?” appears. They type “bird”, and their arrangement starts to fly. “Boat” rocks on a wave, “heart” beats and “house” lights up.",
    meaning: "This is the crucial moment as a payoff: you decided what it is, and the world accepted it. The shape does not have to look like a bird; naming it makes it one. That is exactly what meaningful interactive experiences do: they take the player’s meaning seriously.",
    mobile: "As in Make & name, and the typed name is short. A row of suggestions saves typing on a phone.",
    motion: "No movement: instead the matching still detail appears (a wave line, a glow, a sun).",
    effortWhy: "The tangram engine already exists. The work is a small word list (about 40 words, 10 behaviours) plus a friendly fallback for everything else.",
    risks: "Unknown words get only the fallback (a label), which can feel like a miss, so the fallback has to be lovely too. Rude words need a quiet filter.",
    keys: "Tab to a piece, arrow keys move it, R turns it, F flips it; then type a name."
  },
  {
    slug: "15-frame-it", name: "Frame it", family: "Round 2 · You made meaning",
    tagline: "Make an arrangement, press “Frame it”, and it becomes an artwork with a museum label.",
    status: "Full", effort: "M", theme: "Meaning-making, reflection",
    first5: "They nudge a few pieces and press “Frame it”. A frame appears, with a label: “Untitled No. 7, visitor, 2026. Seven triangles on screen.” and a short curator’s note about their own arrangement.",
    meaning: "Framing makes people look for meaning, and the note shows how much meaning an arrangement can hold. It is a playful mirror of reflection: someone reads your choices back to you. The visitor sees that the meaning started with their moves.",
    mobile: "The label sits under the frame. Typing a title is optional.",
    motion: "The frame appears without a fade.",
    effortWhy: "The note is put together from simple measures (spread, balance, the loner piece, where the red piece is). No AI is needed.",
    risks: "Art-speak can feel ironic. The tone should be warm, not mocking. Notes repeat after many tries.",
    keys: "Tab to a piece, arrow keys move it, R turns it; then Tab to “Frame it”."
  },
  {
    slug: "16-triangle-poem", name: "Triangle poem", family: "Round 2 · You made meaning",
    tagline: "Three triangles, each turning through six words. Together they make a sentence nobody planned.",
    status: "Full", effort: "S", theme: "Choice and consequence, meaning-making",
    first5: "They see three triangles reading “We · play · with the rules.” A tap turns one triangle and its word changes: “We · question · the rules.” The sentence on top updates.",
    meaning: "216 possible sentences, and the visitor picks the one that means something to them. It is narrative design in miniature: the author made the pieces, the player makes the meaning. When they stop, the page says “You wrote that.”",
    mobile: "Three large triangles side by side; tapping is easy.",
    motion: "Triangles turn instantly instead of rotating.",
    effortWhy: "Small: three word lists and a turn per tap. The work is in writing words that combine well.",
    risks: "Some combinations are odd or unintentionally funny, which is part of the charm but needs a check. It is the most word-heavy idea, though it is short.",
    keys: "Tab to a triangle and press Enter to turn it."
  },
  {
    slug: "17-constellation", name: "Constellation", family: "Round 2 · You made meaning",
    tagline: "Connect scattered points into triangles and name your constellation.",
    status: "Full", effort: "M", theme: "Meaning-making, systems",
    first5: "They see a few scattered points, like stars. They tap one, then another, and a line appears. When three lines close, the triangle fills red. After a few, the prompt asks “What is it?”, and their name appears in the sky.",
    meaning: "People have always made meaning by connecting dots: constellations are random stars with a story. The visitor does the oldest kind of meaning-making there is, and the page says so.",
    mobile: "Points have large invisible tap areas. Drawing works by tapping, not by precise dragging.",
    motion: "Lines appear without drawing in.",
    effortWhy: "Lines, triangle detection and naming. Choosing the points so that good shapes are possible takes some care.",
    risks: "Selecting two points one after the other is less obvious than dragging; the first tap needs clear feedback.",
    keys: "Tab between points, press Enter on two points to connect them."
  },
  {
    slug: "18-it-comes-alive-v2", name: "It comes alive, v2", family: "Round 3 · Your pick, developed",
    tagline: "The pieces themselves come alive: wings flap, sails sway, wheels turn. Every name gets an answer.",
    status: "Full", effort: "M", theme: "Meaning-making, agency, play",
    first5: "They pull the Δ apart. The page offers a gentle guess (“Looks a bit like a boat to me. But you decide.”) and a few word chips. They type or tap a name, and the pieces start behaving like it: the outer pieces flap like wings, the top piece sways like a sail, the bottom pieces turn like wheels.",
    meaning: "The payoff is the visitor’s own meaning, made visible. The page can guess, but the visitor decides, and correcting the guess is itself the moment of authorship. Even an unknown word gets a response: the shape breathes and gets a label, “made by you, just now”. A second line ties it to DELTA: “That’s meaning-making, and it’s what we design for.”",
    mobile: "Six suggestion chips make typing optional. The animation stays inside the corner and never moves the page.",
    motion: "Nothing moves. Each response becomes a still detail instead: a wave line, a sun, a glow, sound lines, music notes, speed lines, z z Z, rain drops or rays.",
    effortWhy: "Built on the existing tangram engine. Each piece moves in its own coordinates, so wings flap correctly even when a piece is turned or flipped. 16 behaviours and about 150 words; adding words is one line each.",
    risks: "Animated shapes beside the headline: keep it, but only after the visitor acts, and stop it as soon as they touch a piece. Which piece counts as a “wing” or a “sail” is a simple guess from position, so odd builds give odd but charming results. The word list is English only so far (Dutch and German could be added). Rude words are quietly turned away.",
    keys: "Tab to a piece, arrow keys move it, R turns it, F flips it; then type a name or Tab to a suggestion."
  },
  {
    slug: "19-it-comes-alive-quiet", name: "It comes alive, quiet", family: "Round 3 · Your pick, developed",
    tagline: "Almost no text: just play, one box that asks “What is it?”, and the effect.",
    status: "Full", effort: "M", theme: "Meaning-making, agency, play",
    first5: "They see the Δ with its top piece slightly lifted, leaving a gap that invites a pull; it nudges once. They pull pieces around. A single box appears: “What is it?”. They type “bird”, press Enter, and the wings flap, with their word signed underneath: “bird” — you.",
    meaning: "Nothing explains anything: the visitor plays, says what it is, and the world accepts it. The meaning-making is felt rather than told, and the headline next to it (“Interactive experiences that create meaning.”) does the explaining.",
    mobile: "One large text box with a → button. The phone keyboard opens only when they tap the box.",
    motion: "No nudge at the start (the gap alone invites), and still details instead of movement after naming.",
    effortWhy: "Same engine and behaviours as v2, with less interface.",
    risks: "Typing is the only way to name, so visitors who don’t want to type just play, which is fine. Unknown words still get a gentle response (the shape breathes). Screen readers get full sentences that sighted visitors don’t see.",
    keys: "Tab to a piece, arrow keys move it (Shift for small steps), R turns it, F flips it; then Tab to the box, type, press Enter."
  }
]);

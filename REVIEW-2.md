# Second review: is the site memorable, playful and inspiring?

*16 December 2026, the live version at delta-learning.eu after PRs #2–#5. Reviewed from the point of view of a landing-page and web designer. Checked in Chromium at 1440×900 and 390×844.*

---

## Verdict

The site is now **clear and credible**. Within five seconds a visitor knows what DELTA does, sees real partner names and can book a call. The typography is confident and the Δ system is consistent.

But it is **not yet memorable, and it isn't playful or inspiring.** It *says* "play", "meaning" and "change" many times but rarely *shows* them. Every project is an abstract placeholder illustration. The only interactive element, the hero playground, has no point. And every section follows the same formula: small label, big two-line headline with a red second half, paragraph. The result is a well-made, tidy consultancy template. A visitor will leave thinking "professional", not "I want to work with this person" or "that was a delight".

**Do visitors get interested in your work?** Somewhat. The offers and project list are clear, but the projects look like text documents with decorative pictures. Nobody gets to *see* an experience you designed or a workshop you ran, or feel what it's like to work with you.

**Do they find it playful and inspiring?** Not yet. The playfulness is in the words, not in the experience of the page.

---

## Findings

### 1. The promise is told, not shown
- "Play with possibilities", "Playing is always learning", "experiences that create meaning": three strong claims, and none of them is demonstrated on the page.
- For someone who designs interactive experiences, the website *is* the first portfolio piece. A static page undersells you.

### 2. The hero's biggest element carries no message
- The prism takes up about 40% of the first screen and is the most eye-catching thing on it, but it says nothing about DELTA (being addressed in the separate playground session).
- "Interactive experiences that create meaning" is clear but abstract. Nothing on the first screen shows what a meaningful experience looks like.

### 3. No real images of the work
- All six project visuals are abstract SVGs (blocks, bars, mountains, a node graph). They're nicely drawn but interchangeable; you could swap them between projects and nobody would notice.
- You have great real material: the *Life Down the Well* photos, the workshop photo with students, the playtest photos (HKU slides, slides 6 and 21–22). People connect with photos of people doing things.
- The only photo of you is a cropped selfie, 9 screens down. The workshop photo of you pointing and laughing with students says more about how you work than any paragraph.

### 4. One heading formula, used seven times
- "Three ways *we can help.*" · "Different challenges. *Shared curiosity.*" · "Workshops and talks *for your team or event.*" · "Three perspectives. *Where they meet, change happens.*" · "Psychology meets design. *Meaning is the goal.*" · "Let's make a *difference.*"
- By the third one it reads as a template. Some are generic ("Different challenges. Shared curiosity." could be any agency).

### 5. Project cards are heavy and say nothing about results
- Each card has 3 tags, a title, a subtitle, a 4–6 line description, a contribution box and a link. On a phone, the projects alone take about 5 screens.
- There is no "what changed" line on any project (still waiting on content).

### 6. The page is long and slow in the middle
- 10.4 screens to Contact on desktop, 14.5 on a phone.
- The Approach section is about 2 screens of a giant uppercase quote plus a triangle diagram. It's beautiful, but it slows the page down after the visitor has already seen the work, and the oversized quote competes with the hero.
- Generous section padding (up to 152 px top and bottom) adds a lot of empty scrolling.

### 7. The "Book a free call" button leads to an email address
- The button promises a call but lands on a contact block with only an email address. That's friction exactly where interest is highest.

### 8. Small things
- The link-preview image (LinkedIn, WhatsApp) still shows the old headline and the formula.
- "Teacher event (keynote)" is still a vague host name.
- The hover effects (small glyph rotations) are the only micro-interactions. Nothing reacts in a way that feels like *you*.

---

## Concrete improvements (any approach)

| # | Change | Effort | You supply |
|---|---|---|---|
| 1 | **Real photos:** workshop photo in Workshops & talks, playtest photos in "Playtest & evaluate", real screenshots on project cards where allowed (EduCoach/IDo, Zenctuary, Mission Zhobia). | S–M | Image files; OK from &Ranj / MOME for screenshots |
| 2 | **Warmer portrait:** use the workshop photo (or a new one in action) in About, and a small round portrait with your name near the hero buttons. | S | Photo |
| 3 | **A real booking link** behind "Book a free call" (cal.com or Calendly, 20-minute intro call). Keep email as the backup. | S | Booking link |
| 4 | **Rewrite headlines** so each one says something specific, and drop the red-second-half formula in at least half of them. E.g. Work: "Things we helped make." Approach: "We design the moment someone sees it differently." | S | — |
| 5 | **Slimmer project cards:** image, title, one line on what DELTA did, and one line on what changed. Details (tags, full description) open on click. | M | One "what changed" line per project |
| 6 | **Compress Approach into one band:** the quote at normal headline size next to the three perspectives, without the large diagram. About 1 screen instead of 2. | S | — |
| 7 | **Tighter rhythm:** reduce section padding by about 30%; target ≤ 8 screens on desktop and ≤ 11 on a phone. | S | — |
| 8 | **New link-preview image** matching the current hero. | S | — |
| 9 | **One playful interaction with a point** in the hero (from the playground session). | M | Pick an idea |

---

## Four alternative directions

### A. Refine: same site, real material
Keep the structure and apply improvements 1–9. Real photos, a working booking link, tighter copy and rhythm, and one meaningful hero interaction.
- **Gets you:** a polished, credible site that feels human. Lowest risk.
- **Doesn't get you:** "wow". It will be good rather than memorable.
- **Effort:** M (about 1–2 days once images are in).

### B. The page is the experience: playful by design
The site demonstrates your principles instead of describing them. Each section has one small, meaningful interaction:
- **Hero:** build a form from triangles (your Δ / Monozukuri idea). What you build changes the line underneath ("You made a bridge. Most of our work is building bridges between…").
- **Work:** choice → consequence. The visitor picks a challenge ("my learners are bored", "our topic is complex", "we don't know if it works") and the page reveals the matching offer and project.
- **Approach:** a perspective shift. A toggle shows the same scene "as a designer" and "as a player".
- Everything keeps working without interaction, with keyboard and with reduced motion.
- **Gets you:** a site people talk about and send to colleagues. It is direct proof of your craft.
- **Risks:** it can feel gimmicky if it's overdone. It needs careful accessibility work and takes the most effort.
- **Effort:** L.

### C. Person-first: Christian & partners
For a consultancy built around one expert, the person *is* the product. Lead with you: a hero photo of you facilitating, a short first-person introduction, your voice in quotes ("I'm a meaning maker"), then offers, workshops and a compact visual project grid.
- **Gets you:** trust and warmth fast, and the strongest fit for workshops and talks.
- **Risk:** overlap with the planned drchristianroth.com. It also clashes with your choice of "we". Possible as "Christian Roth & partners", but it changes the brand voice.
- **Effort:** M.

### D. Toolkit: give something away
Add a small, useful, playful thing visitors can use right now. For example, a **"60-second creative exercise"** from the Monozukuri spirit: a timer, a prompt, an empty frame, and "try another one". Or a "meaning check" card set: 5 questions to ask about your own learning experience.
- **Gets you:** visitors *experience* your approach before they contact you. It gives them a reason to come back and share, and it bridges to Monozukuri.
- **Risk:** it needs good prompts (yours), and the exercises must feel premium, not like a quiz.
- **Effort:** M.

### My recommendation
Start with **A** now: it fixes the biggest gaps (real images, booking link, tighter page) with little risk. Add **one** element of **B**, the hero interaction from the playground session. Plan **D** as the next step, because it's the most "you": playful, generous and tied to Monozukuri. Treat **C** as the home of the personal site rather than DELTA.

---

## What I'd need from you
1. Image files: the workshop photo, playtest photos, and any project screenshots you may use.
2. A booking link (cal.com, Calendly or similar), if you want one.
3. One "what changed" line per project, even a small one ("used in N schools", "led to a second version", "the team changed X").
4. For D: 5–10 short creative exercise prompts you're happy to give away.

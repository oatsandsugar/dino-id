# dino-id.com

A fast, McMaster-Carr–inspired visual field guide and branching identification tool for dinosaur (and non-dinosaur prehistoric) toys, built for parents, kids, and enthusiasts.

## Design Philosophy

- **McMaster-Carr catalog language**: image-first, consistent side-view technical line drawings, one highlighted feature per card, tight hairline grids, zero lag, and plain-language labels (no anatomy jargon required).
- **Branching decision tree + overlapping evidence**: 1 question per level (up to 10 levels max), with live **Current best match** and visual lookalikes surfacing after question 2. Backtracking and non-destructive `"Not sure"` keep early misclicks from locking you out.
- **Honest science, not false exact IDs**:
  - Accurately labels non-dinosaurs (pterosaurs, marine reptiles, *Dimetrodon*, *Araripesuchus* / "DogCroc") and early birds (*Confuciusornis* = dinosaur).
  - Flags reconstructed or weakly evidenced toy traits (e.g., *Brachiosaurus* vs. *Giraffatitan* skull uncertainty, *Chuanqilong* tail-club evidence, *Microraptor* vs. *Anchiornis* leg feathers, *Araripesuchus* soft nose, *Quetzalcoatlus* crest).
  - Separates **Fossil Site** from **Museum Display**, and keeps **"Where did you see it?"** media lookups separate from the anatomy quiz.

## Structure

- `index.html` — Single-page zero-build app
- `css/styles.css` — McMaster-Carr–inspired responsive catalog design system
- `js/data/animals.js` — 60 prehistoric animals with trait profiles, lookalikes, taxonomy, museum/site fields, fossil-evidence notes, and primary sources
- `js/data/questions.js` — Branching decision tree supporting both **6-card Broad Shapes** and **13-card All Groups** Level 1 modes
- `js/data/media.js` — Separate "Where did you see it?" movie/book/show edition lookup
- `js/engine.js` — Hybrid branching router + weighted evidence scorer + adaptive tie-breaker selector (Levels 7–10)
- `js/illustrations.js` — Custom technical side-view & close-up SVG generator with single-feature teal highlighting
- `js/app.js` — Interactive UI (Identify Quiz, Catalog & Filters, Relatives Tree, Media Lookup, Built-in Blind Test Runner)
- `test/blind-tests.mjs` — Automated blind test suite verifying all 20+ difficult test cases against pass criteria

## Local Development

Serve locally with any static server (ES modules require HTTP, not `file://`):

```bash
npx serve .
# or
python3 -m http.server 8080
```

Run the automated blind test suite:

```bash
node test/blind-tests.mjs
```

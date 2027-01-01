# Write a page

The course takes a first-year computer science student, who has written small programs and knows high school algebra, to the knowledge an AI or LLM researcher needs. The user's request: cover every topic, use interactive animated illustrations so the ideas are easy to see, and define each new term briefly so no student gets lost.

Read these before you write: `../CLAUDE.md`, `I18N.md`, and the finished sample in `src/courses/math/linear-algebra/`. Match the sample's structure and tone. Then read `src/components/viz/` and `src/lib/math.ts`, and use them instead of writing your own charts, sliders, players, training hooks, number formatters, English plurals, heat-map colors, or random numbers.

## Files you own

For a phase `<p>`: everything in `src/courses/<p>/`, `src/glossary/<p>.ts`, `src/photos/manifest/<p>.ts`, its generated JSON and images, and `docs/sources/<p>.md`. Edit nothing else, and do not commit. If a shared file has a bug or lacks something you need, build a local version in your folder and report it.

Leave pages in your phase that someone already wrote. In `src/courses/<p>/index.ts` you may fix a tagline or icon, but keep ids, order, and titles.

## What a page needs

`Lesson.tsx` holds the prose. `interview.ts` holds the questions. Logic goes in pure `*.ts` files with one `<page>.test.ts`, each stage in its own component, and styles in `Lesson.css` with a prefix no other page uses. Code that two pages of a phase share goes in `src/courses/<p>/shared/`, and code that two phases share goes in `src/components/viz/` or `src/lib/`.

- 2 to 4 `<h2>` sections of short prose. Start from something the student already knows, name the problem, then give the idea that solves it. Say why an AI researcher needs it.
- 2 or 3 `Stage`s. In each one the student acts and sees the result change. A picture with a Next button is the weakest kind, so use at most one per page. The hint is a small task with a question, never "play with the slider".
- Real computation. A demo that trains a model, samples a token, or merges a pair runs the real algorithm at toy size. When a demo simplifies, or its numbers are made up, say so on the page.
- A `Readout` that says in words what the current state means.
- 1 or 2 `Callout`s, and at least one photo in `RealPhotos`.
- 2 or 3 interview questions.
- 1 to 3 works in `reading.ts`, wired as `reading` in the phase's `index.ts`. Pick the paper the page's idea comes from, or a free textbook chapter for mathematics. `why` is one sentence that names a figure, table, or section the student can follow after this page, and what to look for there. Open the work and check that it is there. `bun scripts/reading.ts <phase>` opens every link and compares titles.
- Equations only through `Formula`, which makes you say the equation in words and name every symbol. Two per page at most. Use `Tex` for inline math.
- Code only where the topic is about code, through `CodeWalk`. Check every API name against its official documentation.

## Terms

Every technical term gets a definition where it first appears on a page.

- A term this page explains goes in `src/glossary/<p>.ts` with `home` set to this page. Use it at least once in each language as `<Term id="...">`, at its first appearance. A page has 4 to 9 of these. The app lists them at the end of the page, so do not write your own list.
- A term another page explains, such as "gradient" in a later phase, also gets `<Term>` on its first use in your page, so the student does not have to go back.
- A definition is one or two short sentences and uses no term that is itself undefined. Spell out every abbreviation once.
- `Term` works only in `Lesson.tsx`, outside a `Stage`. So the prose before a stage must introduce every term the stage uses.
- Before you add a term, search all of `src/glossary/`. A test fails if two entries share an id or an English name.
- `bun scripts/term-order.ts [phase]` lists glossary terms a page uses as plain English before the page that explains them. Read each hit: add `<Term>`, explain the word in place, or leave it when it is plain English there.
- Check the Japanese of each term against `I18N.md`.

## Drawing

- `Canvas` and `Plot` measure real pixels, so a label has the same size on a phone. Lay out from `w` and `h`. Use fewer items or shorter labels when `narrow` is true.
- Give a series one `Tone` and keep it. Text stays in the text color. Never tell things apart by color alone: add a label, a shape, or a legend. Never draw two y axes.
- Use `motion` for change over time. Put `stroke` and `fill` on a plain `<g>` around a `motion` element.
- No gradients on controls, and no three.js.

## Facts

Check every date, number, name, and claim about a paper against the paper or official documentation, and list it in `docs/sources/<p>.md` as `claim | source URL`. If you could not open a source, write `not checked` and do not state the claim as fact on the page. Where the field disagrees, or a number changes fast, say so and give the year. Look up current documentation for hardware, CUDA, and library behavior instead of writing from memory.

## Photos

Follow "Add photos" in `../CLAUDE.md`. `photos.ts search` often fails with "too busy". Then use `category`. Run at most two photo commands at once, since other authors share the same service. Photos show real things: people who found an idea, machines, instruments, chips, places, and documents. If only a loosely related photo exists, say plainly in the caption what it shows and how it connects.

## Check

A dev server already runs at `http://localhost:5190`. Do not start or stop it.

```sh
bun scripts/check.ts <p>                                    # only problems in your phase
bun scripts/visit.ts http://localhost:5190 <p>/<page>       # screenshots and clicks, both languages, both widths
THEME=light bun scripts/visit.ts http://localhost:5190 <p>
```

After each page: run both, open the stage screenshots in `shots/<p>-<page>/` for English at 1280px and Japanese at 420px, before and after the clicks, and look at them. The script finds clipped and overlapping labels. Only you can see whether the drawing explains the idea. Finish one page before you start the next.

A visit can fail because another author's half-written file broke the server for a moment. `PORT=<a free port from 5192 to 5199> sh scripts/visit-build.sh <p>` visits a fixed copy that nobody else's edits can disturb. Use it for your final check, and whenever a failure looks odd.

Report when done: the pages, what each stage lets the student do, facts you could not check, photos you are unsure about, and shared-file problems.

# Interactive courses

Each folder is one course on any subject: science, history, culture, languages, or anything else. A course is a TypeScript React app built with Vite, Bun, and `motion`. `computer/` is the reference implementation, so copy its shell to start a new course. It holds three courses (CPU, memory, disk) in one app, in order, so each one builds on the ones before it. Do not copy its subject matter or its computer science assumptions. Older folders keep their lessons in `src/lessons/` instead of `src/courses/<course>/`.

Write for an introductory student of the subject unless the user names another audience.

## Course requirements

- A lesson deck with a sidebar, a progress bar, previous and next buttons, and one URL hash per lesson.
- Lessons ordered so that each one builds on the ones before it, such as by time, by scale, or from simple to complex.
- Each lesson has 2 to 4 short prose sections, 2 or 3 interactive `Stage`s, one or two `Callout`s, and two or more open questions at the end. The student answers each in their own words, then opens a hidden model answer to compare. In `computer/` they are job interview questions, each tagged with the `Track`s that get asked it. A course on another subject replaces `Track` and its labels in `InterviewCard.tsx`.
- Real images of what the lesson is about: objects, specimens, places, artworks, maps, documents, or people.
- English and Japanese for every string a student sees, switched from the sidebar. `computer/` also has French. A course copied from it must write French too, because `Bi` requires every language in `LANGS` in `src/i18n.tsx`. Remove `fr` there to drop it.
- No horizontal page scroll at 1280px or 420px.
- Prose follows the `unslop` rules.

## Start a new course

1. Copy the shell:

	```sh
	mkdir <course> && cd <course>
	cp ../computer/{package.json,tsconfig.json,vite.config.ts,index.html,I18N.md} .
	mkdir -p src/components src/courses/<course> src/photos/manifest src/photos/generated scripts public/photos
	cp ../computer/src/{main.tsx,App.tsx,i18n.tsx,theme.ts,styles.css,glossary.ts} src/
	cp ../computer/src/components/*.tsx src/components/
	cp ../computer/src/courses/{types.ts,index.ts,courses.test.ts} src/courses/
	cp ../computer/src/photos/{index.ts,types.ts,photos.test.ts} src/photos/
	cp ../computer/scripts/{photos.ts,i18n-lint.ts,shots.ts} scripts/
	```

2. Rename the course in `package.json`, `index.html`, and the brand and page title in `App.tsx`.
3. Create one photo manifest per worker group in `src/photos/manifest/<group>.ts` and an empty `src/photos/generated/<group>.json`. Replace the `computer/` group names in `src/photos/index.ts` and in the `photos` script in `package.json`.
4. List the course in `src/courses/index.ts`. With one course, the sidebar shows no course headings. Write `src/courses/<course>/index.ts` with every lesson's title, tagline, icon, and questions in both languages. Point each `Body` at a placeholder file.
5. Replace the glossary in `I18N.md` and empty `src/glossary.ts`.
6. Run `bun install` and the checks below, then commit before lesson work starts.

When a third course copies this shell, move the shared files into one package.

## Design a lesson

- Pick an interaction that lets the student do something with the idea. Some examples follow.
	- Science: a simulator with sliders, such as a reaction rate that changes with temperature.
	- History: a timeline the student scrubs, a map whose borders change by year, or a chain of causes and effects to step through.
	- Culture: a side-by-side comparison of practices, or an artifact to explore by clicking its parts.
	- Languages: a sentence builder, a conjugation table, or a sound and script matcher.
	- Computing: a step-by-step machine, such as the toy CPU in `computer/src/courses/cpu/`.
- Name the data shape before writing JSX. Put each demo's logic in a pure function or typed table in `src/courses/<course>/<topic>/*.ts`, such as `simulate(input) → Frame[]` or `readonly Event[]` sorted by date. Views only render state.
- Drive sequences from typed tables (`readonly Step[]`, `Record<Kind, Info>`) and one index or value.
- Test the logic with vitest next to it. Assert what a student sees, such as final results and invariants.
- Draw a physical object, such as a transistor cut open, a chip's layers, or a disk platter, in three.js with `Scene3D` from `src/components/`. Put its builder in a pure `<topic>/xScene.ts` with a headless vitest, and check it with `bun scripts/scene3d-check.ts`. Draw diagrams, circuits, tables, timelines, and charts in SVG with `motion`. Wrap each lesson in `<MotionConfig reducedMotion="user">`.
- Prefix lesson CSS classes and keep them in `src/courses/<course>/<Lesson>.css`.
- Give buttons, bars, chips, toggles, and panels flat colors such as `var(--accent)`, not gradients. A gradient may stand for data, such as a red-to-green meter or hatching that marks a state.
- Use `Stage`, `Callout`, `useTicker`, `Scene3D`, and `RealPhotos` from `src/components/`. `BitSwitch` is specific to computing.
- Explain each term where it first appears. If the prose uses a term before any lesson explains it, wrap that first use in `<Term def={GLOSSARY.<key>}>` in both languages and add the definition to `src/glossary.ts`. Keep `Term` out of `Stage`s, because their `overflow: hidden` clips the pop-up.

## Get the facts right

- Check every date, number, name, and quotation against a source you can name. Report the sources to the lead, who checks a sample before committing.
- For history and culture, say where accounts or interpretations differ instead of picking one silently. Describe peoples and practices in the terms their own scholars use, and avoid stereotypes.
- For science, use standard textbook values and units, and say when a demo simplifies the real behavior.

## Write in two languages

Follow `I18N.md`. Store each string as `{ en, ja }` next to the code that shows it. `Stage`, `RealPhotos`, the lesson questions, and the registry accept only these pairs, so an English-only string fails the type check. Keep logic modules free of language. `bun run test` fails while `bun run lint:i18n` finds untranslated text.

In a course that teaches a language, the examples in that language are content, so do not translate them. Keep them in a dedicated table field, such as `sample`, and add that field name to the exempt list in `scripts/i18n-lint.ts`. Translate the explanations around them as usual.

## Add photos

Use only freely licensed Wikimedia Commons files. Commons also holds public-domain artworks, historical maps, manuscripts, and portraits.

1. Find files with `bun scripts/photos.ts search "<query>"` or `bun scripts/photos.ts category "<name>"`.
2. Add `id`, `file`, `alt`, and `caption` to the group manifest. Write `alt` and `caption` in both languages.
3. Run `bun scripts/photos.ts fetch <group>`.
4. Open every downloaded image. Reject it if the caption claims more than the image shows, or if it has a watermark or is under 600px wide. Reject diagrams when a real image of the subject exists. Historical maps and scientific illustrations are fine when the caption says what they are.
5. Place it with `<RealPhotos ids={["<id>"]} />` after its stage.

Edit captions in the manifest without fetching again. When search returns HTTP 429, browse categories instead.

## Split the work

1. Write the scaffold yourself and commit it.
2. Give each of 2 or 3 workers a group of adjacent lessons. A worker edits only its own lesson files, CSS, and photo manifest, and does not commit.
3. Make shared-file changes yourself and tell every worker.
4. A worker is done when its files pass the i18n lint, the checks below pass, and its screenshots look right in both languages at 1280px and 420px.
5. View its screenshots, check its facts, and commit its files as one commit.
6. After the last group, walk every lesson in both languages and check for console errors, broken images, and overflow.

## Check your work

```sh
bun run typecheck
bun run test        # vitest, then the i18n lint
bun run build
```

For screenshots, start `bunx vite --port <port>` and launch Playwright with `executablePath` set to an installed build under `~/Library/Caches/ms-playwright/chromium_headless_shell-<build>/`. The npm version may expect a build that is not installed. Set `localStorage.lang = "ja"` before loading a page to test Japanese.

## Pitfalls

- Use `bun run test`. `bun test` runs Bun's runner, not vitest.
- `rm -rf` is blocked. Use `git rm`.
- zsh does not split `$var` into words. Use `xargs`.
- Animate only `opacity` on ancestors of a `position: fixed` lightbox. A transform moves its frame of reference.
- Put colors on a plain element wrapping a `motion` SVG element. Colors in `motion` styles can stop updating.
- Japanese SVG labels can overflow boxes that fit English. Check both.

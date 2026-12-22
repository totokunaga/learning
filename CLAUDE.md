# CS teaching apps

Each folder is one course for CS 101 students, built as a TypeScript React app with Vite, Bun, and `motion`. `cpu/` is the reference course. Copy its shell to start a new one.

## Course requirements

- A lesson deck with a sidebar, a progress bar, previous and next buttons, and one URL hash per lesson.
- Lessons ordered from the simplest or physical layer up to the full system.
- Each lesson has 2 to 4 short prose sections, 2 or 3 interactive `Stage`s, one or two `Callout`s, and one quiz question.
- Real-life photos next to animations of physical things.
- English and Japanese for every string a student sees, switched from the sidebar.
- No horizontal page scroll at 1280px or 420px.
- Prose follows the `unslop` rules.

## Start a new course

1. Copy the shell:

	```sh
	mkdir <course> && cd <course>
	cp ../cpu/{package.json,tsconfig.json,vite.config.ts,index.html,.gitignore,I18N.md} .
	mkdir -p src/components src/lessons src/photos/manifest src/photos/generated scripts public/photos
	cp ../cpu/src/{main.tsx,App.tsx,i18n.tsx,styles.css} src/
	cp ../cpu/src/components/*.tsx src/components/
	cp ../cpu/src/lessons/types.ts src/lessons/
	cp ../cpu/src/photos/{index.ts,types.ts,photos.test.ts} src/photos/
	cp ../cpu/scripts/{photos.ts,i18n-lint.ts} scripts/
	```

2. Rename the course in `package.json`, `index.html`, and the brand and page title in `App.tsx`.
3. Create one photo manifest per worker group in `src/photos/manifest/<group>.ts` and an empty `src/photos/generated/<group>.json`. Replace the `cpu/` group names in `src/photos/index.ts` and in the `photos` script in `package.json`.
4. Write `src/lessons/index.ts` with every lesson's title, tagline, icon, and quiz in both languages. Point each `Body` at a placeholder file.
5. Replace the glossary in `I18N.md`.
6. Run `bun install` and the checks below, then commit before lesson work starts.

When a third course copies this shell, move the shared files into one package.

## Design a lesson

- Name the data shape before writing JSX. Put each demo's logic in a pure function in `src/lessons/<topic>/*.ts`, such as `step(state) → { next, event }`. Views only render state.
- Drive sequences from typed tables (`readonly Step[]`, `Record<Kind, Info>`) and one index or value.
- Test the logic with vitest next to it. Assert what a student sees, such as final results and invariants.
- Animate with SVG and `motion`. Wrap each lesson in `<MotionConfig reducedMotion="user">`.
- Prefix lesson CSS classes and keep them in `src/lessons/<Lesson>.css`.
- Use `Stage`, `Callout`, `BitSwitch`, `useTicker`, and `RealPhotos` from `src/components/`.

## Write in two languages

Follow `I18N.md`. Store each string as `{ en, ja }` next to the code that shows it. `Stage`, `RealPhotos`, the quiz, and the registry accept only these pairs, so an English-only string fails the type check. Keep logic modules free of language. `bun run test` fails while `bun run lint:i18n` finds untranslated text.

## Add photos

Use only freely licensed Wikimedia Commons files.

1. Find files with `bun scripts/photos.ts search "<query>"` or `bun scripts/photos.ts category "<name>"`.
2. Add `id`, `file`, `alt`, and `caption` to the group manifest. Write `alt` and `caption` in both languages.
3. Run `bun scripts/photos.ts fetch <group>`.
4. Open every downloaded image. Reject it if the caption claims more than the image shows, or if it has a watermark, is a diagram, or is under 600px wide.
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

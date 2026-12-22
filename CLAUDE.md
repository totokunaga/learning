# CS teaching apps

This repo holds interactive lesson apps for CS 101 students. Each course is one folder, such as `cpu/`. A course is a TypeScript React app: a deck of lessons, each with short prose, animated interactive demos, real-life photos, and a quiz. Every course is in English and Japanese.

`cpu/` is the reference course. When you build a new one (RAM, disk storage, algorithms, LLM tokenization, distributed systems), copy its shell and follow the rules below.

## What every course must have

- A lesson deck with a sidebar of lessons, a progress bar, previous and next buttons, and one URL hash per lesson (`#lesson-id`).
- Lessons that build on each other, from the physical or simplest layer up to the full system.
- In each lesson: 2 to 4 short sections of prose, 2 or 3 interactive `Stage`s that animate the idea, one or two `Callout`s (analogy, fact, or key idea), and one quiz question at the end.
- Real-life photos next to every animation of a physical thing. If the topic has no physical objects (algorithms, tokenization), use photos of the real systems or history instead, or skip them for that lesson.
- English and Japanese for every string a student sees, switched from the sidebar.
- A layout that works at 1280px and at 420px wide, with no horizontal page scroll.
- Prose that follows the `unslop` rules: literal verbs, no em dashes, no colon used to join two clauses, no decorative emoji in sentences.

## Start a new course

1. Create the folder and copy the shell from `cpu/`:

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

2. Set `name` in `package.json`, the brand text and page title in `App.tsx`, and the `<title>` in `index.html`.
3. Choose 2 or 3 photo groups, one per worker (see [Split the work](#split-the-work)). Create one manifest per group in `src/photos/manifest/<group>.ts`, each exporting `photos = [] as const satisfies readonly PhotoSpec[]`, and one `src/photos/generated/<group>.json` containing `[]`. In `src/photos/index.ts`, list your groups in the manifest and JSON imports, in `manifests`, in the `PhotoId` union, and in the two arrays that build `fetched` and `PHOTOS`. Set the `photos` script in `package.json` to run `bun scripts/photos.ts fetch <group>` once per group.
4. Write `src/lessons/index.ts`: the full lesson registry with every title, tagline, icon, and quiz in both languages. Point each `Body` at a placeholder component, one file per lesson.
5. Replace the glossary in `I18N.md` with the terms of the new topic.
6. Run `bun install`, then `bun run typecheck`, `bun run test`, and `bun run build`. Commit this scaffold before any lesson work starts.

The registry is the only file that lists every lesson. Write it yourself, and write it first, so that workers never need to edit it.

When a third course copies the same shell, move the shared files into a package that all courses import, and delete the copies.

## Design each lesson

- Name the data shape before you write JSX. Model each demo as a pure state machine, reducer, or simulator in `src/lessons/<topic>/*.ts`. The view only renders state. Examples from `cpu/`: `step(state) → { next, event }` for the toy CPU, `simulate(processes, options) → TimelineEvent[]` for the scheduler, `rippleAdd(a, b) → { steps, sum, overflow }` for the adder.
- Put sequences in typed tables (`readonly Step[]`, `Record<Kind, Info>`) and drive them with one index or one value. Avoid parallel booleans.
- Write vitest tests next to the logic. Test what a student sees: final results, invariants, and edge cases. For example, all 256 four-bit sums match `a + b`, and adding cores never makes the scheduler finish later.
- Animate with SVG and `motion` (`import { motion } from "motion/react"`). Wrap each lesson in `<MotionConfig reducedMotion="user">`. Turn off looping animations when `useReducedMotion()` is true.
- Prefix lesson-specific CSS classes (`si-`, `tr-`) and keep them in `src/lessons/<Lesson>.css`.
- Use `Stage`, `Callout`, `BitSwitch`, and `useTicker` from `src/components/ui.tsx`, and `RealPhotos` from `src/components/RealPhotos.tsx`.

Starting points for the topics planned next. These are suggestions, not decisions:

| Topic | Demo shapes to consider |
|---|---|
| RAM | DRAM cell as a capacitor that leaks and refreshes; row and column addressing as a grid lookup; a latency table from registers to RAM |
| Disk storage | Platter and head seek simulator; SSD pages, blocks, and erase cycles; a file system as a block allocation table |
| Algorithms | Step-by-step sort and search traces as `Step[]` arrays; operation counters that compare growth rates |
| LLM tokenization | Byte-pair encoding as a sequence of merge steps on real text; token IDs and an embedding lookup table |
| Distributed systems | Message-passing simulator with a delivery queue; leader election and replication as state machines; partitions as dropped messages |

## Write text in two languages

Read `I18N.md` in the course folder. In short:

- Every student-facing string is a pair, `Bi = { en, ja }`, stored next to the code that shows it. Use `<T en={…} ja={…} />` in JSX and `t({ en, ja })` from `useT()` for strings.
- `Stage`, `RealPhotos`, the quiz, and the registry accept only `Bi`, so an English-only string fails the type check.
- Keep logic modules free of language. Return typed events or numbers, and word them in the view.
- Keep notation unchanged in Japanese: code, register names, mnemonics, units, and math.
- `bun run lint:i18n` lists every English string without Japanese. `bun run test` runs it, so the suite fails until the lint passes.
- Write Japanese for first-year students in です・ます調. Use the glossary terms exactly. Check SVG labels in both languages, because a Japanese label can overflow a box that fits the English one.

## Add real-life photos

Photos come only from Wikimedia Commons under free licenses. `scripts/photos.ts` downloads them and records author and license.

1. Find candidates:

	```sh
	bun scripts/photos.ts search "silicon ingot"
	bun scripts/photos.ts category "Integrated circuit dies"
	```

2. Add an entry to the group manifest with `id`, `file` (the Commons file title), `alt`, and `caption`. Write `alt` and `caption` as `Bi`.
3. Run `bun scripts/photos.ts fetch <group>`. The command fails on a missing file or a license that is not free.
4. Open every downloaded file in `public/photos/` and look at it. Reject the photo if the caption claims more than the image shows, or if the image has a watermark or logo, is a diagram, or is under 600px wide.
5. Place it with `<RealPhotos ids={["<id>"]} />` after the stage it illustrates.

The manifest owns `alt` and `caption`. The generated JSON owns only what Commons reports. Edit a caption without fetching again. `bun run test` fails if a manifest entry was not fetched or if `public/photos/` holds a file that no manifest lists.

Commons search often returns HTTP 429 or "too busy" when several workers share one IP. The script retries. When search keeps failing, browse categories or look up exact file titles instead.

## Split the work

1. Write the scaffold yourself: shell, registry, shared components, design tokens, glossary. Commit it.
2. Split the lessons into 2 or 3 groups of adjacent lessons. Give each group to one worker. Each worker owns its own lesson files, lesson folders, CSS files, and photo manifest, and nothing else.
3. Tell workers not to commit and not to edit shared files (`App.tsx`, `i18n.tsx`, `ui.tsx`, `RealPhotos.tsx`, `styles.css`, `scripts/`). A worker that needs a shared change reports it. You make the change and tell all workers.
4. Give each worker a measurable bar: the lint grep for its files prints nothing, `bun run typecheck`, `bun run test`, and `bun run build` pass, and screenshots of its lessons in both languages at 1280px and 420px look right.
5. When a worker reports, view at least one of its screenshots yourself, check the facts in its captions, then commit its files as one commit.
6. After the last group, walk every lesson in a browser in both languages and check for console errors, broken images, and horizontal overflow.

## Check your work

Run these in the course folder before every commit:

```sh
bun run typecheck
bun run test        # vitest, then the i18n lint
bun run build
```

For the browser walk, use Playwright with the Chromium that is already installed:

```sh
ls ~/Library/Caches/ms-playwright     # pick a chromium_headless_shell-<build> folder
bunx vite --port 5190                 # use a different port per worker
```

Launch it with `chromium.launch({ executablePath: "<home>/Library/Caches/ms-playwright/chromium_headless_shell-<build>/chrome-headless-shell-mac-arm64/chrome-headless-shell" })`. The Playwright npm version may expect a build that is not installed, so always pass `executablePath`. Set `localStorage.lang = "ja"` before loading a page to test Japanese.

## Known pitfalls

- `bun test` runs Bun's own test runner, not vitest. Use `bun run test`.
- zsh does not split an unquoted `$var` into words. Pipe file lists through `xargs` instead.
- `rm -rf` is blocked in this environment. Use `git rm` for tracked files and leave scratch folders in `/tmp`.
- A `position: fixed` lightbox inside an element with a CSS transform is positioned relative to that element. Animate only `opacity` on the ancestors of a lightbox.
- Colors passed through `style` on `motion` SVG elements can stop updating after the first render. Put colors on a plain wrapper element and let `motion` animate only position and size.
- Japanese headings break in the middle of words unless they have `word-break: auto-phrase`. `styles.css` sets it for headings, labels, and captions in `:lang(ja)`.
- Commons metadata contains HTML, including hidden duplicate spans and entities such as `&amp;`. `stripHtml` in `scripts/photos.ts` handles both. Keep that function if you rewrite the script.

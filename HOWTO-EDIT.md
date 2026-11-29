# HOWTO-EDIT.md — editing and deploying this site

Notes for whoever maintains the code.

| File | What it is |
|---|---|
| `README.md` | the site manual — what this is, how to use it, what's inside |
| `index.html` | the terminal homepage |
| `cv.html` | a "résumé not published here — email me" placeholder (the real CV page is parked, see below) |
| `assets/content.js` | **all the copy lives here** — every string has an `en` and a `zh` version |
| `assets/ascii.js` | **the ASCII material library — AUTO-GENERATED, don't edit by hand** (see "Adding ASCII material" below) |
| `assets/app.js` | terminal behaviour: commands, typing animation, log panel |
| `assets/style.css` | the whole visual layer |
| `.nojekyll` | tells GitHub Pages to serve the files as-is (no Jekyll) |

> The résumé is **not published on this site for now** (2026-11-26). Everything
> CV-related is *commented out*, not deleted — see "Putting the résumé back" below.

## Editing the copy

Open `assets/content.js`. Every block is `{ en: [...], zh: [...] }`.
Change it, then bump the `?v=N` on the `<script>` and `<link>` tags in
`index.html` and `cv.html` so browsers don't serve a stale cached copy.

> **English and Chinese must always change together.** Every user-visible
> string has two versions; changing one and not the other is a bug.

### The "Updated" date in `now`

`now` ends with `{{updated|}}`. It is filled in at runtime by `updatedDate()`
in `app.js` and means **the site's own file time minus 5 days**:

- the base is `document.lastModified` — the HTTP `Last-Modified` of the page,
  i.e. the file's own mtime locally and the deploy time on GitHub Pages;
  **it is never the visitor's computer clock**, so a visitor with a bogus
  system date (1988-02-22, …) cannot change it;
- the year/month/day are taken in **UTC**, so the visitor's time zone cannot
  shift it either;
- if `document.lastModified` is unavailable, it falls back to `2026-11-23`.

To hard-code a different date, change `UPDATED_FALLBACK` in `app.js`, or put a
literal `YYYY-MM-DD` in `content.js` instead of the `{{updated|}}` placeholder.

### Language rules (read this before touching `setLang`)

These three rules come straight from the site owner (2026-11-27 / 2026-11-28):

1. **The site opens in English.** The `?lang=zh` query works, but only for that
   one visit — `cleanLangUrl()` removes it from the address bar right after it is
   read, so a reload comes back to English. The old `localStorage` language
   memory is commented out in the startup block; uncomment it (and
   `syncLangUrl()`) if you want the site to remember the last choice.
2. **The intro animation plays once per visit, never on a language switch.**
   `introPlayed` is a plain in-memory flag: the boot animation (log + ASCII
   avatar + greeting) plays when the page is opened, and `rerenderAll()` always
   calls `boot({ animate: false })`, so switching language shows the content
   instantly. Reloading the page counts as a new visit and plays it again.
3. **The `EN / 中` buttons are locked while the terminal is printing** — the boot
   animation or a command's typing animation. Switching mid-print used to
   interleave the half-typed line with the re-rendered one and garbled the
   output. The buttons unlock automatically as soon as the queue drains
   (`pending === 0` in `app.js`, handled by `syncLangBarState()`).

Switching language also keeps the **view position**: the distance from the
bottom of the output is measured before the re-render and restored afterwards,
so both languages line up where you were reading.

### Mark syntax (in `assets/content.js`)

`{{g|text}}` accent · `{{a|text}}` amber · `{{c|text}}` cyan · `{{d|text}}` dim ·
`{{m|mail}}` mail link · `{{u|href|text}}` link · `{{t|text}}` **tiny** (smaller,
faded — used for the one-line hint under "Want my resume?").

> A marker must open and close **inside the same string**. A `{{d|…}}` that
> starts on one array line and ends on the next is printed literally.

### The boot log is switched off (2026-11-28)

The startup log block (`[ 0.000 ] booting ~/site` …) was removed on request.
The text still lives in `content.js` (`bootlog`, EN + ZH) — it is simply not
printed any more. To bring it back, uncomment one line in `assets/app.js`:

```js
// return printLines(L('bootlog'), 10);
```

inside `boot()`. Nothing else needs to change.

## Putting your own photo on the CV

Drop a photo named `me.jpg` (or `me.png` / `me.jpeg` / `me.webp`) into
`assets/img/`. The CV page picks it up automatically — no code to touch.
Until then it shows the `JL` initials placeholder.

## Adding ASCII material (the material library)

The ASCII drawings are **not written in this repo**. They live in the
sibling folder `..\素材库\` and are compiled into `assets/ascii.js`.

Three steps, no code editing:
1. Save the drawing as a `.txt` file in `..\素材库\素材\`. **Sub-folders are
   allowed** and become the path on the site:
   `素材\gallery\game\tomb_raider.txt` → `cat gallery/game/tomb_raider.txt`,
   `素材\photos\film\tree.txt` → `cat photos/film/tree.txt`.
   The file name is the id (`stardew_valley.txt` → `cat stardew_valley`).
2. Optionally add a first-line header:
   `# en=English title | zh=中文标题 | note_en=... | note_zh=... | src=...`
   (the header is optional — without it the file name becomes the title).
3. Double-click `..\素材库\入库.bat`.

The script regenerates `assets/ascii.js`, rewrites the gallery listing and
the directory tree (both are read from the library at runtime), bumps
`?v=N`, and backs the files it touches up to `..\_qa\bak-assets\`.

| After that | Works |
|---|---|
| `cat gallery` | the listing grows by one line (grouped by sub-folder) |
| `tree` | the tree grows the matching branch |
| `cat <id>` · `cat <id>.txt` · `cat <sub>/<id>` · `cat <full/path>.txt` · `cat <English title>` | opens it |
| `Tab` after `cat ` | completes every library item (id, file name, full path, aliases) |

> **Chinese inside a drawing file is a caption, not artwork.** The generator
> lifts those lines out of the ASCII and stores them as `note_zh`, so they
> never mix into the picture — they show up under the drawing as a caption.
> The English interface shows `note_en=`, so **translate the Chinese caption
> into English and put it in the header**.

> The list of everything in the library is what `cat gallery` prints.
> There is no `ascii` command — it was removed on request (2026-11-27).

> `assets/ascii.js` is generated. Edit `..\素材库\素材\**\*.txt` instead.
> Drawings wider than 56 columns get a shared horizontal-scroll box, so a
> wide picture stays readable on a phone.


## `cd` and `ls` are a real shell

The site has a **current directory** (`CWD` in `assets/app.js`). The prompt
follows it: `~/site %` → `~/site/gallery %`. Paths in `ls`, `cd`, `cat`, `tree`
and Tab completion are resolved **relative to it** (`absPath()`).

```
ls                →  gallery/   photos/   README.md   notes.md
cd gallery        →  prompt becomes ~/site/gallery %
ls                →  game/      life/      movie/
cd life           →  prompt becomes ~/site/gallery/life %
cat guitar.txt    →  opens that drawing
cd ..             →  one level up
```

- `ls` lists only the **direct children** of the current folder (folders get a
  trailing `/`).
- `cat` reads **files only**. `cat gallery` returns `Is a directory` and points
  at `ls` / `cd`.
- `cd` with no argument goes back to the root; `cd ..` goes one level up.
- The file system is built by `fsBuild()` in `assets/app.js` from the material
  library (`assets/ascii.js`) plus `README.md` / `notes.md` at the root.

## `tree <folder>`

`tree` with no argument prints the whole directory tree. `tree gallery` or
`tree gallery/life` prints **only that folder** (sub-folders + files), which
answers "can I look inside a sub-folder?". The implementation is
`treeRowsIn(dir)` in `assets/app.js`.

## Tab completion walks one level at a time

The directory tree is derived from the material library (`assets/ascii.js`),
so `gallery/game/balatro.txt` means: `gallery/` contains `game/`, and
`gallery/game/` contains `balatro.txt`.

The behaviour follows the site's own completion rules:

- `cat ga` + `Tab` → `cat gallery/` (the trailing slash means: folder)
- `cat gallery/g` + `Tab` → `cat gallery/game/`
- after `cd gallery`, completion follows the current folder
- several candidates → they are all listed under the prompt; `Esc` cancels
- matching is **case-sensitive**: `cat R` completes only `README.md`,
  `cat r` completes only `recital.txt`

Commands that take no arguments (`about`, `hobbies`, `contact`, `whoami`,
`now`, `help`, `clear`, `date`) say so instead of completing anything.
`pwd` takes an optional argument (`pwd jiarong`) and completes nothing.

Code: `fsBuild()` / `fsChildren()` / `absPath()` / `complete()` in
`assets/app.js`.

`cat` with no argument lists the top level; `cat <folder>/` lists **that level
only** (short names, four spaces apart, wrapped at 60 columns).
Typing `cd` prints a friendly note instead of a bare "command not found".

## What Tab completes, per command

Tab behaviour is driven by one small table in `assets/app.js`:

```js
var ARG_KIND = { cat:'path', tree:'dir', cd:'dir' };
```

| Command | Tab offers | Why |
|---|---|---|
| `cat` | folders **and** files | its argument is a file to open |
| `tree` | folders only | its argument is a folder to look into |
| `cd` | folders only | its argument would be a folder |
| everything else (`about`, `hobbies`, `ls`, …) | nothing — it prints `about 不接受参数，直接回车就行。` | those commands take no arguments, so completing a path would be noise |

To give another command path completion, add it to `ARG_KIND`
(`'path'` = files + folders, `'dir'` = folders only).
## Deploying

Double-click `发布网站.bat` in the parent folder. It commits, pushes, and
GitHub Pages publishes the result from the `main` branch (no build step).

## The output log panel

The rotating lines under the terminal live in `assets/app.js`, in `var LOG_POOL`.
It has an `en` and a `zh` array with the **same number of entries in the same
order** — index N is the same little story in both languages, so switching
language keeps the panel consistent.

One line looks like `['info','some text']` — the first field is the level
(`info` / `ok` / `warn` / `debug`), the second is the message. Keep the two
arrays the same length, or the panel will show mismatched pairs.
## Colour palette

Three colours carry the whole interface:

| Role | Colour | Behaviour |
|---|---|---|
| prompt + cursor | orange `#FFB000` | **fixed** — never changes with the theme |
| links, file names, `info` log lines | blue `#57C7FF` | **fixed** — never changes |
| accent (green text, `EN / 中` button, panel titles, `ok` log lines) | see below | **cycles** |

The accent cycles through four values: **green `#7CFF6B` → neon yellow `#E8FF4D`
→ neon magenta `#FF4DE0` → neon purple `#B07CFF`**. Click the green dot in the
title bar to cycle; the choice is remembered in `localStorage`.

- The **accent colour** drives the green text in the terminal, the `EN / 中`
  button, the panel titles, and the `ok` lines in the output log.
- **ASCII drawings are NOT coloured** — the boot avatar, the hand-drawn sketches
  and the material library all use the normal terminal body colour
  (your call on 2026-11-27). The `.ln.art.art-accent` rule is still in
  `style.css` but nothing uses it; uncomment `accent: true` in `app.js`
  (`artBlock(S.ascii.avatar, …)`) to bring the colour back.
- The **`~/site %` prompt and its cursor stay orange** on purpose, so you can
  always tell where the input line is, whatever the theme is.

The cycle order lives in one place: `var ACCENTS = [...]` in `assets/app.js`.

## Commands

`help` · `about` · `hobbies` · `contact` · `whoami` · `now` · `tree` ·
`ls` · `cat <file>` · `clear` · `date` · `pwd`

`cat` understands these names — **case-sensitive, and the extension is mandatory**
(both decided by the site owner on 2026-11-28):

| You type | You get |
|---|---|
| `cat README.md` | the site manual |
| `cat notes.md` | the journal |
| `cat photos/` | the photo folders |
| `cat gallery/` | the ASCII gallery |
| `cat guitar.txt` | one ASCII drawing |
| `cat gallery/life/guitar.txt` | the same drawing, full path |
| `cat life/guitar.txt` | the same drawing, one level shorter |

What **does not** work any more:

| You type | Why |
|---|---|
| `cat readme.md` / `cat ReadMe.md` | file names are case-sensitive |
| `cat guitar` / `cat recital` | the `.txt` extension is required |
| `cat gallery/guitar.txt` | that path does not exist (it is `gallery/life/guitar.txt`) |

Tab completion follows the same rules: `cat R` completes to `README.md`,
`cat r` completes to `recital.txt`, and the candidates never mix cases.

Chinese aliases were switched off on 2026-11-27 (`cat 手帐.md`, `cat 画廊/猫.txt`,
`cat 读我.md`, and Chinese artwork titles such as `cat 潜水员戴夫`).
The original lines are still in `content.js` (`catmap`) and `app.js` (`libFind`),
just commented out — uncomment them to bring the Chinese names back.

**Material titles are always English** (your call on 2026-11-27), but the
**caption under each drawing follows the interface language** — the Chinese
interface shows the Chinese caption (`一把葫芦形状的吉他，走音比准音多`).
`libNote()` / `libTitle()` in `app.js` decide this; the Chinese title and note
of every piece are still in `assets/ascii.js` (`title.zh` / `note.zh`).

`exp` (the old `work`) is **live again** — it shows the three experiences so
far: a data analysis internship, a mathematics teaching job, and two years in
a band. It is a **command only** — there is no `exp.md` file behind it, so it
does not show up in `ls` / `tree` and `cat exp.md` does not work. Run `exp`.

The richer `cvDoc` block (structured résumé data with ON STAGE / PROGRAMMING /
SOFTWARE sections) is still commented out — that one is résumé material, which
is deliberately not published on the site.

### Taking `exp` back down

Two places, all one-line changes — just re-add the leading `//`:

| # | File | What to comment out |
|---|---|---|
| 1 | `assets/content.js` | the whole `commands.exp` block |
| 2 | `assets/app.js` | `COMMANDS.exp` and the `CMDLOG.exp` row |

Also drop `'exp'` from `helpLines()`'s order array in `app.js`, and the `exp`
row from the command list in `readme` (`assets/content.js`).

Then bump `?v=N` in `index.html` and `cv.html` and redeploy.

### Putting `made/` back

`made/` is the *file* alias of the `hobbies` command. The command itself still
works — only the file entry point was turned off (2026-11-26, user request).
Four places, all one-line changes — just remove the leading `//`:

| # | File | What to uncomment |
|---|---|---|
| 1 | `assets/content.js` | `catmap`: `'made'` / `'made/'` |
| 2 | `assets/content.js` | `files`: the `made/` line (×2, EN + ZH) — and put `total 4` back to `total 5` |
| 3 | `assets/content.js` | `commands.tree`: the `made/` line (×2, EN + ZH) |
| 4 | `assets/content.js` | `catmissing`: put `made/` back into the "There is:" list (×2, EN + ZH) |

The `README.md` / `HOWTO-EDIT.md` file trees are docs only — add the `made/` line
back there too if you want them to match.

Then bump `?v=N` in `index.html` and `cv.html` and redeploy.

### Putting the résumé back

Also commented out, not deleted:

| # | File | What to uncomment |
|---|---|---|
| 1 | `assets/content.js` | the whole `cvDoc` block (the CV data) |
| 2 | `assets/content.js` | `commands.cv` (the `cv` command) |
| 3 | `assets/content.js` | `catmap`: `'cv'` / `'简历.md'` / `'resume.md'` |
| 4 | `assets/app.js` | `COMMANDS.cv`, the `catRun` cv branch, `CMDLOG.cv` |
| 5 | `assets/app.js` | add `'cv'` back to `helpLines()`'s order array and to `QUICK_CMDS` |
| 6 | `assets/content.js` | the `CV` line in `commands.contact` (currently "email me and I'll send it") |

The printable A4 page is parked at `_qa\bak-r32\cv.html` (local only, not published) —
copy it back over `cv.html` to restore it.

Then bump `?v=N` in `index.html` and `cv.html` and redeploy.

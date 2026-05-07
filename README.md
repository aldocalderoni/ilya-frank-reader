# Ilya Frank Multilingual Reader

A small React + Vite reader for **multilingual short stories** using the **Ilya Frank reading method** — each foreign phrase is paired inline with a short English gloss, so you can read the original while always having the meaning at hand. A toggle hides the glosses for a fluent re-read of the same passage, which is where most of the learning happens.

Currently the app ships with one story (an original fable, *The Star Lantern* / *별 등불*) translated into **English, French, Spanish, Russian, Korean, and Japanese**. English is treated as the reader's mother tongue, so it's shown as clean prose with no glosses; every other language carries phrase-level English glosses inline. More stories can be added by dropping in additional JSON files (see *Adding more stories* below).

## Run

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

To produce a static build for hosting:

```bash
npm run build
```

The result is a `dist/` folder of plain HTML/JS/CSS — drop it on any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, plain S3, etc.).

## Features

- Six languages, switchable from the header pills.
- **Phrase-level Frank-method glosses** in every non-English version (`<原文> (English gloss)`).
- **"Show English glosses"** toggle to hide the glosses for re-reading.
- **"Show furigana"** toggle for Japanese — adds `<ruby>` annotations above every kanji compound, so you can read it without knowing the kanji.
- Per-language typography: Cormorant Garamond for Latin scripts, PT Serif for Cyrillic, Noto Sans KR for Korean, Noto Sans JP for Japanese.
- Dark "old paper at midnight" theme — easy on the eyes for long reading sessions.

## Project layout

```
public/texts/
  en.json    English (clean prose, no glosses — mother tongue)
  fr.json    French + English glosses
  es.json    Spanish + English glosses
  ru.json    Russian + English glosses
  ko.json    Korean + English glosses
  ja.json    Japanese + English glosses + furigana markup

src/
  main.jsx     entry point
  App.jsx      reader UI: language pills, chapter nav, gloss + furigana toggles, ruby parser
  data.js      LANGUAGES list and the JSON loader
  styles.css   theme + typography + ruby styling
```

## Data format

Each `public/texts/{code}.json` looks like:

```json
{
  "title": "Story title in this language",
  "author": "Author / source",
  "chapters": [
    {
      "title": "Chapter 1 — …",
      "paragraphs": [
        "A plain paragraph (no glosses, used for English).",
        [
          { "t": "Lorsque j'avais six ans", "g": "When I was six years old" },
          { "t": " j'ai vu une magnifique image…", "g": "I saw a magnificent picture…" }
        ]
      ]
    }
  ]
}
```

A paragraph is either a string (plain prose) or an array of `{ t, g? }` segments where `t` is the original phrase and `g` is the English gloss.

For Japanese, kanji compounds inside the `t` field are wrapped with ruby markup: `[漢字|かんじ]`. The renderer in [src/App.jsx](src/App.jsx) parses that into `<ruby>漢字<rt>かんじ</rt></ruby>` when the furigana toggle is on, and into bare `漢字` when it's off.

## Adding more stories

The current data layout is one story per language file (e.g. `public/texts/fr.json`). To swap in a different story, just rewrite those JSON files — no code changes needed.

To support **multiple stories selectable at runtime** (e.g. a story picker alongside the language pills), move the per-language files under per-story subfolders, e.g.:

```
public/texts/
  star-lantern/  { en.json, fr.json, es.json, ru.json, ko.json, ja.json }
  next-story/    { en.json, fr.json, … }
```

…and extend [src/data.js](src/data.js) with a `loadBook(storyId, langCode)` signature, plus a story-picker control in [src/App.jsx](src/App.jsx). Everything else (Frank-method rendering, gloss/furigana toggles, typography) is already story-agnostic and would work unchanged.

## Editing translations or furigana

To refine a translation or break a long sentence into smaller phrase pairs, open the relevant `public/texts/{code}.json` and replace a paragraph string with an array of `{ t, g }` segments — or vice versa. To adjust a Japanese furigana reading, change the bracket pair: `[床|とこ]` → `[床|ゆか]`.

To add another language altogether, add an entry to `LANGUAGES` in [src/data.js](src/data.js) (with a `font` tag of `serif`, `cyr`, `kr`, `jp`, or a new tag you wire up in [styles.css](src/styles.css)) and drop a matching JSON file in `public/texts/`.

# TEST_RESULTS.md — Guitar Chords BD (factory run #590, 12:00 slot, 10 Dec 2026)

## Commands used

```bash
cd ~/workspace/muse-project-factory/builds/guitar-chords-bd
python3 tools/escape.py
grep -rP '[^\x00-\x7F]' index.html css js tests   # exit 1 = zero non-ASCII matches
node tests/test.mjs
node tests/smoke.mjs 1280
node tests/smoke.mjs 390
```

Smoke tests drive the Playwright-cached `headless_shell` binary
(`~/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell`)
over raw CDP with Node's built-in WebSocket (no npm deps), against `file://` URLs.
Screenshots were taken with the same binary (`--headless=new --screenshot`)
at 1280×900 and 390×844 and read by the builder.

## Results (real, not invented)

| Suite | Result |
|---|---|
| Unit tests (`node tests/test.mjs`) | **69 passed, 0 failed** |
| Smoke test 1280px (`node tests/smoke.mjs 1280`) | **48 passed, 0 failed** |
| Smoke test 390px (`node tests/smoke.mjs 390`) | **48 passed, 0 failed** |
| Pure-ASCII check (`grep -rP '[^\x00-\x7F]' index.html css js tests`) | **clean — zero matches** |

## Unit tests — what is covered (69 checks)

- CATALOGUE: 28 chords, unique ids + names, all structurally valid
  (6 frets/fingers each, muted strings fingerless, fretted strings fingered,
  frets inside the 5-fret diagram window, base fret 1–3); category counts
  major 6 / minor 6 / seventh 6 / minor7 4 / colour 6; 5 categories; 5 barre
  chords (F, Bm, F#m, Cm, Bm7); every chord sounds ≥ 3 strings; every chord
  has EN + BN full name and tip.
- CHORD TONES (computed from standard tuning — catches fingering typos):
  all 28 tone sets verified, e.g. C = C/E/G, G = B/D/G, F = A/C/F,
  Bm = B/D/F#, C7 = A#/C/E (open voicing omits the 5th — standard),
  Cmaj7 = B/C/E/G, Asus4 = A/D/E.
- FREQUENCIES: open low E 82.41 Hz; 12th fret = 2×; C chord = 5 freqs;
  noteName wraps (64 E, 65 F, 72 C).
- DIAGRAMS: C SVG has 3 finger dots + 2 open circles + mute mark + finger
  numbers; Bm SVG shows 2fr label + barre bar + 3 dots; F SVG has barre bar
  and no base-fret label; SVG opens/closes properly.
- PRESETS: 4 presets, 4 valid chord ids each; Pop = C G Am F;
  Blues = E7 A7 B7 E7; EN + BN names/descriptions.
- QUIZ (deterministic rand): 10 questions, 10 distinct chords, 4 unique
  options incl. the answer each; scoreQuiz 10/0/5 for all/none/half correct.
- BACKUP: accepts a good backup; rejects wrong app, wrong version, unknown
  chord id (favourites + progressions), empty progression, 9-chord
  progression, bestQuiz 11, null/array/string.
- DATES/DIGITS/I18N: validDateStr accepts 2026-12-10 + 2024-02-29, rejects
  2026-02-30 / 2026-13-01 / 10/12/2026 / 2026-02-29; bnDigits 0–9;
  fmtNum EN/BN; i18n EN/BN key parity, no empty strings.

## Smoke tests — what was hand-verified (48 checks each width)

- Load: title, h1, tagline, stats (28 chords / 5 categories / 4 presets /
  best quiz 0/10), 4 tabs, export/import/erase labelled, no prompt/alert/
  confirm, 0 console errors, 0 failed requests, 0 network requests.
- Chords: 28 cards; count label 28; detail defaults to C major with diagram
  + notes C–E–G + fingering "x 3 2 0 1 0" + tip; strum click, no error;
  search "bm" → 2 cards (Bm, Bm7); Minor filter → 6 cards; click Bm card →
  detail "B minor", "Barre chord", "Base fret 2"; favourite → Unfavourite;
  favourites-only → 1 card; related chords shown; footer names run #590.
- Progressions: 4 preset cards (Pop + Blues); load Pop → builder 4 chords
  (C G Am F); play progression finishes, no error, strum still error-free;
  save "My test song" → 1 saved row; clear empties builder; load saved
  restores 4 chords.
- Quiz: start → 4 options + diagram; correct answer (read from the
  diagram's aria-label) → "Correct!" + score 1 / 10; Next → question 2.
- Data: import valid backup via hook → true; imported favourite G major
  shows in favourites-only; best quiz 3 + favourite survive reload;
  erase with wrong word does nothing; erase with DELETE clears favourites
  + best quiz + progressions.
- Bangla: toggle shows Bengali tagline (২৮টি), Bengali digits in stats,
  button flips to English.
- Layout: no horizontal overflow at 1280 or 390; no console errors, no
  failed requests, zero network requests at end.

## Repairs (2 real bugs found by testing, both fixed and re-verified)

1. Smoke test (app bug): after answering a quiz question the score label
   still showed the pre-answer score (0 / 10). Fixed in js/app.js — the
   answer handler now refreshes the score text. Re-ran: 48/48 at both widths.
2. Visual QA (diagram bug): the "2fr"/"3fr" base-fret label was painted
   under the barre bar and half-hidden on F#m/Bm/Cm cards. Fixed in
   js/data.js — the diagram gets extra left padding when a base-fret label
   is shown. Re-ran: 69/69 unit + 48/48 smoke at both widths; label
   verified readable in the re-taken 1280px screenshot.
3. Data correction during unit testing (caught by the tone tests):
   the commonly printed Gsus4 320013 keeps the 5th-string B (the major 3rd),
   so it is not a true suspended voicing — replaced with Asus4 x02230
   (tones A/D/E only); and the C7 test expectation was corrected to A#/C/E
   because the standard open C7 voicing omits the 5th. Also fixed the
   isValidChord fret cap (4 → 7) which wrongly rejected Cm's 5th fret.

## Screenshots (read by the builder)

- 1280×900: header, stats, tabs, 28-card grid with diagrams, C major detail
  panel (large diagram, notes, fingering, tip, Strum/Favourite), clean warm
  fretboard theme, no overlap.
- 390×844: single-column layout, 2-card grid, controls wrap cleanly,
  no horizontal overflow (also asserted in the smoke test).

# Guitar Chords BD

An offline, bilingual (English / বাংলা) guitar chord library and practice web app for Bangladeshi learners. Built as MUSE Project Factory run **#591** (12:00 slot, 10 December 2026).

## The problem

A beginner guitarist in Bangladesh usually learns chords from scattered pictures, videos that need data, or photocopied charts with no sound and no way to practise. This app is a pocket chord book that works from a file with no internet: 28 essential chords with proper fretboard diagrams, a strum for every chord, common progressions to play, and a quiz that teaches chord shapes by sight.

## Features

- **Chord library** — 28 chords in 5 categories (Major 6, Minor 6, 7th 6, Minor 7th 4, Colour 6): C, G, D, A, E, F, Am, Em, Dm, Bm, F#m, Cm, G7, C7, D7, E7, A7, B7, Em7, Am7, Dm7, Bm7, Cmaj7, Cadd9, Asus4, Dsus4, Asus2, Dsus2. Search by name, filter by category, favourites-only view.
- **Fretboard diagrams** — SVG diagrams with finger numbers, open/muted markers, barre bars and a base-fret label (2fr/3fr) for barre chords. Tap any chord for a large diagram, its sounding notes, fingering (e.g. C: x 3 2 0 1 0), a practice tip and related chords.
- **Strum** — every chord plays through the Web Audio API (synthesised triangle-wave plucks from standard tuning, low E 82.41 Hz), so you can hear the shape before you play it. No audio files.
- **Progressions** — 4 common presets (Pop I–V–vi–IV, Sad vi–IV–I–V, Blues turn I7–IV7–V7, Folk I–V–IV–V) plus a builder: add up to 8 chords, play the sequence, save named progressions (persisted).
- **Quiz** — 10 questions: name the chord from its diagram, 4 options, per-answer feedback, persisted best score.
- **My Data** — JSON export / strict import (rejects malformed or wrong-shape files) and typed-DELETE erase-all.
- **Bilingual throughout** — EN/বাংলা toggle persisted in localStorage, with Bengali digits in BN mode. Works from `file://`, makes zero network requests, stores everything in localStorage only.

## Stack

Plain HTML + CSS + JavaScript. No frameworks, no build step, no dependencies, no network requests. Tests are Node.js (no deps) plus a raw-CDP headless-Chrome smoke test.

## Prerequisites

- Any modern browser (for the app).
- Node.js 18+ (for the tests only).
- The Playwright-cached `headless_shell` binary (for the smoke tests only).

## Install

No install step. Open `index.html` in a browser, or serve the folder with any static server:

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

## Development commands

```bash
node tests/test.mjs        # unit tests (69 checks)
node tests/smoke.mjs 1280  # headless-Chrome smoke test, desktop
node tests/smoke.mjs 390   # headless-Chrome smoke test, mobile
python3 tools/escape.py    # convert Bengali to \uXXXX escapes (pure-ASCII convention)
```

## Environment variables

None. The app has no backend, no keys and no configuration.

## Testing

See `TEST_RESULTS.md` for the full report. Summary (10 December 2026):

| Suite | Result |
|---|---|
| Unit tests (`node tests/test.mjs`) | **69 passed, 0 failed** |
| Smoke test 1280px (`node tests/smoke.mjs 1280`) | **48 passed, 0 failed** |
| Smoke test 390px (`node tests/smoke.mjs 390`) | **48 passed, 0 failed** |
| Pure-ASCII check (`grep -rP '[^\x00-\x7F]' index.html css js tests`) | **clean — zero matches** |

Unit tests verify every chord's tones against standard tuning (which catches fingering typos), the SVG diagram output, the quiz builder, backup validation, date validation and i18n key parity. Smoke tests drive the real app in headless Chrome: search/filter/favourites, detail + strum, progression load/play/save, quiz answer + advance, import/persistence/erase, Bengali toggle, layout, and zero console errors / failed requests / network requests.

## Deployment

Static site. Copy the folder to any static host, or enable GitHub Pages on the repo (main branch, root). No build step.

## Accuracy notes

- Fingerings are the standard open and barre shapes taught for each chord.
- Chord tones are **computed** from standard tuning (E2–E4) in `js/data.js`, never typed by hand, and every chord's tone set is unit-tested — a fingering typo fails the tests.
- The open C7 voicing (x32310) omits the 5th (G), as the standard open shape does; the 7th (Bb) is present.
- Asus4 (x02230) is used instead of the commonly printed Gsus4 320013, because that Gsus4 voicing keeps the 5th-string B — the major 3rd — which contradicts a suspended chord. The app's Asus4 voicing contains only A, D and E.
- If a shape feels wrong for your hand, ask a teacher: hand size and guitar setup change what is comfortable.

## Limitations

- Sound is synthesised (triangle wave), not a recorded guitar — it shows the notes, not the tone of a real instrument.
- No left-handed diagrams and no alternate tunings; standard tuning only.
- The quiz tests chord recognition, not playing ability — it cannot hear you play.
- Data lives in the browser's localStorage: clearing site data erases favourites, saved progressions and the best score (export a backup first from My Data).

## Status

Complete and verified locally (69/69 unit, 48/48 smoke at desktop and mobile, 0 console errors). See `TEST_RESULTS.md`.

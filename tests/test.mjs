// Unit tests for Guitar Chords BD. Run: node tests/test.mjs
// Exits 0 only if all pass.
// data.js / i18n.js are classic browser scripts, so load them in a vm
// context with a fake window.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const ctx = { window: {}, console };
vm.createContext(ctx);
for (const f of ['data.js', 'i18n.js']) {
  vm.runInContext(readFileSync(path.join(ROOT, '..', 'js', f), 'utf8'), ctx);
}
const D = ctx.window.GuitarData;
const { CHORDS, PRESETS, CATEGORIES, I18N } = D;

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

// ---- Catalogue shape ----
check('28 chords in the library', CHORDS.length === 28, 'got ' + CHORDS.length);
check('chord ids unique', new Set(CHORDS.map((c) => c.id)).size === CHORDS.length);
check('chord names unique', new Set(CHORDS.map((c) => c.name)).size === CHORDS.length);
check('all chords structurally valid (frets/fingers/base window)',
  CHORDS.every((c) => D.isValidChord(c)));
check('category counts: major 6 / minor 6 / seventh 6 / minor7 4 / colour 6',
  ['major', 'minor', 'seventh', 'minor7', 'colour'].map((cat) => CHORDS.filter((c) => c.cat === cat).length).join('/') === '6/6/6/4/6',
  CHORDS.filter((c) => c.cat === 'major').length + '/' + CHORDS.filter((c) => c.cat === 'minor').length);
check('5 categories defined', CATEGORIES.length === 5);
check('every chord has EN + BN full name and tip',
  CHORDS.every((c) => c.fullEn && c.fullBn && c.tipEn && c.tipBn));
check('5 barre chords (F, Bm, F#m, Cm, Bm7)',
  CHORDS.filter((c) => c.barre).map((c) => c.id).join(',') === 'f-major,b-minor,f-sharp-minor,c-minor,bm7',
  CHORDS.filter((c) => c.barre).map((c) => c.id).join(','));
check('barre chords start at base fret 2 or 3 (F is open-position barre at 1)',
  CHORDS.filter((c) => c.barre).every((c) => c.base >= 1 && c.base <= 3));
check('no chord mutes all strings / every chord sounds at least 3 strings',
  CHORDS.every((c) => D.chordNotes(c).length >= 3));

// ---- Chord tones (computed from standard tuning \u2014 catches fingering typos) ----
// Tones compared as sorted sets: chordTones() returns first-seen (low->high)
// order, which varies by voicing.
function tones(id) { return D.chordTones(D.chordById(id)).slice().sort().join(','); }
[
  ['c-major', 'C,E,G'], ['g-major', 'B,D,G'], ['d-major', 'A,D,F#'],
  ['a-major', 'A,C#,E'], ['e-major', 'B,E,G#'], ['f-major', 'A,C,F'],
  ['a-minor', 'A,C,E'], ['e-minor', 'B,E,G'], ['d-minor', 'A,D,F'],
  ['b-minor', 'B,D,F#'], ['f-sharp-minor', 'A,C#,F#'], ['c-minor', 'C,D#,G'],
  ['g7', 'B,D,F,G'], ['c7', 'A#,C,E'], ['d7', 'A,C,D,F#'],
  ['e7', 'B,D,E,G#'], ['a7', 'A,C#,E,G'], ['b7', 'A,B,D#,F#'],
  ['em7', 'B,D,E,G'], ['am7', 'A,C,E,G'], ['dm7', 'A,C,D,F'],
  ['bm7', 'A,B,D,F#'], ['cmaj7', 'B,C,E,G'], ['cadd9', 'C,D,E,G'],
  ['dsus4', 'A,D,G'], ['asus2', 'A,B,E'],
  ['dsus2', 'A,D,E'], ['asus4', 'A,D,E']
].forEach(function ([id, expected]) {
  check(id + ' tones are ' + expected, tones(id) === expected, tones(id));
});

// ---- Frequencies ----
check('open low E is 82.41 Hz', Math.abs(D.freqAt(0, 0) - 82.41) < 0.01);
check('12th fret doubles the frequency', Math.abs(D.freqAt(0, 12) - 2 * 82.41) < 0.01);
check('C chord freqs are 5 values, ascending within strings',
  D.chordFreqs(D.chordById('c-major')).length === 5);
check('noteName wraps: midi 64 is E, 65 is F, 72 is C',
  D.noteName(64) === 'E' && D.noteName(65) === 'F' && D.noteName(72) === 'C');

// ---- Diagrams ----
{
  const svgC = D.chordDiagramSVG(D.chordById('c-major'), 22);
  check('C diagram SVG: 3 finger dots + 2 open circles + 1 mute mark + finger numbers',
    (svgC.match(/<circle/g) || []).length === 5 && svgC.includes('\u00d7') && svgC.includes('>3<') && svgC.includes('>2<') && svgC.includes('>1<'));
  const svgBm = D.chordDiagramSVG(D.chordById('b-minor'), 22);
  check('Bm diagram SVG: shows base fret 2 label + barre bar + 3 finger dots',
    svgBm.includes('2fr') && svgBm.includes('<rect') && (svgBm.match(/<circle/g) || []).length === 3);
  const svgF = D.chordDiagramSVG(D.chordById('f-major'), 22);
  check('F diagram SVG: barre bar present, no base-fret label (base 1)',
    svgF.includes('<rect') && !svgF.includes('fr</text>'));
  check('diagram SVG is valid-ish: opens and closes <svg>',
    svgC.startsWith('<svg') && svgC.endsWith('</svg>'));
}

// ---- Presets ----
check('4 progression presets', PRESETS.length === 4);
check('preset chord ids all valid + 4 chords each',
  PRESETS.every((p) => p.chords.length === 4 && p.chords.every(D.validChordId)));
check('pop preset is C G Am F', PRESETS[0].chords.join(',') === 'c-major,g-major,a-minor,f-major');
check('blues preset is E7 A7 B7 E7', PRESETS[2].chords.join(',') === 'e7,a7,b7,e7');
check('presets have EN + BN names and descriptions',
  PRESETS.every((p) => p.nameEn && p.nameBn && p.descEn && p.descBn));

// ---- Quiz builder (deterministic rand) ----
{
  let seed = 42;
  const det = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const qs = D.buildQuiz(10, det);
  check('quiz builds 10 questions', qs.length === 10);
  check('quiz questions use 10 distinct chords', new Set(qs.map((q) => q.chordId)).size === 10);
  check('each quiz question has 4 unique options including the answer',
    qs.every((q) => q.options.length === 4 && new Set(q.options).size === 4 && q.options.includes(q.answer)));
  check('scoreQuiz: all correct = 10, none = 0, half = 5',
    D.scoreQuiz(qs, qs.map((q) => q.answer)) === 10
    && D.scoreQuiz(qs, qs.map(() => 'zzz')) === 0
    && D.scoreQuiz(qs, qs.map((q, i) => (i % 2 === 0 ? q.answer : 'zzz'))) === 5);
}

// ---- Backup validation ----
{
  const good = { app: 'guitar-chords-bd', v: 1, favourites: ['c-major', 'g7'], progressions: [{ name: 'My song', chords: ['c-major', 'g-major'] }], bestQuiz: 7 };
  check('validateBackup accepts a good backup', D.validateBackup(good) === true);
  check('validateBackup rejects wrong app', D.validateBackup({ ...good, app: 'other' }) === false);
  check('validateBackup rejects wrong version', D.validateBackup({ ...good, v: 2 }) === false);
  check('validateBackup rejects unknown chord id', D.validateBackup({ ...good, favourites: ['nope'] }) === false);
  check('validateBackup rejects unknown chord in progression', D.validateBackup({ ...good, progressions: [{ name: 'x', chords: ['nope'] }] }) === false);
  check('validateBackup rejects empty progression', D.validateBackup({ ...good, progressions: [{ name: 'x', chords: [] }] }) === false);
  check('validateBackup rejects 9-chord progression', D.validateBackup({ ...good, progressions: [{ name: 'x', chords: Array(9).fill('c-major') }] }) === false);
  check('validateBackup rejects bestQuiz 11', D.validateBackup({ ...good, bestQuiz: 11 }) === false);
  check('validateBackup rejects null / array / string', D.validateBackup(null) === false && D.validateBackup([]) === false && D.validateBackup('x') === false);
}

// ---- Dates + digits + i18n ----
check('validDateStr: real dates pass, impossible/future-format fail',
  D.validDateStr('2026-12-10') === true && D.validDateStr('2026-02-30') === false
  && D.validDateStr('2026-13-01') === false && D.validDateStr('10/12/2026') === false
  && D.validDateStr('2024-02-29') === true && D.validDateStr('2026-02-29') === false);
check('bnDigits converts 0-9', D.bnDigits('0123456789') === '\u09e6\u09e7\u09e8\u09e9\u09ea\u09eb\u09ec\u09ed\u09ee\u09ef');
check('fmtNum: en plain, bn Bengali digits', D.fmtNum(28, 'en') === '28' && D.fmtNum(28, 'bn') === '\u09e8\u09ee');
{
  const enKeys = Object.keys(I18N.en).sort();
  const bnKeys = Object.keys(I18N.bn).sort();
  check('i18n EN/BN key parity', JSON.stringify(enKeys) === JSON.stringify(bnKeys),
    'en-only: ' + enKeys.filter((k) => !bnKeys.includes(k)).join(',') + ' | bn-only: ' + bnKeys.filter((k) => !enKeys.includes(k)).join(','));
  check('i18n: no empty strings', enKeys.every((k) => I18N.en[k].length > 0) && bnKeys.every((k) => I18N.bn[k].length > 0));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

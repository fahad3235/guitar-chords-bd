// Guitar Chords BD \u2014 data.
// 28 standard open + barre chords. Fingerings are the standard ones taught
// for each chord (frets listed low string 6th -> high string 1st; 'x' = muted,
// 0 = open). Chord tones are computed from standard tuning, never typed by
// hand, so a fingering typo would fail the unit tests that check chord tones.
// UI strings live in js/i18n.js and attach as GuitarData.I18N.
// Bengali strings are written in UTF-8 here and converted to \uXXXX escapes
// by tools/escape.py before push (factory pure-ASCII convention); tests run
// against the escaped file.
(function () {
  'use strict';

  // Standard tuning, low E -> high E. midi = MIDI note number, freq = Hz.
  var TUNING = [
    { name: 'E', midi: 40, freq: 82.41 },
    { name: 'A', midi: 45, freq: 110.00 },
    { name: 'D', midi: 50, freq: 146.83 },
    { name: 'G', midi: 55, freq: 196.00 },
    { name: 'B', midi: 59, freq: 246.94 },
    { name: 'E', midi: 64, freq: 329.63 }
  ];
  var NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  var BN_DIGITS = ['\u09e6', '\u09e7', '\u09e8', '\u09e9', '\u09ea', '\u09eb', '\u09ec', '\u09ed', '\u09ee', '\u09ef'];

  var CATEGORIES = [
    { id: 'major', en: 'Major', bn: '\u09ae\u09c7\u099c\u09b0' },
    { id: 'minor', en: 'Minor', bn: '\u09ae\u09be\u0987\u09a8\u09b0' },
    { id: 'seventh', en: '7th', bn: '\u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5' },
    { id: 'minor7', en: 'Minor 7th', bn: '\u09ae\u09be\u0987\u09a8\u09b0 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5' },
    { id: 'colour', en: 'Colour', bn: '\u0995\u09be\u09b2\u09be\u09b0' }
  ];

  // frets: 6th -> 1st string, 'x' muted, 0 open, n = fret number (absolute).
  // fingers: same order, 0 = no finger, 1 index, 2 middle, 3 ring, 4 pinky.
  // base: first fret shown in the diagram (1 for open chords).
  var CHORDS = [
    { id: 'c-major', name: 'C', fullEn: 'C major', fullBn: '\u09b8\u09bf \u09ae\u09c7\u099c\u09b0', cat: 'major',
      frets: ['x', 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0], base: 1, barre: false,
      tipEn: 'The first chord most learners learn. Keep the ring finger on the 5th string, 3rd fret.',
      tipBn: '\u09ac\u09c7\u09b6\u09bf\u09b0\u09ad\u09be\u0997 \u09b6\u09bf\u0995\u09cd\u09b7\u09be\u09b0\u09cd\u09a5\u09c0\u09b0 \u09b6\u09c7\u0996\u09be \u09aa\u09cd\u09b0\u09a5\u09ae \u0995\u09b0\u09cd\u09a1\u0964 \u0985\u09a8\u09be\u09ae\u09bf\u0995\u09be \u09eb\u09ae \u09a4\u09be\u09b0\u09c7\u09b0 \u09e9\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u09b0\u09be\u0996\u09c1\u09a8\u0964' },
    { id: 'g-major', name: 'G', fullEn: 'G major', fullBn: '\u099c\u09bf \u09ae\u09c7\u099c\u09b0', cat: 'major',
      frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], base: 1, barre: false,
      tipEn: 'All six strings ring. The pinky (or ring) on the 1st string, 3rd fret is the usual stretch.',
      tipBn: '\u099b\u09af\u09bc\u099f\u09bf \u09a4\u09be\u09b0\u0987 \u09ac\u09be\u099c\u09c7\u0964 \u09e7\u09ae \u09a4\u09be\u09b0\u09c7\u09b0 \u09e9\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be (\u09ac\u09be \u0985\u09a8\u09be\u09ae\u09bf\u0995\u09be) \u09b0\u09be\u0996\u09be \u09b8\u09cd\u09ac\u09be\u09ad\u09be\u09ac\u09bf\u0995\u0964' },
    { id: 'd-major', name: 'D', fullEn: 'D major', fullBn: '\u09a1\u09bf \u09ae\u09c7\u099c\u09b0', cat: 'major',
      frets: ['x', 'x', 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2], base: 1, barre: false,
      tipEn: 'Only the bottom four strings. Mute the 5th and 6th strings with the thumb or by missing them.',
      tipBn: '\u09b6\u09c1\u09a7\u09c1 \u09a8\u09bf\u099a\u09c7\u09b0 \u099a\u09be\u09b0\u099f\u09bf \u09a4\u09be\u09b0\u0964 \u09eb\u09ae \u0993 \u09ec\u09b7\u09cd\u09a0 \u09a4\u09be\u09b0 \u09ac\u09c1\u09a1\u09bc\u09cb \u0986\u0999\u09c1\u09b2 \u09a6\u09bf\u09af\u09bc\u09c7 \u09ae\u09bf\u0989\u099f \u0995\u09b0\u09c1\u09a8 \u09ac\u09be \u098f\u09a1\u09bc\u09bf\u09af\u09bc\u09c7 \u09ac\u09be\u099c\u09be\u09a8\u0964' },
    { id: 'a-major', name: 'A', fullEn: 'A major', fullBn: '\u098f \u09ae\u09c7\u099c\u09b0', cat: 'major',
      frets: ['x', 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0], base: 1, barre: false,
      tipEn: 'Three fingers squeezed on one fret. Some players barre the 2nd fret with one finger instead.',
      tipBn: '\u098f\u0995\u0987 \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u09a4\u09bf\u09a8 \u0986\u0999\u09c1\u09b2\u0964 \u0995\u09c7\u0989 \u0995\u09c7\u0989 \u098f\u0995 \u0986\u0999\u09c1\u09b2 \u09a6\u09bf\u09af\u09bc\u09c7 \u09e8\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f \u09ac\u09cd\u09af\u09be\u09b0 \u0995\u09b0\u09c7 \u09ac\u09be\u099c\u09be\u09a8\u0964' },
    { id: 'e-major', name: 'E', fullEn: 'E major', fullBn: '\u0987 \u09ae\u09c7\u099c\u09b0', cat: 'major',
      frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0], base: 1, barre: false,
      tipEn: 'All six strings, three fingers. The classic shape behind countless riffs.',
      tipBn: '\u099b\u09af\u09bc\u099f\u09bf \u09a4\u09be\u09b0, \u09a4\u09bf\u09a8 \u0986\u0999\u09c1\u09b2\u0964 \u0985\u09b8\u0982\u0996\u09cd\u09af \u09b0\u09bf\u09ab\u09c7\u09b0 \u09aa\u09c7\u099b\u09a8\u09c7\u09b0 \u0995\u09cd\u09b2\u09be\u09b8\u09bf\u0995 \u09b6\u09c7\u09aa\u0964' },
    { id: 'f-major', name: 'F', fullEn: 'F major', fullBn: '\u098f\u09ab \u09ae\u09c7\u099c\u09b0', cat: 'major',
      frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], base: 1, barre: true,
      tipEn: 'The famous hard first barre. The index finger bars the 1st fret; keep it close to the fret wire.',
      tipBn: '\u09ac\u09bf\u0996\u09cd\u09af\u09be\u09a4 \u0995\u09a0\u09bf\u09a8 \u09aa\u09cd\u09b0\u09a5\u09ae \u09ac\u09cd\u09af\u09be\u09b0\u0964 \u09a4\u09b0\u09cd\u099c\u09a8\u09c0 \u09e7\u09ae \u09ab\u09cd\u09b0\u09c7\u099f \u09ac\u09cd\u09af\u09be\u09b0 \u0995\u09b0\u09c7; \u09ab\u09cd\u09b0\u09c7\u099f\u09c7\u09b0 \u09a4\u09be\u09b0\u09c7\u09b0 \u0995\u09be\u099b\u09be\u0995\u09be\u099b\u09bf \u09b0\u09be\u0996\u09c1\u09a8\u0964' },
    { id: 'a-minor', name: 'Am', fullEn: 'A minor', fullBn: '\u098f \u09ae\u09be\u0987\u09a8\u09b0', cat: 'minor',
      frets: ['x', 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0], base: 1, barre: false,
      tipEn: 'Same shape as E major moved across one string \u2014 the easiest minor chord.',
      tipBn: '\u0987 \u09ae\u09c7\u099c\u09b0\u09c7\u09b0 \u09b6\u09c7\u09aa \u098f\u0995 \u09a4\u09be\u09b0 \u09b8\u09b0\u09be\u09a8\u09cb \u2014 \u09b8\u09ac\u099a\u09c7\u09af\u09bc\u09c7 \u09b8\u09b9\u099c \u09ae\u09be\u0987\u09a8\u09b0 \u0995\u09b0\u09cd\u09a1\u0964' },
    { id: 'e-minor', name: 'Em', fullEn: 'E minor', fullBn: '\u0987 \u09ae\u09be\u0987\u09a8\u09b0', cat: 'minor',
      frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0], base: 1, barre: false,
      tipEn: 'Two fingers only. Lift one finger off E major and you have Em.',
      tipBn: '\u09ae\u09be\u09a4\u09cd\u09b0 \u09a6\u09c1\u0987 \u0986\u0999\u09c1\u09b2\u0964 \u0987 \u09ae\u09c7\u099c\u09b0 \u09a5\u09c7\u0995\u09c7 \u098f\u0995 \u0986\u0999\u09c1\u09b2 \u09a4\u09c1\u09b2\u09b2\u09c7\u0987 \u0987 \u09ae\u09be\u0987\u09a8\u09b0\u0964' },
    { id: 'd-minor', name: 'Dm', fullEn: 'D minor', fullBn: '\u09a1\u09bf \u09ae\u09be\u0987\u09a8\u09b0', cat: 'minor',
      frets: ['x', 'x', 0, 2, 3, 1], fingers: [0, 0, 0, 1, 3, 2], base: 1, barre: false,
      tipEn: 'Like D major, but the 1st string drops to the 1st fret. Sad, soft sound.',
      tipBn: '\u09a1\u09bf \u09ae\u09c7\u099c\u09b0\u09c7\u09b0 \u09ae\u09a4\u09cb, \u09a4\u09ac\u09c7 \u09e7\u09ae \u09a4\u09be\u09b0 \u09e7\u09ae \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u09a8\u09be\u09ae\u09c7\u0964 \u09ac\u09bf\u09b7\u09a3\u09cd\u09a3, \u09a8\u09b0\u09ae \u09b8\u09c1\u09b0\u0964' },
    { id: 'b-minor', name: 'Bm', fullEn: 'B minor', fullBn: '\u09ac\u09bf \u09ae\u09be\u0987\u09a8\u09b0', cat: 'minor',
      frets: ['x', 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], base: 2, barre: true,
      tipEn: 'Barre at the 2nd fret. The Am shape moved up two frets with a barre.',
      tipBn: '\u09e8\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u09ac\u09cd\u09af\u09be\u09b0\u0964 \u098f \u09ae\u09be\u0987\u09a8\u09b0\u09c7\u09b0 \u09b6\u09c7\u09aa \u09a6\u09c1\u0987 \u09ab\u09cd\u09b0\u09c7\u099f \u0989\u09aa\u09b0\u09c7, \u09ac\u09cd\u09af\u09be\u09b0 \u09b8\u09b9\u0964' },
    { id: 'f-sharp-minor', name: 'F#m', fullEn: 'F# minor', fullBn: '\u098f\u09ab \u09b6\u09be\u09b0\u09cd\u09aa \u09ae\u09be\u0987\u09a8\u09b0', cat: 'minor',
      frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], base: 2, barre: true,
      tipEn: 'Full barre at the 2nd fret \u2014 the Em shape with an index-finger barre.',
      tipBn: '\u09e8\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u09aa\u09c1\u09b0\u09cb \u09ac\u09cd\u09af\u09be\u09b0 \u2014 \u09a4\u09b0\u09cd\u099c\u09a8\u09c0\u09b0 \u09ac\u09cd\u09af\u09be\u09b0 \u09b8\u09b9 \u0987 \u09ae\u09be\u0987\u09a8\u09b0\u09c7\u09b0 \u09b6\u09c7\u09aa\u0964' },
    { id: 'c-minor', name: 'Cm', fullEn: 'C minor', fullBn: '\u09b8\u09bf \u09ae\u09be\u0987\u09a8\u09b0', cat: 'minor',
      frets: ['x', 3, 5, 5, 4, 3], fingers: [0, 1, 3, 4, 2, 1], base: 3, barre: true,
      tipEn: 'Barre at the 3rd fret. The Am shape moved up three frets with a barre.',
      tipBn: '\u09e9\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u09ac\u09cd\u09af\u09be\u09b0\u0964 \u098f \u09ae\u09be\u0987\u09a8\u09b0\u09c7\u09b0 \u09b6\u09c7\u09aa \u09a4\u09bf\u09a8 \u09ab\u09cd\u09b0\u09c7\u099f \u0989\u09aa\u09b0\u09c7, \u09ac\u09cd\u09af\u09be\u09b0 \u09b8\u09b9\u0964' },
    { id: 'g7', name: 'G7', fullEn: 'G dominant 7th', fullBn: '\u099c\u09bf \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'seventh',
      frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1], base: 1, barre: false,
      tipEn: 'G major with the 1st string on the 1st fret \u2014 one finger changes the whole colour.',
      tipBn: '\u099c\u09bf \u09ae\u09c7\u099c\u09b0, \u09b6\u09c1\u09a7\u09c1 \u09e7\u09ae \u09a4\u09be\u09b0 \u09e7\u09ae \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u2014 \u098f\u0995 \u0986\u0999\u09c1\u09b2\u09c7\u0987 \u09aa\u09c1\u09b0\u09cb \u09b0\u0982 \u09ac\u09a6\u09b2\u09c7 \u09af\u09be\u09af\u09bc\u0964' },
    { id: 'c7', name: 'C7', fullEn: 'C dominant 7th', fullBn: '\u09b8\u09bf \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'seventh',
      frets: ['x', 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0], base: 1, barre: false,
      tipEn: 'C major plus the pinky on the 3rd string, 3rd fret. A blues staple.',
      tipBn: '\u09b8\u09bf \u09ae\u09c7\u099c\u09b0 \u09b8\u09be\u09a5\u09c7 \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be \u09e9\u09af\u09bc \u09a4\u09be\u09b0\u09c7\u09b0 \u09e9\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7\u0964 \u09ac\u09cd\u09b2\u09c1\u099c\u09c7\u09b0 \u09aa\u09cd\u09b0\u09bf\u09af\u09bc \u0995\u09b0\u09cd\u09a1\u0964' },
    { id: 'd7', name: 'D7', fullEn: 'D dominant 7th', fullBn: '\u09a1\u09bf \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'seventh',
      frets: ['x', 'x', 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3], base: 1, barre: false,
      tipEn: 'D major with the 2nd string on the 1st fret. Two fingers swap places from D.',
      tipBn: '\u09a1\u09bf \u09ae\u09c7\u099c\u09b0, \u09e8\u09af\u09bc \u09a4\u09be\u09b0 \u09e7\u09ae \u09ab\u09cd\u09b0\u09c7\u099f\u09c7\u0964 \u09a1\u09bf \u09a5\u09c7\u0995\u09c7 \u09a6\u09c1\u0987 \u0986\u0999\u09c1\u09b2 \u099c\u09be\u09af\u09bc\u0997\u09be \u09ac\u09a6\u09b2\u09be\u09af\u09bc\u0964' },
    { id: 'e7', name: 'E7', fullEn: 'E dominant 7th', fullBn: '\u0987 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'seventh',
      frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0], base: 1, barre: false,
      tipEn: 'E major with the ring finger lifted. Two fingers, big blues sound.',
      tipBn: '\u0987 \u09ae\u09c7\u099c\u09b0 \u09a5\u09c7\u0995\u09c7 \u0985\u09a8\u09be\u09ae\u09bf\u0995\u09be \u09a4\u09c1\u09b2\u09b2\u09c7\u0987 \u09b9\u09af\u09bc\u0964 \u09a6\u09c1\u0987 \u0986\u0999\u09c1\u09b2, \u09ac\u09a1\u09bc \u09ac\u09cd\u09b2\u09c1\u099c \u09b8\u09c1\u09b0\u0964' },
    { id: 'a7', name: 'A7', fullEn: 'A dominant 7th', fullBn: '\u098f \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'seventh',
      frets: ['x', 0, 2, 0, 2, 0], fingers: [0, 0, 1, 0, 2, 0], base: 1, barre: false,
      tipEn: 'A major with the 3rd string open. Two fingers only.',
      tipBn: '\u098f \u09ae\u09c7\u099c\u09b0, \u09e9\u09af\u09bc \u09a4\u09be\u09b0 \u0996\u09cb\u09b2\u09be\u0964 \u09ae\u09be\u09a4\u09cd\u09b0 \u09a6\u09c1\u0987 \u0986\u0999\u09c1\u09b2\u0964' },
    { id: 'b7', name: 'B7', fullEn: 'B dominant 7th', fullBn: '\u09ac\u09bf \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'seventh',
      frets: ['x', 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4], base: 1, barre: false,
      tipEn: 'Four fingers, no barre. The 1st string 2nd fret with the pinky finishes it.',
      tipBn: '\u099a\u09be\u09b0 \u0986\u0999\u09c1\u09b2, \u09ac\u09cd\u09af\u09be\u09b0 \u09a8\u09c7\u0987\u0964 \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be \u09a6\u09bf\u09af\u09bc\u09c7 \u09e7\u09ae \u09a4\u09be\u09b0\u09c7\u09b0 \u09e8\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f \u09b6\u09c7\u09b7 \u0995\u09b0\u09c1\u09a8\u0964' },
    { id: 'em7', name: 'Em7', fullEn: 'E minor 7th', fullBn: '\u0987 \u09ae\u09be\u0987\u09a8\u09b0 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'minor7',
      frets: [0, 2, 0, 0, 0, 0], fingers: [0, 2, 0, 0, 0, 0], base: 1, barre: false,
      tipEn: 'One finger. The easiest 7th chord there is \u2014 a dreamy, open sound.',
      tipBn: '\u098f\u0995 \u0986\u0999\u09c1\u09b2\u0964 \u09b8\u09ac\u099a\u09c7\u09af\u09bc\u09c7 \u09b8\u09b9\u099c \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5 \u0995\u09b0\u09cd\u09a1 \u2014 \u09b8\u09cd\u09ac\u09aa\u09cd\u09a8\u09bf\u09b2, \u0996\u09cb\u09b2\u09be \u09b8\u09c1\u09b0\u0964' },
    { id: 'am7', name: 'Am7', fullEn: 'A minor 7th', fullBn: '\u098f \u09ae\u09be\u0987\u09a8\u09b0 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'minor7',
      frets: ['x', 0, 2, 0, 1, 0], fingers: [0, 0, 2, 0, 1, 0], base: 1, barre: false,
      tipEn: 'Am with the 3rd string open. Two fingers, warm and jazzy.',
      tipBn: '\u098f \u09ae\u09be\u0987\u09a8\u09b0, \u09e9\u09af\u09bc \u09a4\u09be\u09b0 \u0996\u09cb\u09b2\u09be\u0964 \u09a6\u09c1\u0987 \u0986\u0999\u09c1\u09b2, \u0989\u09b7\u09cd\u09a3 \u099c\u09cd\u09af\u09be\u099c\u09bf \u09b8\u09c1\u09b0\u0964' },
    { id: 'dm7', name: 'Dm7', fullEn: 'D minor 7th', fullBn: '\u09a1\u09bf \u09ae\u09be\u0987\u09a8\u09b0 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'minor7',
      frets: ['x', 'x', 0, 2, 1, 1], fingers: [0, 0, 0, 2, 1, 1], base: 1, barre: false,
      tipEn: 'Dm with the 1st string on the 1st fret too \u2014 the index finger covers two strings.',
      tipBn: '\u09a1\u09bf \u09ae\u09be\u0987\u09a8\u09b0, \u09e7\u09ae \u09a4\u09be\u09b0\u0993 \u09e7\u09ae \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u2014 \u09a4\u09b0\u09cd\u099c\u09a8\u09c0 \u09a6\u09c1\u0987 \u09a4\u09be\u09b0 \u09a2\u09be\u0995\u09c7\u0964' },
    { id: 'bm7', name: 'Bm7', fullEn: 'B minor 7th', fullBn: '\u09ac\u09bf \u09ae\u09be\u0987\u09a8\u09b0 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'minor7',
      frets: ['x', 2, 4, 2, 3, 2], fingers: [0, 1, 3, 2, 4, 1], base: 2, barre: true,
      tipEn: 'Barre at the 2nd fret. The Am7 shape moved up two frets with a barre.',
      tipBn: '\u09e8\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7 \u09ac\u09cd\u09af\u09be\u09b0\u0964 \u098f \u09ae\u09be\u0987\u09a8\u09b0 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5\u09c7\u09b0 \u09b6\u09c7\u09aa \u09a6\u09c1\u0987 \u09ab\u09cd\u09b0\u09c7\u099f \u0989\u09aa\u09b0\u09c7, \u09ac\u09cd\u09af\u09be\u09b0 \u09b8\u09b9\u0964' },
    { id: 'cmaj7', name: 'Cmaj7', fullEn: 'C major 7th', fullBn: '\u09b8\u09bf \u09ae\u09c7\u099c\u09b0 \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5', cat: 'colour',
      frets: ['x', 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0], base: 1, barre: false,
      tipEn: 'C major with the 2nd string open. Two fingers, soft and dreamy.',
      tipBn: '\u09b8\u09bf \u09ae\u09c7\u099c\u09b0, \u09e8\u09af\u09bc \u09a4\u09be\u09b0 \u0996\u09cb\u09b2\u09be\u0964 \u09a6\u09c1\u0987 \u0986\u0999\u09c1\u09b2, \u09a8\u09b0\u09ae \u09b8\u09cd\u09ac\u09aa\u09cd\u09a8\u09bf\u09b2 \u09b8\u09c1\u09b0\u0964' },
    { id: 'cadd9', name: 'Cadd9', fullEn: 'C add 9', fullBn: '\u09b8\u09bf \u0985\u09cd\u09af\u09be\u09a1 \u09a8\u09be\u0987\u09a8', cat: 'colour',
      frets: ['x', 3, 2, 0, 3, 0], fingers: [0, 3, 2, 0, 4, 0], base: 1, barre: false,
      tipEn: 'C major with the pinky on the 2nd string, 3rd fret. The pop-ballad favourite.',
      tipBn: '\u09b8\u09bf \u09ae\u09c7\u099c\u09b0, \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be \u09e8\u09af\u09bc \u09a4\u09be\u09b0\u09c7\u09b0 \u09e9\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7\u0964 \u09aa\u09aa \u09ac\u09cd\u09af\u09be\u09b2\u09be\u09a1\u09c7\u09b0 \u09aa\u09cd\u09b0\u09bf\u09af\u09bc \u0995\u09b0\u09cd\u09a1\u0964' },
    { id: 'asus4', name: 'Asus4', fullEn: 'A suspended 4th', fullBn: '\u098f \u09b8\u09be\u09b8\u09aa\u09c7\u09a8\u09cd\u09a1\u09c7\u09a1 \u09ab\u09cb\u09b0\u09cd\u09a5', cat: 'colour',
      frets: ['x', 0, 2, 2, 3, 0], fingers: [0, 0, 1, 2, 3, 0], base: 1, barre: false,
      tipEn: 'A major with the pinky on the 2nd string, 3rd fret. Lift the pinky and you are back on A.',
      tipBn: '\u098f \u09ae\u09c7\u099c\u09b0, \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be \u09e8\u09af\u09bc \u09a4\u09be\u09b0\u09c7\u09b0 \u09e9\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7\u0964 \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be \u09a4\u09c1\u09b2\u09b2\u09c7\u0987 \u0986\u09ac\u09be\u09b0 \u098f\u0964' },
    { id: 'dsus4', name: 'Dsus4', fullEn: 'D suspended 4th', fullBn: '\u09a1\u09bf \u09b8\u09be\u09b8\u09aa\u09c7\u09a8\u09cd\u09a1\u09c7\u09a1 \u09ab\u09cb\u09b0\u09cd\u09a5', cat: 'colour',
      frets: ['x', 'x', 0, 2, 3, 3], fingers: [0, 0, 0, 1, 3, 4], base: 1, barre: false,
      tipEn: 'D major with the pinky on the 1st string, 3rd fret. Lift the pinky and you are back on D.',
      tipBn: '\u09a1\u09bf \u09ae\u09c7\u099c\u09b0, \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be \u09e7\u09ae \u09a4\u09be\u09b0\u09c7\u09b0 \u09e9\u09af\u09bc \u09ab\u09cd\u09b0\u09c7\u099f\u09c7\u0964 \u0995\u09a8\u09bf\u09b7\u09cd\u09a0\u09be \u09a4\u09c1\u09b2\u09b2\u09c7\u0987 \u0986\u09ac\u09be\u09b0 \u09a1\u09bf\u0964' },
    { id: 'asus2', name: 'Asus2', fullEn: 'A suspended 2nd', fullBn: '\u098f \u09b8\u09be\u09b8\u09aa\u09c7\u09a8\u09cd\u09a1\u09c7\u09a1 \u09b8\u09c7\u0995\u09c7\u09a8\u09cd\u09a1', cat: 'colour',
      frets: ['x', 0, 2, 2, 0, 0], fingers: [0, 0, 1, 2, 0, 0], base: 1, barre: false,
      tipEn: 'A major with the 2nd string open. Two fingers, airy and open.',
      tipBn: '\u098f \u09ae\u09c7\u099c\u09b0, \u09e8\u09af\u09bc \u09a4\u09be\u09b0 \u0996\u09cb\u09b2\u09be\u0964 \u09a6\u09c1\u0987 \u0986\u0999\u09c1\u09b2, \u09b9\u09be\u09b2\u0995\u09be \u0996\u09cb\u09b2\u09be \u09b8\u09c1\u09b0\u0964' },
    { id: 'dsus2', name: 'Dsus2', fullEn: 'D suspended 2nd', fullBn: '\u09a1\u09bf \u09b8\u09be\u09b8\u09aa\u09c7\u09a8\u09cd\u09a1\u09c7\u09a1 \u09b8\u09c7\u0995\u09c7\u09a8\u09cd\u09a1', cat: 'colour',
      frets: ['x', 'x', 0, 2, 3, 0], fingers: [0, 0, 0, 1, 3, 0], base: 1, barre: false,
      tipEn: 'D major with the 1st string open. Three fingers, bright and ringing.',
      tipBn: '\u09a1\u09bf \u09ae\u09c7\u099c\u09b0, \u09e7\u09ae \u09a4\u09be\u09b0 \u0996\u09cb\u09b2\u09be\u0964 \u09a4\u09bf\u09a8 \u0986\u0999\u09c1\u09b2, \u0989\u099c\u09cd\u099c\u09cd\u09ac\u09b2 \u099d\u0982\u0995\u09be\u09b0\u0964' }
  ];

  var PRESETS = [
    { id: 'pop', nameEn: 'Pop \u2014 I\u2013V\u2013vi\u2013IV', nameBn: '\u09aa\u09aa \u2014 I\u2013V\u2013vi\u2013IV', chords: ['c-major', 'g-major', 'a-minor', 'f-major'],
      descEn: 'The four-chord song: most pop songs ever written use these four in this order.',
      descBn: '\u099a\u09be\u09b0 \u0995\u09b0\u09cd\u09a1\u09c7\u09b0 \u0997\u09be\u09a8: \u09ac\u09c7\u09b6\u09bf\u09b0\u09ad\u09be\u0997 \u09aa\u09aa \u0997\u09be\u09a8 \u098f\u0987 \u099a\u09be\u09b0\u099f\u09bf \u0995\u09b0\u09cd\u09a1 \u098f\u0987 \u0995\u09cd\u09b0\u09ae\u09c7 \u09ac\u09cd\u09af\u09ac\u09b9\u09be\u09b0 \u0995\u09b0\u09c7\u0964' },
    { id: 'sad', nameEn: 'Sad \u2014 vi\u2013IV\u2013I\u2013V', nameBn: '\u09ac\u09bf\u09b7\u09a3\u09cd\u09a3 \u2014 vi\u2013IV\u2013I\u2013V', chords: ['a-minor', 'f-major', 'c-major', 'g-major'],
      descEn: 'Start on the minor chord: instant heartbreak ballad mood.',
      descBn: '\u09ae\u09be\u0987\u09a8\u09b0 \u0995\u09b0\u09cd\u09a1 \u09a6\u09bf\u09af\u09bc\u09c7 \u09b6\u09c1\u09b0\u09c1: \u09ae\u09c1\u09b9\u09c2\u09b0\u09cd\u09a4\u09c7\u0987 \u09ac\u09bf\u09b7\u09a3\u09cd\u09a3 \u09ac\u09cd\u09af\u09be\u09b2\u09be\u09a1\u09c7\u09b0 \u0986\u09ac\u09b9\u0964' },
    { id: 'blues', nameEn: 'Blues turn \u2014 I7\u2013IV7\u2013V7', nameBn: '\u09ac\u09cd\u09b2\u09c1\u099c \u2014 I7\u2013IV7\u2013V7', chords: ['e7', 'a7', 'b7', 'e7'],
      descEn: 'Three dominant 7ths: the backbone of a 12-bar blues in E.',
      descBn: '\u09a4\u09bf\u09a8\u099f\u09bf \u09a1\u09ae\u09bf\u09a8\u09cd\u09af\u09be\u09a8\u09cd\u099f \u09b8\u09c7\u09ad\u09c7\u09a8\u09cd\u09a5: \u0987-\u09a4\u09c7 \u09e7\u09e8-\u09ac\u09be\u09b0 \u09ac\u09cd\u09b2\u09c1\u099c\u09c7\u09b0 \u09ae\u09c7\u09b0\u09c1\u09a6\u09a3\u09cd\u09a1\u0964' },
    { id: 'folk', nameEn: 'Folk \u2014 I\u2013V\u2013IV\u2013V', nameBn: '\u09ab\u09cb\u0995 \u2014 I\u2013V\u2013IV\u2013V', chords: ['g-major', 'd-major', 'c-major', 'd-major'],
      descEn: 'Strum-friendly folk and country movement in G.',
      descBn: '\u099c\u09bf-\u09a4\u09c7 \u09b8\u09cd\u099f\u09cd\u09b0\u09be\u09ae-\u09ac\u09be\u09a8\u09cd\u09a7\u09ac \u09ab\u09cb\u0995 \u0993 \u0995\u09be\u09a8\u09cd\u099f\u09cd\u09b0\u09bf \u099a\u09b2\u09a8\u0964' }
  ];

  // ---- Pure helpers (also used by the unit tests) ----
  function noteName(midi) { return NOTE_NAMES[((midi % 12) + 12) % 12]; }
  function freqAt(stringIdx, fret) { return TUNING[stringIdx].freq * Math.pow(2, fret / 12); }

  // Sounding note names for a chord (muted strings skipped), low -> high.
  function chordNotes(chord) {
    var out = [];
    for (var i = 0; i < 6; i++) {
      var f = chord.frets[i];
      if (f === 'x') continue;
      out.push(noteName(TUNING[i].midi + f));
    }
    return out;
  }
  // Unique sounding note names (the chord tones), low -> high first-seen order.
  function chordTones(chord) {
    var seen = [], notes = chordNotes(chord);
    for (var i = 0; i < notes.length; i++) {
      if (seen.indexOf(notes[i]) === -1) seen.push(notes[i]);
    }
    return seen;
  }
  // Sounding frequencies, low -> high (for the Web Audio strum).
  function chordFreqs(chord) {
    var out = [];
    for (var i = 0; i < 6; i++) {
      var f = chord.frets[i];
      if (f === 'x') continue;
      out.push(freqAt(i, f));
    }
    return out;
  }
  function chordById(id) {
    for (var i = 0; i < CHORDS.length; i++) if (CHORDS[i].id === id) return CHORDS[i];
    return null;
  }
  function validChordId(id) { return chordById(id) !== null; }
  function catById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return null;
  }
  function bnDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) { return BN_DIGITS[+d]; });
  }
  function fmtNum(n, lang) { return lang === 'bn' ? bnDigits(n) : String(n); }

  // Structural validation of one chord record.
  function isValidChord(c) {
    if (!c || typeof c.id !== 'string' || !c.id) return false;
    if (typeof c.name !== 'string' || !c.name) return false;
    if (!catById(c.cat)) return false;
    if (!Array.isArray(c.frets) || c.frets.length !== 6) return false;
    if (!Array.isArray(c.fingers) || c.fingers.length !== 6) return false;
    for (var i = 0; i < 6; i++) {
      var f = c.frets[i], g = c.fingers[i];
      if (f !== 'x' && !(typeof f === 'number' && f >= 0 && f <= 7)) return false;
      if (!(typeof g === 'number' && g >= 0 && g <= 4)) return false;
      if (f === 'x' && g !== 0) return false; // muted string has no finger
      if (typeof f === 'number' && f > 0 && g === 0) return false; // fretted string needs a finger
      if (f === 0 && g !== 0) return false; // open string has no finger
    }
    if (!(typeof c.base === 'number' && c.base >= 1 && c.base <= 3)) return false;
    // Frets must sit inside the 5-fret window shown (base .. base+4).
    for (var j = 0; j < 6; j++) {
      var fj = c.frets[j];
      if (typeof fj === 'number' && fj > 0 && (fj < c.base || fj > c.base + 4)) return false;
    }
    if (typeof c.barre !== 'boolean') return false;
    return true;
  }

  // SVG fretboard diagram for a chord. Pure string output, no DOM.
  // scale: px per fret cell (diagram is 6 strings x 5 frets).
  function chordDiagramSVG(chord, scale) {
    scale = scale || 22;
    // Extra left room when a base-fret label is shown, so the barre bar
    // never paints over the "2fr"/"3fr" text.
    var pad = chord.base > 1 ? 26 : 16, top = 22;
    var w = pad * 2 + 5 * scale, h = top + 5 * scale + 6;
    var s = [];
    s.push('<svg viewBox="0 0 ' + w + ' ' + h + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + chord.name + ' chord diagram">');
    if (chord.base > 1) {
      s.push('<text x="2" y="' + (top + scale / 2 + 4) + '" font-size="11" fill="#6b4f2a">' + chord.base + 'fr</text>');
    }
    // Muted / open markers above the nut.
    for (var i = 0; i < 6; i++) {
      var x = pad + i * scale;
      var f = chord.frets[i];
      if (f === 'x') s.push('<text x="' + x + '" y="12" font-size="12" text-anchor="middle" fill="#8a2f2f">\u00d7</text>');
      else if (f === 0) s.push('<circle cx="' + x + '" cy="8" r="4" fill="none" stroke="#3d2b1f" stroke-width="1.5"/>');
    }
    // Nut (thick when base fret is 1) + frets.
    s.push('<rect x="' + (pad - 2) + '" y="' + top + '" width="' + (5 * scale + 4) + '" height="' + (chord.base === 1 ? 4 : 1.5) + '" fill="#3d2b1f"/>');
    for (var fr = 1; fr <= 5; fr++) {
      var y = top + fr * scale;
      s.push('<line x1="' + (pad - 2) + '" y1="' + y + '" x2="' + (pad + 5 * scale + 2) + '" y2="' + y + '" stroke="#c9b18c" stroke-width="1"/>');
    }
    // Strings.
    for (var st = 0; st < 6; st++) {
      var sx = pad + st * scale;
      s.push('<line x1="' + sx + '" y1="' + top + '" x2="' + sx + '" y2="' + (top + 5 * scale) + '" stroke="#8a6f4d" stroke-width="1.2"/>');
    }
    // Finger dots (+ barre bar for the barre fret).
    var barreFret = -1;
    if (chord.barre) {
      for (var b = 0; b < 6; b++) {
        if (typeof chord.frets[b] === 'number' && chord.frets[b] === chord.base && chord.fingers[b] === 1) { barreFret = chord.base; break; }
      }
    }
    if (barreFret > 0) {
      var by = top + (barreFret - chord.base + 0.5) * scale;
      var first = -1, last = -1;
      for (var q = 0; q < 6; q++) {
        if (typeof chord.frets[q] === 'number' && chord.frets[q] === barreFret) { if (first < 0) first = q; last = q; }
      }
      if (first >= 0 && last > first) {
        s.push('<rect x="' + (pad + first * scale - 9) + '" y="' + (by - 9) + '" width="' + ((last - first) * scale + 18) + '" height="18" rx="9" fill="#b45309"/>');
        s.push('<text x="' + (pad + (first + last) * scale / 2) + '" y="' + (by + 4) + '" font-size="11" text-anchor="middle" fill="#fff">1</text>');
      }
    }
    for (var k = 0; k < 6; k++) {
      var fk = chord.frets[k];
      if (typeof fk !== 'number' || fk === 0) continue;
      if (barreFret > 0 && fk === barreFret && chord.fingers[k] === 1) continue; // covered by barre bar
      var cx = pad + k * scale;
      var cy = top + (fk - chord.base + 0.5) * scale;
      s.push('<circle cx="' + cx + '" cy="' + cy + '" r="9" fill="#b45309"/>');
      s.push('<text x="' + cx + '" y="' + (cy + 4) + '" font-size="11" text-anchor="middle" fill="#fff">' + chord.fingers[k] + '</text>');
    }
    s.push('</svg>');
    return s.join('');
  }

  // Quiz: pick `count` chords, 4 name options each (correct + 3 others).
  // randFn defaults to Math.random; tests pass a deterministic one.
  function buildQuiz(count, randFn) {
    var rand = randFn || Math.random;
    var pool = CHORDS.slice();
    var questions = [];
    for (var n = 0; n < count && pool.length > 0; n++) {
      var qi = Math.floor(rand() * pool.length);
      var chord = pool.splice(qi, 1)[0];
      var others = CHORDS.filter(function (c) { return c.id !== chord.id; });
      var opts = [chord.name];
      while (opts.length < 4 && others.length > 0) {
        var oi = Math.floor(rand() * others.length);
        var oc = others.splice(oi, 1)[0];
        if (opts.indexOf(oc.name) === -1) opts.push(oc.name);
      }
      // Fisher-Yates shuffle of the 4 options.
      for (var i = opts.length - 1; i > 0; i--) {
        var j = Math.floor(rand() * (i + 1));
        var t = opts[i]; opts[i] = opts[j]; opts[j] = t;
      }
      questions.push({ chordId: chord.id, options: opts, answer: chord.name });
    }
    return questions;
  }

  function scoreQuiz(questions, answers) {
    var score = 0;
    for (var i = 0; i < questions.length; i++) {
      if (answers[i] === questions[i].answer) score++;
    }
    return score;
  }

  // Strict backup validation: shape + version + only known chord ids.
  function validateBackup(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    if (obj.app !== 'guitar-chords-bd' || obj.v !== 1) return false;
    if (!Array.isArray(obj.favourites) || !Array.isArray(obj.progressions)) return false;
    for (var i = 0; i < obj.favourites.length; i++) if (!validChordId(obj.favourites[i])) return false;
    for (var j = 0; j < obj.progressions.length; j++) {
      var p = obj.progressions[j];
      if (!p || typeof p.name !== 'string' || !p.name || p.name.length > 40) return false;
      if (!Array.isArray(p.chords) || p.chords.length < 1 || p.chords.length > 8) return false;
      for (var k = 0; k < p.chords.length; k++) if (!validChordId(p.chords[k])) return false;
    }
    if (typeof obj.bestQuiz !== 'number' || obj.bestQuiz < 0 || obj.bestQuiz > 10) return false;
    return true;
  }

  // Real calendar date validation (YYYY-MM-DD, real day, not in the future).
  function validDateStr(s) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
    var y = +s.slice(0, 4), m = +s.slice(5, 7), d = +s.slice(8, 10);
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  }

  var api = {
    TUNING: TUNING, NOTE_NAMES: NOTE_NAMES, CATEGORIES: CATEGORIES,
    CHORDS: CHORDS, PRESETS: PRESETS,
    noteName: noteName, freqAt: freqAt, chordNotes: chordNotes,
    chordTones: chordTones, chordFreqs: chordFreqs, chordById: chordById,
    validChordId: validChordId, catById: catById, bnDigits: bnDigits,
    fmtNum: fmtNum, isValidChord: isValidChord, chordDiagramSVG: chordDiagramSVG,
    buildQuiz: buildQuiz, scoreQuiz: scoreQuiz, validateBackup: validateBackup,
    validDateStr: validDateStr
  };
  if (typeof window !== 'undefined') window.GuitarData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();

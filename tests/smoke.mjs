// Headless-Chrome smoke test for Guitar Chords BD.
// Drives the Playwright-cached headless_shell over CDP with Node's built-in
// WebSocket (no npm deps). Run from the project root:
//   node tests/smoke.mjs [1280|390]
// Exits 0 only if all pass.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell');
const PORT = 9262;
const WIDTH = parseInt(process.argv[2] || '1280', 10);
const HEIGHT = WIDTH <= 480 ? 844 : 800;
const URL = 'file://' + path.join(ROOT, 'index.html');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 15000, label = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await fn()) return true; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('timeout waiting for ' + label);
}

let chrome = null, ws = null;
try {
  chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    `--remote-debugging-port=${PORT}`, '--no-first-run', 'about:blank',
  ], { stdio: 'ignore' });
  await sleep(1500);
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      if (targets && targets.length) break;
    } catch { /* retry */ }
    await sleep(250);
  }
  if (!targets) throw new Error('DevTools endpoint never came up');

  const pageTarget = targets.find((t) => t.type === 'page');
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const netReqs = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.loadingFailed') {
      failedReqs.push(msg.params.errorText);
    }
    if (msg.method === 'Network.requestWillBeSent') {
      const u = msg.params.request.url || '';
      if (u.startsWith('http://') || u.startsWith('https://')) netReqs.push(u);
    }
  };
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 480 });
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'page load');
  await sleep(600);
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload');
  await sleep(600);

  console.log(`smoke @ ${WIDTH}x${HEIGHT}: ${URL}`);
  check('page title mentions Guitar Chords BD', (await evalJs('document.title')).includes('Guitar Chords BD'));
  check('h1 Guitar Chords BD', (await evalJs('document.querySelector("h1").textContent')).includes('Guitar Chords BD'));
  check('tagline mentions 28 essential chords', (await evalJs('document.querySelector(".tagline").textContent')).includes('28 essential chords'));
  check('stats show 28 chords / 5 categories / 4 presets / best quiz 0/10',
    (await evalJs('document.getElementById("statRow").textContent')).includes('28')
    && (await evalJs('document.getElementById("statRow").textContent')).includes('5')
    && (await evalJs('document.getElementById("statRow").textContent')).includes('4')
    && (await evalJs('document.getElementById("statRow").textContent')).includes('0/10'));
  check('4 tab buttons labelled (Chords/Progressions/Quiz/My Data)',
    (await evalJs('[...document.querySelectorAll(".tab")].map(b=>b.textContent).join("|")')).includes('Progressions')
    && (await evalJs('[...document.querySelectorAll(".tab")].map(b=>b.textContent).join("|")')).includes('Quiz'));
  check('export/import/erase buttons labelled',
    (await evalJs('document.getElementById("exportBtn").textContent')).length > 3
    && (await evalJs('document.getElementById("eraseBtn").textContent')).length > 3);
  check('no prompt()/alert()/confirm() in app code', (await evalJs(`!['prompt(','alert(','confirm('].some(s => document.documentElement.innerHTML.includes(s))`)) === true);
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests on load', failedReqs.length === 0, failedReqs.join(' | '));
  check('zero network requests on load', netReqs.length === 0, netReqs.join(' | '));

  // ---- Chords: 28 cards, search, category filter, detail, strum, favourite ----
  check('chord grid has 28 cards', (await evalJs('document.querySelectorAll("#chordGrid .chord-card").length')) === 28);
  check('count label says 28 chords', (await evalJs('document.getElementById("chordCount").textContent')).includes('28'));
  check('detail defaults to C major with diagram + notes C \u2013 E \u2013 G',
    (await evalJs('document.getElementById("detailName").textContent')).includes('C major')
    && (await evalJs('document.getElementById("detailDiagram").innerHTML')).includes('<svg')
    && (await evalJs('document.getElementById("detailNotes").textContent')).includes('C')
    && (await evalJs('document.getElementById("detailNotes").textContent')).includes('E')
    && (await evalJs('document.getElementById("detailNotes").textContent')).includes('G'));
  check('detail shows fingering x 3 2 0 1 0 + tip',
    (await evalJs('document.getElementById("detailFingering").textContent')).includes('3 2 0 1 0')
    && (await evalJs('document.getElementById("detailTip").textContent')).length > 10);
  await evalJs('document.getElementById("strumBtn").click()');
  await sleep(500);
  check('strum click causes no error', (await evalJs('window.__strumError')) === null, String(await evalJs('window.__strumError')));
  await evalJs('(() => { const s=document.getElementById("chordSearch"); s.value="bm"; s.dispatchEvent(new Event("input",{bubbles:true})); })()');
  await sleep(400);
  check('search "bm" shows 2 cards (Bm, Bm7)', (await evalJs('document.querySelectorAll("#chordGrid .chord-card").length')) === 2);
  await evalJs('(() => { const s=document.getElementById("chordSearch"); s.value=""; s.dispatchEvent(new Event("input",{bubbles:true})); })()');
  await sleep(400);
  await evalJs('(() => { document.getElementById("catFilter").value="minor"; document.getElementById("catFilter").dispatchEvent(new Event("change",{bubbles:true})); })()');
  await sleep(400);
  check('Minor filter shows 6 cards', (await evalJs('document.querySelectorAll("#chordGrid .chord-card").length')) === 6);
  await evalJs('(() => { document.getElementById("catFilter").value="all"; document.getElementById("catFilter").dispatchEvent(new Event("change",{bubbles:true})); })()');
  await sleep(400);
  await evalJs('document.querySelector("[data-id=b-minor]").click()');
  await sleep(400);
  check('click Bm card -> detail shows B minor, Barre chord, Base fret 2',
    (await evalJs('document.getElementById("detailName").textContent')).includes('B minor')
    && (await evalJs('document.getElementById("detailMeta").textContent')).includes('Barre chord')
    && (await evalJs('document.getElementById("detailMeta").textContent')).includes('Base fret 2'));
  await evalJs('document.getElementById("favBtn").click()');
  await sleep(400);
  check('favourite Bm -> button says Unfavourite', (await evalJs('document.getElementById("favBtn").textContent')).includes('Unfavourite'));
  await evalJs('document.getElementById("favOnly").click()');
  await sleep(400);
  check('favourites-only shows 1 card (Bm)', (await evalJs('document.querySelectorAll("#chordGrid .chord-card").length')) === 1);
  await evalJs('document.getElementById("favOnly").click()');
  await sleep(400);
  check('related chords shown for Bm', (await evalJs('document.querySelectorAll("#relatedList .chip").length')) > 0);
  check('footer names factory run #590', (await evalJs('document.querySelector("footer").textContent')).includes('#590'));

  // ---- Progressions: presets, builder, play, save ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="progressions").click()');
  await sleep(400);
  check('4 preset cards', (await evalJs('document.querySelectorAll("#presetList .preset-card").length')) === 4);
  check('presets include Pop I\u2013V\u2013vi\u2013IV + Blues turn',
    (await evalJs('document.getElementById("presetList").textContent')).includes('Pop')
    && (await evalJs('document.getElementById("presetList").textContent')).includes('Blues'));
  await evalJs('document.querySelector("[data-preset=pop]").click()');
  await sleep(400);
  check('load Pop preset -> builder has 4 chords (C G Am F)',
    (await evalJs('document.querySelectorAll("#builderList .builder-chord").length')) === 4
    && (await evalJs('document.getElementById("builderList").textContent')).includes('C')
    && (await evalJs('document.getElementById("builderList").textContent')).includes('Am'));
  await evalJs('document.getElementById("playProgBtn").click()');
  await waitFor(async () => (await evalJs('window.__progPlayed')) === true, 15000, 'progression playback');
  check('play progression finishes without error', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('strum still error-free after progression', (await evalJs('window.__strumError')) === null);
  await evalJs('(() => { document.getElementById("builderName").value="My test song"; document.getElementById("saveProgBtn").click(); })()');
  await sleep(400);
  check('save progression -> 1 saved row (My test song)',
    (await evalJs('document.querySelectorAll("#savedList .saved-row").length')) === 1
    && (await evalJs('document.getElementById("savedList").textContent')).includes('My test song'));
  await evalJs('document.getElementById("clearProgBtn").click()');
  await sleep(400);
  check('clear builder empties it', (await evalJs('document.querySelectorAll("#builderList .builder-chord").length')) === 0);
  await evalJs('document.querySelector("[data-load-saved]").click()');
  await sleep(400);
  check('load saved progression restores 4 chords', (await evalJs('document.querySelectorAll("#builderList .builder-chord").length')) === 4);

  // ---- Quiz: start, answer correctly, advance ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="quiz").click()');
  await sleep(300);
  await evalJs('document.getElementById("quizStartBtn").click()');
  await sleep(400);
  check('quiz shows 4 options', (await evalJs('document.querySelectorAll("#quizBox .opt").length')) === 4);
  check('quiz shows a diagram', (await evalJs('document.querySelector("#quizBox .quiz-diagram").innerHTML')).includes('<svg'));
  await evalJs(`(() => { const label = document.querySelector("#quizBox .quiz-diagram svg").getAttribute("aria-label"); const name = label.split(" ")[0]; [...document.querySelectorAll("#quizBox .opt")].find(b => b.textContent === name).click(); })()`);
  await sleep(400);
  const fb = await evalJs('document.getElementById("quizFeedback").textContent');
  check('correct answer shows Correct!', fb.includes('Correct!'), fb);
  check('score shows 1 / 10', (await evalJs('document.getElementById("quizScore").textContent')).includes('1 / 10'));
  await evalJs('document.getElementById("quizNextBtn").click()');
  await sleep(400);
  check('quiz advances to question 2', (await evalJs('document.getElementById("quizQ").textContent')).trim().startsWith('2.'));

  // ---- Data: import via hook, persistence, erase ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="data").click()');
  await sleep(300);
  const impOk = await evalJs(`window.__gc.importBackupText(JSON.stringify({app:"guitar-chords-bd",v:1,favourites:["g-major"],progressions:[],bestQuiz:3}))`);
  check('import valid backup returns true', impOk === true);
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="chords").click()');
  await sleep(400);
  await evalJs('document.getElementById("favOnly").click()');
  await sleep(400);
  check('imported favourite G major shows in favourites-only',
    (await evalJs('document.querySelectorAll("#chordGrid .chord-card").length')) === 1
    && (await evalJs('document.getElementById("chordGrid").textContent')).includes('G'));
  await evalJs('document.getElementById("favOnly").click()');
  await sleep(300);

  // ---- Persistence across reload ----
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 2');
  await sleep(600);
  check('best quiz 3 survives reload', (await evalJs('document.getElementById("statBest").textContent')).includes('3/10'));
  await evalJs('document.getElementById("favOnly").click()');
  await sleep(400);
  check('imported favourite survives reload', (await evalJs('document.querySelectorAll("#chordGrid .chord-card").length')) === 1);
  await evalJs('document.getElementById("favOnly").click()');
  await sleep(300);

  // ---- Erase-all (inline DELETE box, no prompt) ----
  await evalJs('[...document.querySelectorAll(".tab")].find(b=>b.dataset.tab==="data").click()');
  await sleep(300);
  await evalJs('(() => { document.getElementById("eraseInput").value="nope"; document.getElementById("eraseBtn").click(); })()');
  await sleep(500);
  check('wrong erase word does NOT erase (best quiz still 3/10)', (await evalJs('document.getElementById("statBest").textContent')).includes('3/10'));
  await evalJs('(() => { document.getElementById("eraseInput").value="DELETE"; document.getElementById("eraseBtn").click(); })()');
  await sleep(600);
  check('erase-all with DELETE clears favourites + best quiz',
    (await evalJs('(() => { const s = JSON.parse(localStorage.getItem("guitar-chords-bd-v1")); return s && s.favourites.length === 0 && s.bestQuiz === 0 && s.progressions.length === 0; })()')) === true);

  // ---- Bangla toggle ----
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 3');
  await sleep(600);
  await evalJs('document.getElementById("langBtn").click()');
  await sleep(500);
  const bnTag = await evalJs('document.querySelector(".tagline").textContent');
  check('BN toggle shows Bengali tagline', bnTag.includes('\u09e8\u09ee\u099f\u09bf'), bnTag);
  const bnStat = await evalJs('document.getElementById("statChords").textContent');
  check('BN stats show Bengali digits', /[\u09e6-\u09ef]/.test(bnStat), bnStat);
  check('BN toggle button now says English', (await evalJs('document.getElementById("langBtn").textContent')) === 'English');
  await evalJs('document.getElementById("langBtn").click()');
  await sleep(500);

  // ---- Layout ----
  check('no horizontal overflow', (await evalJs('document.documentElement.scrollWidth <= window.innerWidth')) === true,
    'scrollWidth=' + (await evalJs('document.documentElement.scrollWidth')) + ' innerWidth=' + WIDTH);
  check('no console errors at end', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests at end', failedReqs.length === 0, failedReqs.join(' | '));
  check('zero network requests at end', netReqs.length === 0, netReqs.join(' | '));
} catch (err) {
  console.error('SMOKE ERROR:', err.message);
  fail++;
} finally {
  try { if (ws) ws.close(); } catch { /* ignore */ }
  try { if (chrome) chrome.kill(); } catch { /* ignore */ }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

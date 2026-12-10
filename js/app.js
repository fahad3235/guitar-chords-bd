// Guitar Chords BD \u2014 app logic. Plain JS, no dependencies, no network.
// State lives in localStorage under KEY; everything else is derived.
(function () {
  'use strict';
  var D = window.GuitarData;
  var KEY = 'guitar-chords-bd-v1';
  var QUIZ_LEN = 10;

  function defaultState() {
    return { v: 1, lang: 'en', favourites: [], bestQuiz: 0, progressions: [] };
  }
  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      var s = JSON.parse(raw);
      if (!s || s.v !== 1) return defaultState();
      s.lang = s.lang === 'bn' ? 'bn' : 'en';
      s.favourites = Array.isArray(s.favourites) ? s.favourites.filter(D.validChordId) : [];
      s.bestQuiz = typeof s.bestQuiz === 'number' && s.bestQuiz >= 0 ? s.bestQuiz : 0;
      s.progressions = Array.isArray(s.progressions) ? s.progressions.filter(function (p) {
        return p && typeof p.name === 'string' && Array.isArray(p.chords)
          && p.chords.length >= 1 && p.chords.length <= 8
          && p.chords.every(D.validChordId);
      }) : [];
      return s;
    } catch (e) { return defaultState(); }
  }
  var state = loadState();
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked: app still works */ }
  }

  function t(key) { return D.I18N[state.lang][key] || D.I18N.en[key] || key; }
  function n(num) { return D.fmtNum(num, state.lang); }
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---- Audio (Web Audio, synthesized; no audio files) ----
  var audioCtx = null;
  window.__strumError = null;
  function ensureAudio() {
    if (!audioCtx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      } catch (e) { window.__strumError = String(e && e.message || e); return null; }
    }
    if (audioCtx.state === 'suspended') {
      try { var p = audioCtx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) { /* ignore */ }
    }
    return audioCtx;
  }
  function strumChord(chord, delaySec) {
    try {
      var ctx = ensureAudio();
      if (!ctx) return false;
      var freqs = D.chordFreqs(chord);
      var t0 = ctx.currentTime + (delaySec || 0);
      freqs.forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = f;
        var t = t0 + i * 0.03;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.22, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
        o.connect(g); g.connect(ctx.destination);
        o.start(t); o.stop(t + 1.3);
      });
      return true;
    } catch (e) { window.__strumError = String(e && e.message || e); return false; }
  }

  // ---- UI state (not persisted) ----
  var ui = { tab: 'chords', search: '', cat: 'all', favOnly: false, selected: 'c-major', builder: [], quiz: null };

  function catLabel(catId) {
    var c = D.catById(catId);
    return c ? (state.lang === 'bn' ? c.bn : c.en) : catId;
  }
  function chordTitle(chord) {
    return state.lang === 'bn' ? chord.fullBn : chord.fullEn;
  }

  function applyI18n() {
    document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
    });
    $('langBtn').textContent = t('langBtn');
    $('eraseInput').setAttribute('placeholder', t('erasePh'));
  }

  function renderStats() {
    $('statChords').textContent = n(D.CHORDS.length) + ' ' + t('statsChords');
    $('statCats').textContent = n(D.CATEGORIES.length) + ' ' + t('statsCats');
    $('statPresets').textContent = n(D.PRESETS.length) + ' ' + t('statsPresets');
    $('statBest').textContent = t('statsBest') + ': ' + n(state.bestQuiz) + '/' + n(QUIZ_LEN);
  }

  function filteredChords() {
    var q = ui.search.trim().toLowerCase();
    return D.CHORDS.filter(function (c) {
      if (ui.cat !== 'all' && c.cat !== ui.cat) return false;
      if (ui.favOnly && state.favourites.indexOf(c.id) === -1) return false;
      if (q && c.name.toLowerCase().indexOf(q) === -1 && c.fullEn.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function renderChords() {
    var list = filteredChords();
    var grid = $('chordGrid');
    if (list.length === 0) {
      grid.innerHTML = '<p class="empty">' + esc(ui.favOnly ? t('noFav') : t('noMatch')) + '</p>';
    } else {
      grid.innerHTML = list.map(function (c) {
        var fav = state.favourites.indexOf(c.id) !== -1;
        return '<button type="button" class="chord-card' + (ui.selected === c.id ? ' selected' : '') + '" data-id="' + c.id + '">' +
          '<span class="card-star" aria-hidden="true">' + (fav ? '\u2605' : '\u2606') + '</span>' +
          '<span class="card-name">' + esc(c.name) + '</span>' +
          '<span class="card-cat">' + esc(catLabel(c.cat)) + '</span>' +
          '<span class="card-diagram">' + D.chordDiagramSVG(c, 20) + '</span></button>';
      }).join('');
    }
    grid.querySelectorAll('.chord-card').forEach(function (el) {
      el.addEventListener('click', function () { ui.selected = el.getAttribute('data-id'); renderChords(); renderDetail(); });
    });
    $('chordCount').textContent = n(list.length) + ' ' + t('chordsCount');
  }

  function fingeringText(chord) {
    return chord.frets.map(function (f) { return f === 'x' ? '\u00d7' : String(f); }).join(' ');
  }

  function renderDetail() {
    var c = D.chordById(ui.selected) || D.CHORDS[0];
    var fav = state.favourites.indexOf(c.id) !== -1;
    $('detailName').textContent = chordTitle(c) + ' (' + c.name + ')';
    $('detailDiagram').innerHTML = D.chordDiagramSVG(c, 26);
    $('detailMeta').textContent = (c.barre ? t('barre') : t('openChord')) + ' \u00b7 ' + catLabel(c.cat)
      + (c.base > 1 ? ' \u00b7 ' + t('baseFret') + ' ' + n(c.base) : '');
    $('detailNotes').textContent = t('notes') + ': ' + D.chordTones(c).join(' \u2013 ') + '  (' + D.chordNotes(c).length + ' ' + t('stringsSound') + ')';
    $('detailFingering').textContent = t('fingering') + ': ' + fingeringText(c);
    $('detailTip').textContent = t('tip') + ': ' + (state.lang === 'bn' ? c.tipBn : c.tipEn);
    var fb = $('favBtn');
    fb.textContent = (fav ? '\u2605 ' : '\u2606 ') + t(fav ? 'unfavourite' : 'favourite');
    fb.setAttribute('data-fav', c.id);
    var related = D.CHORDS.filter(function (o) {
      return o.id !== c.id && (o.cat === c.cat || o.name[0] === c.name[0]);
    }).slice(0, 6);
    $('relatedList').innerHTML = related.map(function (o) {
      return '<button type="button" class="chip" data-id="' + o.id + '">' + esc(o.name) + '</button>';
    }).join('');
    $('relatedList').querySelectorAll('.chip').forEach(function (el) {
      el.addEventListener('click', function () { ui.selected = el.getAttribute('data-id'); renderChords(); renderDetail(); });
    });
  }

  // ---- Progressions ----
  function renderPresets() {
    $('presetList').innerHTML = D.PRESETS.map(function (p) {
      var names = p.chords.map(function (id) { return D.chordById(id).name; }).join(' \u2192 ');
      return '<div class="preset-card"><div class="preset-name">' + esc(state.lang === 'bn' ? p.nameBn : p.nameEn) + '</div>' +
        '<div class="preset-chords">' + esc(names) + '</div>' +
        '<div class="preset-desc">' + esc(state.lang === 'bn' ? p.descBn : p.descEn) + '</div>' +
        '<button type="button" class="btn small" data-preset="' + p.id + '">' + esc(t('loadPreset')) + '</button></div>';
    }).join('');
    $('presetList').querySelectorAll('[data-preset]').forEach(function (el) {
      el.addEventListener('click', function () {
        var p = null;
        D.PRESETS.forEach(function (x) { if (x.id === el.getAttribute('data-preset')) p = x; });
        if (p) { ui.builder = p.chords.slice(); renderBuilder(); }
      });
    });
  }

  function renderBuilder() {
    var list = $('builderList');
    if (ui.builder.length === 0) {
      list.innerHTML = '<p class="empty">' + esc(t('progEmpty')) + '</p>';
    } else {
      list.innerHTML = ui.builder.map(function (id, i) {
        var c = D.chordById(id);
        return '<span class="builder-chord">' + esc(c.name) +
          '<button type="button" class="builder-x" data-i="' + i + '" aria-label="remove">\u00d7</button></span>';
      }).join('<span class="builder-arrow">\u2192</span>');
    }
    list.querySelectorAll('.builder-x').forEach(function (el) {
      el.addEventListener('click', function () { ui.builder.splice(+el.getAttribute('data-i'), 1); renderBuilder(); });
    });
    $('builderCount').textContent = n(ui.builder.length) + '/8';
    $('addChordRow').innerHTML = D.CHORDS.map(function (c) {
      return '<button type="button" class="chip" data-add="' + c.id + '"' + (ui.builder.length >= 8 ? ' disabled' : '') + '>' + esc(c.name) + '</button>';
    }).join('');
    $('addChordRow').querySelectorAll('[data-add]').forEach(function (el) {
      el.addEventListener('click', function () {
        if (ui.builder.length >= 8) return;
        ui.builder.push(el.getAttribute('data-add'));
        renderBuilder();
      });
    });
  }

  function renderSaved() {
    var list = $('savedList');
    if (state.progressions.length === 0) {
      list.innerHTML = '<p class="empty">' + esc(t('chooseChord')) + '</p>';
      return;
    }
    list.innerHTML = state.progressions.map(function (p, i) {
      var names = p.chords.map(function (id) { return D.chordById(id).name; }).join(' \u2192 ');
      return '<div class="saved-row"><div><div class="saved-name">' + esc(p.name) + '</div>' +
        '<div class="saved-chords">' + esc(names) + '</div></div>' +
        '<div class="saved-btns"><button type="button" class="btn small" data-load-saved="' + i + '">' + esc(t('loadPreset')) + '</button>' +
        '<button type="button" class="btn small" data-play-saved="' + i + '">' + esc(t('playAll')) + '</button>' +
        '<button type="button" class="btn small danger" data-del-saved="' + i + '">\u00d7</button></div></div>';
    }).join('');
    list.querySelectorAll('[data-load-saved]').forEach(function (el) {
      el.addEventListener('click', function () { ui.builder = state.progressions[+el.getAttribute('data-load-saved')].chords.slice(); renderBuilder(); });
    });
    list.querySelectorAll('[data-play-saved]').forEach(function (el) {
      el.addEventListener('click', function () { playSequence(state.progressions[+el.getAttribute('data-play-saved')].chords); });
    });
    list.querySelectorAll('[data-del-saved]').forEach(function (el) {
      el.addEventListener('click', function () {
        state.progressions.splice(+el.getAttribute('data-del-saved'), 1);
        saveState(); renderSaved(); setDataMsg(t('progDeleted'));
      });
    });
  }

  function playSequence(ids) {
    window.__progPlayed = false;
    ids.forEach(function (id, i) {
      var c = D.chordById(id);
      if (c) setTimeout(function () { strumChord(c, 0); }, i * 900);
    });
    setTimeout(function () { window.__progPlayed = true; }, ids.length * 900);
  }

  // ---- Quiz ----
  function renderQuiz() {
    var box = $('quizBox');
    if (!ui.quiz) {
      box.innerHTML = '<p>' + esc(t('quizTitle')) + ' \u2014 ' + n(QUIZ_LEN) + ' ' + esc(t('questions')) + '</p>' +
        '<button type="button" class="btn primary" id="quizStartBtn">' + esc(t('quizStart')) + '</button>' +
        '<p class="muted">' + esc(t('quizBest')) + ': ' + n(state.bestQuiz) + '/' + n(QUIZ_LEN) + '</p>';
      $('quizStartBtn').addEventListener('click', function () {
        ui.quiz = { questions: D.buildQuiz(QUIZ_LEN), idx: 0, answers: [], answered: false };
        renderQuiz();
      });
      $('quizScore').textContent = '';
      $('quizFeedback').textContent = '';
      return;
    }
    var q = ui.quiz;
    if (q.idx >= q.questions.length) {
      var score = D.scoreQuiz(q.questions, q.answers);
      if (score > state.bestQuiz) { state.bestQuiz = score; saveState(); renderStats(); }
      box.innerHTML = '<p class="big">' + esc(t('quizDone')) + ' ' + n(score) + '/' + n(q.questions.length) + '</p>' +
        '<p>' + esc(t('quizBest')) + ': ' + n(state.bestQuiz) + '/' + n(q.questions.length) + '</p>' +
        '<button type="button" class="btn primary" id="quizAgainBtn">' + esc(t('quizAgain')) + '</button>';
      $('quizAgainBtn').addEventListener('click', function () {
        ui.quiz = { questions: D.buildQuiz(QUIZ_LEN), idx: 0, answers: [], answered: false };
        renderQuiz();
      });
      $('quizScore').textContent = t('quizScore') + ': ' + n(score) + ' / ' + n(q.questions.length);
      $('quizFeedback').textContent = '';
      $('quizNextBtn').style.display = 'none';
      return;
    }
    var cur = q.questions[q.idx];
    var chord = D.chordById(cur.chordId);
    box.innerHTML = '<p id="quizQ">' + n(q.idx + 1) + '. ' + esc(t('quizTitle')) + '</p>' +
      '<div class="quiz-diagram">' + D.chordDiagramSVG(chord, 24) + '</div>' +
      '<div class="opts">' + cur.options.map(function (o) {
        return '<button type="button" class="opt" data-opt="' + esc(o) + '"' + (q.answered ? ' disabled' : '') + '>' + esc(o) + '</button>';
      }).join('') + '</div>';
    $('quizScore').textContent = t('quizScore') + ': ' + n(D.scoreQuiz(q.questions.slice(0, q.idx), q.answers)) + ' / ' + n(q.questions.length);
    if (!q.answered) {
      box.querySelectorAll('.opt').forEach(function (el) {
        el.addEventListener('click', function () {
          var picked = el.getAttribute('data-opt');
          q.answers[q.idx] = picked;
          q.answered = true;
          var ok = picked === cur.answer;
          $('quizFeedback').textContent = ok ? t('quizCorrect') : t('quizWrong') + ' ' + cur.answer + '.';
          $('quizScore').textContent = t('quizScore') + ': ' + n(D.scoreQuiz(q.questions.slice(0, q.idx + 1), q.answers)) + ' / ' + n(q.questions.length);
          box.querySelectorAll('.opt').forEach(function (b) {
            b.disabled = true;
            if (b.getAttribute('data-opt') === cur.answer) b.classList.add('correct');
            else if (b === el) b.classList.add('wrong');
          });
          $('quizNextBtn').style.display = '';
        });
      });
      $('quizNextBtn').style.display = 'none';
    }
  }

  // ---- Data tab ----
  function setDataMsg(msg) { $('dataMsg').textContent = msg || ''; }
  function exportData() {
    var payload = { app: 'guitar-chords-bd', v: 1, favourites: state.favourites, progressions: state.progressions, bestQuiz: state.bestQuiz };
    return JSON.stringify(payload, null, 2);
  }
  function importBackupText(text) {
    try {
      var obj = JSON.parse(text);
      if (!D.validateBackup(obj)) return false;
      state.favourites = obj.favourites.slice();
      state.progressions = obj.progressions.map(function (p) { return { name: p.name, chords: p.chords.slice() }; });
      state.bestQuiz = obj.bestQuiz;
      saveState(); renderAll();
      return true;
    } catch (e) { return false; }
  }
  // Test hook (also used by the file-reader path).
  window.__gc = { importBackupText: importBackupText, exportData: exportData, getState: function () { return state; } };

  // ---- Tabs ----
  function showTab(name) {
    ui.tab = name;
    document.querySelectorAll('.tab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === name);
    });
    document.querySelectorAll('.panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'panel-' + name);
    });
    if (name === 'quiz') renderQuiz();
  }

  function renderAll() {
    applyI18n();
    renderStats();
    renderChords();
    renderDetail();
    renderPresets();
    renderBuilder();
    renderSaved();
    renderQuiz();
  }

  // ---- Wire up ----
  document.querySelectorAll('.tab').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
  });
  $('langBtn').addEventListener('click', function () {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    saveState(); renderAll();
  });
  $('chordSearch').addEventListener('input', function (e) { ui.search = e.target.value; renderChords(); });
  $('catFilter').addEventListener('change', function (e) { ui.cat = e.target.value; renderChords(); });
  $('favOnly').addEventListener('change', function (e) { ui.favOnly = e.target.checked; renderChords(); });
  $('strumBtn').addEventListener('click', function () {
    var c = D.chordById(ui.selected);
    if (c) strumChord(c, 0);
  });
  $('favBtn').addEventListener('click', function () {
    var id = ui.selected;
    var i = state.favourites.indexOf(id);
    if (i === -1) state.favourites.push(id); else state.favourites.splice(i, 1);
    saveState(); renderChords(); renderDetail();
  });
  $('playProgBtn').addEventListener('click', function () { if (ui.builder.length) playSequence(ui.builder); });
  $('clearProgBtn').addEventListener('click', function () { ui.builder = []; renderBuilder(); });
  $('saveProgBtn').addEventListener('click', function () {
    var name = $('builderName').value.trim();
    if (!name) { setDataMsg(t('progNameNeeded')); return; }
    if (!ui.builder.length) { setDataMsg(t('progEmpty')); return; }
    state.progressions.push({ name: name.slice(0, 40), chords: ui.builder.slice() });
    saveState(); renderSaved();
    $('builderName').value = '';
    setDataMsg(t('progSaved'));
  });
  $('quizNextBtn').addEventListener('click', function () {
    if (ui.quiz && ui.quiz.answered) { ui.quiz.idx++; ui.quiz.answered = false; $('quizFeedback').textContent = ''; renderQuiz(); }
  });
  $('exportBtn').addEventListener('click', function () {
    try {
      var blob = new Blob([exportData()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'guitar-chords-bd-backup.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      setDataMsg('');
    } catch (e) { setDataMsg(String(e && e.message || e)); }
  });
  $('importBtn').addEventListener('click', function () { $('importInput').click(); });
  $('importInput').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      setDataMsg(importBackupText(String(r.result)) ? t('importOk') : t('importBad'));
      e.target.value = '';
    };
    r.readAsText(f);
  });
  $('eraseBtn').addEventListener('click', function () {
    if ($('eraseInput').value !== 'DELETE') { setDataMsg(t('eraseWrong')); return; }
    var lang = state.lang;
    state = defaultState();
    state.lang = lang;
    ui.builder = []; ui.quiz = null; ui.selected = 'c-major';
    saveState(); renderAll();
    $('eraseInput').value = '';
    setDataMsg(t('erased'));
  });

  renderAll();
})();

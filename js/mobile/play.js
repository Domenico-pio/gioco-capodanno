/* Controller Smartphone/Tablet (/play) — Turni live, Join/Crea Squadra, Tifo TV, Vista Ruota */
(function (V) {
  'use strict';

  var screen = 'lobby'; /* 'lobby' | 'game' */
  var draftName = '';
  var draftIcon = 'calice';
  var errorMsg = '';
  var toastTimer = null;
  var lastChallengeInstanceId = null;

  V.showToast = function (msg) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.style.opacity = '1';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.style.opacity = '0'; }, 2700);
  };

  function hydrateIcons() {
    var nodes = document.querySelectorAll('[data-icon]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      el.outerHTML = V.icon(el.getAttribute('data-icon'), el.getAttribute('data-icon-class') || 'w-4 h-4 shrink-0');
    }
  }

  function myTeamValid() {
    var s = V.state;
    if (s.mode === 'solo') return V.Net.getMyTeamId() !== null;
    var id = V.Net.getMyTeamId();
    return id !== null && id >= 0 && id < s.teamCount;
  }

  function isMyTurn() {
    var s = V.state;
    if (s.mode === 'solo') return true;
    return myTeamValid() && V.Net.getMyTeamId() === s.currentTurn;
  }

  function renderHeader() {
    var badge = document.getElementById('mobile-team-badge');
    var fullLink = document.getElementById('m-btn-fullview');
    if (!badge) return;
    var s = V.state;
    var online = V.Net.isConnected();
    var dot = '<span class="w-2.5 h-2.5 rounded-full shrink-0 ' + (online ? 'bg-emerald-400' : 'bg-rose-500 animate-pulse') + '"></span>';

    if (!myTeamValid()) {
      badge.innerHTML = dot + '<span class="text-sm font-black text-amber-100 ellipsis-text">' + (online ? 'Scegli la tua squadra' : 'Connessione...') + '</span>';
      if (fullLink) fullLink.setAttribute('href', '/?view=full');
      return;
    }

    var tid = V.Net.getMyTeamId();
    if (fullLink) fullLink.setAttribute('href', '/?view=full&team=' + tid);
    if (s.mode === 'solo') {
      badge.innerHTML = '<span class="w-7 h-7 rounded-full bg-[#070b1a] border border-[#f5c869] p-1 shrink-0">' + V.pawnIcon(s.soloPawn, 'w-full h-full') + '</span>'
        + '<span class="text-sm font-black text-white ellipsis-text">Famiglia</span>' + dot;
    } else {
      var t = s.teams[tid];
      badge.innerHTML = '<span class="w-7 h-7 rounded-full bg-[#070b1a] border border-[#f5c869] p-1 shrink-0">' + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
        + '<span class="text-sm font-black text-white ellipsis-text">' + V.esc(V.getTeamLabel(t, tid)) + '</span>' + dot;
    }
  }

  function renderCheerBar() {
    return '<section class="bg-[#111834]/90 border border-[#d4a63f]/40 rounded-2xl p-3">'
      + '<div class="text-[11px] uppercase tracking-wider font-black text-amber-300 text-center mb-2">Tifa in diretta sulla TV!</div>'
      + '<div class="grid grid-cols-4 gap-2">'
      + '<button type="button" data-cheer="applause" class="btn-tv bg-[#070b1a] border border-[#f5c869]/50 rounded-xl py-2.5 flex flex-col items-center gap-1 text-amber-200">'
      + V.icon('thumbs-up', 'w-5 h-5') + '<span class="text-[11px] font-bold">Applauso</span></button>'
      + '<button type="button" data-cheer="toast" class="btn-tv bg-[#070b1a] border border-[#fef08a]/50 rounded-xl py-2.5 flex flex-col items-center gap-1 text-[#fef08a]">'
      + V.icon('sparkles', 'w-5 h-5') + '<span class="text-[11px] font-bold">Cin cin</span></button>'
      + '<button type="button" data-cheer="fire" class="btn-tv bg-[#070b1a] border border-rose-400/50 rounded-xl py-2.5 flex flex-col items-center gap-1 text-rose-300">'
      + V.icon('flame', 'w-5 h-5') + '<span class="text-[11px] font-bold">Fuochi</span></button>'
      + '<button type="button" data-cheer="heart" class="btn-tv bg-[#070b1a] border border-pink-400/50 rounded-xl py-2.5 flex flex-col items-center gap-1 text-pink-300">'
      + V.icon('heart', 'w-5 h-5') + '<span class="text-[11px] font-bold">Tifo</span></button>'
      + '</div></section>';
  }

  function renderLobby() {
    var s = V.state;
    var counts = (V.Net.getMeta() && V.Net.getMeta().teamCounts) || {};
    var errHtml = errorMsg
      ? '<div class="bg-rose-950/80 border border-rose-400 text-rose-100 rounded-xl px-3 py-2 text-xs font-bold">' + V.esc(errorMsg) + '</div>'
      : '';

    if (s.mode === 'solo') {
      return '<section class="bg-[#111834]/95 border-2 border-[#f5c869] rounded-3xl p-5 text-center space-y-4 shadow-2xl">'
        + '<div class="w-16 h-16 mx-auto rounded-full bg-[#070b1a] border-2 border-[#f5c869] p-3">' + V.pawnIcon(s.soloPawn, 'w-full h-full') + '</div>'
        + '<h1 class="text-2xl font-black gold-text">Modalità Famiglia</h1>'
        + '<p class="text-sm text-slate-200">Si gioca tutti insieme! Tocca per unirti al controller live.</p>'
        + '<button type="button" data-join-team="0" class="btn-tv w-full bg-gradient-to-r from-[#f5c869] to-[#d4a63f] text-[#070b1a] font-black text-lg py-3.5 rounded-2xl shadow-xl">Entra in Partita</button>'
        + '</section>';
    }

    var teamCards = '';
    for (var i = 0; i < s.teamCount; i++) {
      var t = s.teams[i];
      var n = counts[i] || 0;
      var scoreTxt = s.targetScore > 0 ? (t.score + ' / ' + s.targetScore + ' pt') : (t.score + ' pt');
      teamCards += '<button type="button" data-join-team="' + i + '"'
        + ' class="btn-tv w-full flex items-center justify-between gap-3 bg-[#070b1a] border-2 border-[#d4a63f]/50 hover:border-[#fef08a] rounded-2xl p-3 text-left">'
        + '<div class="flex items-center gap-3 min-w-0">'
        + '<span class="w-10 h-10 rounded-full bg-[#111834] border border-[#f5c869] p-1.5 shrink-0">' + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
        + '<div class="min-w-0"><div class="text-base font-black text-white ellipsis-text">' + V.esc(V.getTeamLabel(t, i)) + '</div>'
        + '<div class="text-xs font-bold text-[#f5c869]">' + scoreTxt + '</div></div></div>'
        + '<span class="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-full bg-emerald-700/30 border border-emerald-400/50 text-emerald-200 shrink-0">'
        + V.icon('smartphone', 'w-3.5 h-3.5') + n + '</span></button>';
    }

    var iconPicker = V.PAWN_ICONS.map(function (p) {
      var active = draftIcon === p.id;
      return '<button type="button" data-m-icon="' + p.id + '" class="btn-tv w-10 h-10 rounded-xl border-2 p-1.5 '
        + (active ? 'bg-[#1e293b] border-[#fef08a] ring-2 ring-[#fef08a] scale-110' : 'bg-[#070b1a] border-white/15') + '">'
        + V.pawnIcon(p.id, 'w-full h-full') + '</button>';
    }).join('');

    return '<section class="bg-[#111834]/95 border-2 border-[#d4a63f]/60 rounded-3xl p-4 space-y-3 shadow-2xl">'
      + '<h1 class="text-xl font-black gold-text text-center">Unisciti a una Squadra</h1>'
      + errHtml
      + '<div class="space-y-2">' + teamCards + '</div>'
      + '</section>'
      + '<section class="bg-[#111834]/95 border border-[#d4a63f]/50 rounded-3xl p-4 space-y-3 shadow-xl">'
      + '<h2 class="text-base font-black text-amber-200 flex items-center gap-1.5">' + V.icon('plus', 'w-4 h-4') + ' Oppure crea una nuova squadra</h2>'
      + '<input id="m-create-name" type="text" maxlength="' + V.CONFIG.MAX_TEAM_NAME_LEN + '" value="' + V.esc(draftName) + '" placeholder="Nome squadra (es. Gli Zii)"'
      + ' class="w-full bg-[#070b1a] border border-[#d4a63f]/50 focus:border-[#fef08a] outline-none rounded-xl px-3.5 py-2.5 text-white font-semibold" />'
      + '<div class="flex flex-wrap gap-1.5 justify-center">' + iconPicker + '</div>'
      + '<button type="button" id="m-btn-create" class="btn-tv w-full bg-gradient-to-r from-[#f5c869] to-[#d4a63f] text-[#070b1a] font-black text-base py-3 rounded-2xl shadow-lg">Crea ed Entra</button>'
      + '</section>';
  }

  function renderMiniScoreboard() {
    var s = V.state;
    if (s.mode === 'solo') return '';
    var rows = '';
    for (var i = 0; i < s.teamCount; i++) {
      var t = s.teams[i];
      var isT = i === s.currentTurn;
      var pct = s.targetScore > 0 ? Math.min(100, Math.round((t.score / s.targetScore) * 100)) : 0;
      rows += '<div class="flex items-center gap-2 bg-[#070b1a] border ' + (isT ? 'border-[#fef08a]' : 'border-white/10') + ' rounded-xl px-2.5 py-1.5">'
        + '<span class="w-6 h-6 rounded-full bg-[#111834] p-0.5 shrink-0">' + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
        + '<div class="flex-1 min-w-0">'
        + '<div class="flex justify-between text-xs font-bold"><span class="text-white ellipsis-text">' + V.esc(V.getTeamLabel(t, i)) + '</span>'
        + '<span class="text-[#fef08a] shrink-0 ml-2">' + t.score + (s.targetScore > 0 ? '/' + s.targetScore : '') + '</span></div>'
        + (s.targetScore > 0 ? '<div class="w-full h-1 bg-[#111834] rounded-full mt-1 overflow-hidden"><div class="h-full bg-[#f5c869]" style="width:' + pct + '%"></div></div>' : '')
        + '</div></div>';
    }
    return '<section class="bg-[#111834]/90 border border-[#d4a63f]/35 rounded-2xl p-3 space-y-1.5">'
      + '<div class="text-[11px] uppercase tracking-wider font-black text-amber-300">Classifica Live</div>' + rows + '</section>';
  }

  function renderTurnOrWaiting() {
    var s = V.state;
    var mine = isMyTurn();
    var target = s.targetScore;
    var myScore = s.mode === 'solo' ? s.soloScore : (s.teams[V.Net.getMyTeamId()] ? s.teams[V.Net.getMyTeamId()].score : 0);
    var pct = target > 0 ? Math.min(100, Math.round((myScore / target) * 100)) : 0;

    var bonusHtml = (s.bonusMultiplier > 1 && mine)
      ? '<div class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-pink-700/80 border border-pink-300 text-white text-xs font-black">'
        + V.icon('zap', 'w-3.5 h-3.5') + ' BONUS ×2 ATTIVO!</div>'
      : '';

    var mainCard = '';
    if (mine) {
      if (s.spinning) {
        mainCard = '<div class="py-6 text-center space-y-3">'
          + '<div class="w-16 h-16 mx-auto rounded-full border-4 border-[#f5c869] border-t-transparent animate-spin"></div>'
          + '<div class="text-xl font-black gold-text">La ruota gira sulla TV...</div></div>';
      } else if (s.selectedSliceId !== null) {
        var sl = V.WHEEL_SLICES[s.selectedSliceId - 1];
        var cat = sl ? V.CATEGORIES[sl.category] : null;
        mainCard = '<div class="space-y-3">'
          + (cat ? '<div class="flex items-center gap-3 rounded-2xl p-3 border-2 ' + cat.borderCls + ' ' + cat.badgeBgCls + '">'
            + '<span class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style="background:' + cat.sliceColor + ';">'
            + V.icon(cat.icon, 'w-6 h-6 text-white') + '</span>'
            + '<div><div class="text-xs font-black uppercase ' + cat.textCls + '">Spicchio #' + sl.id + ' estratto</div>'
            + '<div class="text-lg font-black text-white">' + V.esc(cat.label) + '</div></div></div>' : '')
          + '<button type="button" id="m-btn-open-slice" class="btn-tv pulse-cta w-full bg-gradient-to-r from-[#fef08a] to-[#f5c869] text-[#070b1a] font-black text-xl py-4 rounded-2xl shadow-2xl">APRI SFIDA!</button>'
          + '</div>';
      } else {
        mainCard = '<button type="button" id="m-btn-spin" class="btn-tv w-full bg-gradient-to-r from-[#f5c869] to-[#d4a63f] text-[#070b1a] font-black text-xl py-5 rounded-2xl shadow-2xl flex items-center justify-center gap-2">'
          + V.icon('sparkles', 'w-6 h-6') + '<span>GIRA LA RUOTA!</span></button>';
      }

      return '<section class="bg-[#111834]/95 border-2 border-[#fef08a] rounded-3xl p-4 space-y-3 shadow-2xl text-center">'
        + '<div class="text-xs uppercase tracking-wider font-black text-[#fef08a]">È il vostro turno!</div>'
        + bonusHtml
        + (target > 0 ? '<div><div class="flex justify-between text-xs font-bold text-amber-200 mb-1"><span>Obiettivo 2027</span><span>' + myScore + ' / ' + target + ' pt</span></div>'
          + '<div class="w-full h-2.5 bg-[#070b1a] rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-[#d4a63f] to-[#fef08a]" style="width:' + pct + '%"></div></div></div>' : '')
        + mainCard
        + '</section>'
        + renderMiniScoreboard();
    }

    var curTeam = s.teams[s.currentTurn];
    return '<section class="bg-[#111834]/95 border-2 border-[#d4a63f]/50 rounded-3xl p-4 text-center space-y-2 shadow-xl">'
      + '<div class="text-xs uppercase tracking-wider font-black text-amber-300">Turno in corso</div>'
      + '<div class="flex items-center justify-center gap-2.5">'
      + '<span class="w-10 h-10 rounded-full bg-[#070b1a] border border-[#f5c869] p-1.5">' + V.pawnIcon(curTeam.icon, 'w-full h-full') + '</span>'
      + '<span class="text-2xl font-black text-white">' + V.esc(V.getTeamLabel(curTeam, s.currentTurn)) + '</span></div>'
      + '<p class="text-sm text-slate-300">' + (s.spinning ? 'Sta girando la ruota sulla TV...' : 'In attesa della prossima sfida!') + '</p>'
      + '</section>'
      + renderCheerBar()
      + renderMiniScoreboard();
  }

  function renderActiveChallenge() {
    var s = V.state;
    var ch = s.activeChallenge;
    var cat = V.CATEGORIES[ch.category] || V.CATEGORIES.quiz_molise;
    var mine = isMyTurn();
    var isSolved = s.modalRevealed || !!s.activeChallengeResolved;
    var title = ch.type === 'surprise' ? ch.title : ((isSolved && ch.revealedTitle) ? ch.revealedTitle : cat.label);

    var body = '';
    if (ch.type === 'quiz' || ch.type === 'foto_storica' || ch.type === 'intruder') {
      var prompt = ch.type === 'intruder' ? 'Trova l’elemento fuori posto:' : ch.question;
      var attemptsLeft = Math.max(0, V.CONFIG.MAX_QUIZ_ATTEMPTS - s.quizAttempts);
      var showPhoto = ch.type === 'foto_storica' || isSolved;

      var photoHtml = showPhoto && ch.key
        ? '<div class="mb-2">' + V.renderPostcardThumb(ch.key, {
          hideIdentity: ch.type === 'foto_storica' && !isSolved,
          revealEffect: isSolved
        }) + '</div>'
        : '';

      var opts = s.shuffledOptions.map(function (opt, i) {
        var text = ch.type === 'intruder' ? opt : opt.text;
        var isOk = ch.type === 'intruder' ? (opt === ch.intruder) : !!opt.ok;
        var wasWrong = s.quizWrongIndices.indexOf(i) !== -1;
        var cls = 'bg-[#070b1a] border-[#d4a63f]/45 text-white';
        if (isSolved && isOk) cls = 'bg-emerald-700 border-emerald-300 text-white';
        else if (wasWrong) cls = 'bg-rose-900 border-rose-400 text-rose-100 opacity-70';
        var disabled = !mine || isSolved || wasWrong;
        return '<button type="button" data-m-choice="' + i + '" ' + (disabled ? 'disabled' : '')
          + ' class="btn-tv w-full border-2 rounded-2xl p-3.5 text-left text-base font-black flex items-center gap-2.5 ' + cls + '">'
          + '<span class="w-7 h-7 rounded-lg bg-[#f5c869]/20 text-[#fef08a] text-xs font-black flex items-center justify-center shrink-0">' + (i + 1) + '</span>'
          + '<span>' + V.esc(text) + '</span></button>';
      }).join('');

      var exp = isSolved
        ? '<div class="rounded-2xl p-3 text-sm font-semibold ' + (s.activeChallengeResolved === 'wrong' ? 'bg-rose-950/80 border border-rose-400 text-rose-100' : 'bg-emerald-950/80 border border-emerald-400 text-emerald-100') + '">'
          + V.esc(ch.type === 'intruder' ? ch.why : ch.explain) + '</div>'
        : '';

      body = photoHtml
        + '<div class="bg-[#070b1a]/85 border border-[#d4a63f]/35 rounded-2xl p-3 text-base font-bold text-white leading-snug">' + V.esc(prompt)
        + ((!isSolved && mine) ? '<div class="mt-2 text-xs font-black text-amber-300">Tentativi rimasti: ' + attemptsLeft + ' / ' + V.CONFIG.MAX_QUIZ_ATTEMPTS + '</div>' : '')
        + '</div>'
        + '<div class="space-y-2">' + opts + '</div>'
        + exp;
    } else if (ch.type === 'surprise') {
      if (ch.effect === 'choose_category') {
        body = '<p class="text-sm font-bold text-amber-100 text-center">' + V.esc(ch.body) + '</p>'
          + (mine ? '<div class="grid grid-cols-2 gap-2">' + V.JOLLY_CATEGORIES.map(function (cid) {
            var c = V.CATEGORIES[cid];
            return '<button type="button" data-m-jolly="' + cid + '" class="btn-tv border-2 ' + c.borderCls + ' ' + c.badgeBgCls + ' rounded-2xl p-3 font-black text-white text-sm flex items-center gap-2">'
              + V.icon(c.icon, 'w-4 h-4 shrink-0') + '<span>' + V.esc(c.shortLabel) + '</span></button>';
          }).join('') + '</div>' : '<p class="text-center text-xs text-slate-300">In attesa della scelta di ' + V.esc(V.getCurrentActorLabel()) + '...</p>');
      } else {
        body = '<p class="text-base font-bold text-white text-center leading-snug">' + V.esc(ch.body) + '</p>'
          + (mine ? '<button type="button" id="m-btn-surprise" class="btn-tv w-full bg-gradient-to-r from-[#fef08a] to-[#f5c869] text-[#070b1a] font-black text-lg py-4 rounded-2xl shadow-xl">' + V.esc(ch.actionLabel) + '</button>' : '');
      }
    } else {
      var game = V.getGameHandler(ch.type);
      body = (game && game.render) ? game.render(ch) : '';
      if (!mine) {
        body = '<div class="bg-amber-950/60 border border-[#f5c869]/40 rounded-xl px-3 py-2 text-center text-xs font-bold text-amber-100 mb-2">Sta giocando ' + V.esc(V.getCurrentActorLabel()) + ' — guarda in diretta!</div>' + body;
      }
    }

    var footer = mine
      ? '<div class="flex flex-wrap gap-2 pt-2 border-t border-[#d4a63f]/30">'
        + (V.isInteractiveMinigame(ch.type) && s.activeChallengeResolved === 'ok'
            ? '<button type="button" id="ch-replay" class="btn-tv flex-1 bg-[#1e3a8a] border border-blue-400/60 text-white font-black py-2.5 rounded-xl text-sm">Rigioca</button>' : '')
        + (ch.type !== 'surprise' ? '<button type="button" id="m-btn-close-ch" class="btn-tv flex-1 bg-[#f5c869] text-[#070b1a] font-black py-2.5 rounded-xl text-sm">Torna alla Ruota</button>' : '')
        + '</div>'
      : '';

    return '<section class="bg-[#111834]/95 border-2 ' + cat.borderCls + ' rounded-3xl p-4 space-y-3 shadow-2xl">'
      + '<div class="flex items-center gap-2">'
      + '<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border ' + cat.borderCls + ' ' + cat.badgeBgCls + ' ' + cat.textCls + ' text-[11px] font-black shrink-0">'
      + V.icon(cat.icon, 'w-3 h-3') + ' ' + V.esc(cat.shortLabel) + '</span>'
      + '<h2 class="text-lg font-black gold-text leading-tight">' + V.esc(title) + '</h2></div>'
      + body
      + footer
      + '</section>'
      + (!mine ? renderCheerBar() : '');
  }

  V.Mobile = {
    onJoined: function () {
      errorMsg = '';
      screen = 'game';
      V.sfx.ok();
      V.Mobile.render();
    },
    showError: function (msg) {
      errorMsg = msg;
      V.Mobile.render();
    },
    render: function () {
      var root = document.getElementById('mobile-root');
      if (!root) return;
      renderHeader();

      if (!myTeamValid()) screen = 'lobby';
      else if (screen !== 'lobby') screen = 'game';

      var shell = document.querySelector ? document.querySelector('.mobile-shell') : null;
      if (shell && shell.classList) {
        var isRaceScreen = screen === 'game' && !!(V.state.activeChallenge && V.state.activeChallenge.type === 'minigame_race');
        shell.classList.toggle('race-mobile-expanded', isRaceScreen);
      }

      var curId = V.state.activeChallenge ? V.state.activeChallenge.instanceId : null;
      var changed = curId !== lastChallengeInstanceId;

      /* Non distruggere i canvas attivi (Lenticchie / Trenino) durante il gioco live */
      if (screen === 'game' && V.state.activeChallenge && !changed) {
        if (V.state.activeChallenge.type === 'minigame_lentils' && document.getElementById('lentils-canvas')) {
          var badge = document.getElementById('lentils-counter-badge');
          if (badge) badge.textContent = V.state.lentilsCollectedCount + ' / ' + V.state.lentilsTarget + ' in pentola';
          return;
        }
        if (V.state.activeChallenge.type === 'minigame_race' && document.getElementById('race-canvas')) {
          return;
        }
      }

      if (V.Games && V.Games.minigame_lentils && V.Games.minigame_lentils.stop) {
        V.Games.minigame_lentils.stop();
      }
      if (V.Games && V.Games.minigame_race && V.Games.minigame_race.stop) {
        V.Games.minigame_race.stop();
      }
      lastChallengeInstanceId = curId;

      if (screen === 'lobby') {
        root.innerHTML = renderLobby();
      } else if (V.state.activeChallenge) {
        var g = V.getGameHandler(V.state.activeChallenge.type);
        var chType = V.state.activeChallenge.type;
        if (changed && (chType === 'minigame_race' || chType === 'minigame_lentils') && g && g.init) {
          g.init(V.state.activeChallenge);
        }
        root.innerHTML = renderActiveChallenge();
        if (g && g.afterRender) g.afterRender(V.state.activeChallenge);
      } else {
        root.innerHTML = renderTurnOrWaiting();
      }
    }
  };

  function bindEvents() {
    document.addEventListener('click', function (e) {
      if (e.target && e.target.getAttribute && e.target.getAttribute('data-backdrop-close') === 'lightbox') {
        V.closeLightbox(); return;
      }
      var el = e.target && e.target.closest ? e.target.closest('button, [data-lightbox]') : null;
      if (!el) return;

      if (el.id === 'm-btn-teams') { screen = 'lobby'; errorMsg = ''; V.Mobile.render(); return; }
      if (el.id === 'lightbox-close') { V.closeLightbox(); return; }
      if (el.hasAttribute('data-lightbox')) {
        V.openLightbox(el.getAttribute('data-lightbox'), {
          hideIdentity: el.getAttribute('data-lightbox-hide') === '1',
          label: el.getAttribute('data-lightbox-label') || ''
        });
        return;
      }
      if (el.hasAttribute('data-join-team')) {
        V.Net.send('join_team', { teamId: parseInt(el.getAttribute('data-join-team'), 10) });
        return;
      }
      if (el.hasAttribute('data-m-icon')) {
        draftIcon = el.getAttribute('data-m-icon');
        V.Mobile.render(); return;
      }
      if (el.id === 'm-btn-create') {
        var inp = document.getElementById('m-create-name');
        draftName = inp ? inp.value.trim() : '';
        if (!draftName) { errorMsg = 'Scrivi un nome per la squadra!'; V.Mobile.render(); return; }
        V.Net.send('create_team', { name: draftName, icon: draftIcon });
        return;
      }
      if (el.id === 'm-btn-spin') { V.Net.send('spin_wheel'); return; }
      if (el.id === 'm-btn-open-slice') {
        if (V.Games && V.Games.minigame_race && V.Games.minigame_race.primeTiltFromGesture) {
          V.Games.minigame_race.primeTiltFromGesture();
        }
        V.Net.send('open_selected_slice');
        return;
      }
      if (el.id === 'm-btn-close-ch') { V.Net.send('close_challenge'); return; }
      if (el.id === 'ch-replay') {
        if (V.state.activeChallenge && V.state.activeChallenge.type === 'minigame_lentils') {
          V.Games.minigame_lentils.replay();
        } else if (V.state.activeChallenge && V.state.activeChallenge.type === 'minigame_race') {
          if (V.Games.minigame_race.primeTiltFromGesture) V.Games.minigame_race.primeTiltFromGesture();
          V.Games.minigame_race.replay();
        } else {
          V.Net.send('minigame_replay');
        }
        return;
      }
      if (el.hasAttribute('data-m-choice')) {
        V.Net.send('select_option', { index: parseInt(el.getAttribute('data-m-choice'), 10) });
        return;
      }
      if (el.hasAttribute('data-m-jolly')) {
        V.Net.send('surprise_action', { category: el.getAttribute('data-m-jolly') });
        return;
      }
      if (el.id === 'm-btn-surprise') {
        V.Net.send('surprise_action');
        return;
      }
      if (el.hasAttribute('data-cheer')) {
        V.Net.send('cheer', { kind: el.getAttribute('data-cheer') });
        V.sfx.click();
        V.showToast('Inviato alla TV!');
        return;
      }

      var cur = V.state.activeChallenge;
      if (cur) {
        var g = V.getGameHandler(cur.type);
        if (g && g.onClick && g.onClick(el)) return;
      }
    });

    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'm-create-name') draftName = e.target.value;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateIcons();
    V.initPostcardFallbacks();
    bindEvents();
    V.Mobile.render();
    V.Net.init();
  });
})(window.Veglione = window.Veglione || {});

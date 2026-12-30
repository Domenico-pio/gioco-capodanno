/* Store centralizzato, persistenza localStorage, gestione turni e timer */
(function (V) {
  'use strict';

  var CFG = V.CONFIG;

  function makeDefaultTeams() {
    var list = [];
    for (var i = 0; i < CFG.MAX_TEAMS; i++) {
      list.push({
        id: i,
        name: '',
        icon: CFG.DEFAULT_PAWNS[i] || 'calice',
        score: 0,
        pos: 0
      });
    }
    return list;
  }

  V.state = {
    mode: 'teams',
    teamCount: 4,
    currentTurn: 0,
    rolling: false,
    diceTimer: null,
    pendingTileId: null,
    moveMode: false,
    moveTargetTeam: 0,
    soloPawn: 'calice',
    soloPos: 0,
    tileStatus: {},
    teams: makeDefaultTeams(),
    diceMessage: '',

    /* Stato modale sfida corrente */
    activeTileId: null,
    modalRevealed: false,
    shuffledOptions: [],
    quizAttempts: 0,
    quizWrongIndices: [],
    focusedOptionIdx: 0,

    /* Mini-giochi */
    hmGuessed: [],
    hmWrong: 0,
    larinoLit: [false, false, false, false, false],
    larinoReplay: false,
    grapesEatenIds: [],
    grapeChewing: false,
    grapeChewTimer: null,
    grapesReplay: false,
    lentilsCollected: [],
    lentilsReplay: false,
    raceSteps: 0,
    raceReplay: false
  };

  V.normalizePawnId = function (val, fallback) {
    if (!val || typeof val !== 'string') return fallback || 'calice';
    if (V.PAWN_SVGS && V.PAWN_SVGS[val]) return val;
    if (CFG.PAWN_LEGACY_MAP[val]) return CFG.PAWN_LEGACY_MAP[val];
    return fallback || 'calice';
  };

  V.getTeamLabel = function (t, idx) {
    var nm = t && t.name ? String(t.name).trim() : '';
    return nm || ('Squadra ' + (idx + 1));
  };

  V.getCurrentActorLabel = function () {
    var s = V.state;
    if (s.mode === 'solo') return 'Famiglia';
    return V.getTeamLabel(s.teams[s.currentTurn], s.currentTurn);
  };

  V.allPlayersFinished = function () {
    var s = V.state;
    if (s.mode === 'solo') return s.soloPos >= CFG.MAX_TILE;
    for (var i = 0; i < s.teamCount; i++) {
      if (s.teams[i].pos < CFG.MAX_TILE) return false;
    }
    return true;
  };

  V.findNextActiveTeam = function (fromIdx) {
    var s = V.state;
    for (var step = 1; step <= s.teamCount; step++) {
      var cand = (fromIdx + step) % s.teamCount;
      if (s.teams[cand].pos < CFG.MAX_TILE) return cand;
    }
    return fromIdx;
  };

  V.clearActiveTimers = function () {
    if (V.state.diceTimer) {
      clearInterval(V.state.diceTimer);
      V.state.diceTimer = null;
    }
    V.state.rolling = false;
    if (V.state.grapeChewTimer) {
      clearTimeout(V.state.grapeChewTimer);
      V.state.grapeChewTimer = null;
    }
    V.state.grapeChewing = false;
  };

  V.saveState = function () {
    var s = V.state;
    try {
      localStorage.setItem(CFG.STORAGE_KEY, JSON.stringify({
        mode: s.mode,
        teamCount: s.teamCount,
        currentTurn: s.currentTurn,
        soloPawn: s.soloPawn,
        soloPos: s.soloPos,
        tileStatus: s.tileStatus,
        teams: s.teams
      }));
    } catch (e) {
      /* Ignora errori quota/sandbox */
    }
  };

  V.loadState = function () {
    var s = V.state;
    try {
      var raw = localStorage.getItem(CFG.STORAGE_KEY) || localStorage.getItem(CFG.LEGACY_STORAGE_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (d.mode === 'solo' || d.mode === 'teams') s.mode = d.mode;
      if (typeof d.teamCount === 'number' && d.teamCount >= CFG.MIN_TEAMS && d.teamCount <= CFG.MAX_TEAMS) {
        s.teamCount = d.teamCount;
      }
      if (typeof d.currentTurn === 'number') {
        s.currentTurn = Math.max(0, Math.min(s.teamCount - 1, d.currentTurn));
      }
      s.soloPawn = V.normalizePawnId(d.soloPawn, 'calice');
      if (typeof d.soloPos === 'number') {
        s.soloPos = Math.max(0, Math.min(CFG.MAX_TILE, d.soloPos));
      }
      if (d.tileStatus && typeof d.tileStatus === 'object') {
        s.tileStatus = d.tileStatus;
      }
      if (Array.isArray(d.teams)) {
        for (var i = 0; i < CFG.MAX_TEAMS; i++) {
          if (d.teams[i]) {
            s.teams[i].name = typeof d.teams[i].name === 'string'
              ? d.teams[i].name.slice(0, CFG.MAX_TEAM_NAME_LEN)
              : '';
            s.teams[i].icon = V.normalizePawnId(d.teams[i].icon, CFG.DEFAULT_PAWNS[i]);
            s.teams[i].score = typeof d.teams[i].score === 'number' ? Math.max(0, d.teams[i].score) : 0;
            s.teams[i].pos = typeof d.teams[i].pos === 'number'
              ? Math.max(0, Math.min(CFG.MAX_TILE, d.teams[i].pos))
              : 0;
          }
        }
      }
    } catch (e) {
      /* Ignora JSON corrotto o sandbox */
    }
  };

  V.setDefaultDiceMessage = function () {
    var s = V.state;
    if (V.allPlayersFinished()) {
      s.diceMessage = 'Tutti hanno raggiunto il 2027! Rivedi i fuochi o inizia una Nuova Partita.';
    } else if (s.pendingTileId !== null) {
      s.diceMessage = 'Casella #' + s.pendingTileId + ' pronta! Cliccala o premi Spazio per aprire la sfida.';
    } else {
      s.diceMessage = 'Tocca a ' + V.getCurrentActorLabel() + ': premi Spazio o Lancia il Dado • Trascina le pedine per spostarle';
    }
  };

  V.advanceTurnAfterAnswer = function () {
    var s = V.state;
    if (s.mode === 'teams' && !V.allPlayersFinished()) {
      s.currentTurn = V.findNextActiveTeam(s.currentTurn);
    }
    s.pendingTileId = null;
    V.setDefaultDiceMessage();
    V.saveState();
    if (V.renderAll) V.renderAll();
  };

  /* Completa una sfida mini-gioco assegnando il punto solo la prima volta */
  V.completeMinigameOnce = function (tileId, successMsg) {
    var s = V.state;
    var firstTime = !s.tileStatus[tileId];
    if (firstTime) {
      s.tileStatus[tileId] = 'ok';
      s.modalRevealed = true;
      if (s.mode === 'teams') {
        s.teams[s.currentTurn].score += 1;
      }
      V.sfx.ok();
      setTimeout(function () { V.sfx.pop(); }, 180);
      V.launchFireworks(4);
      var suffix = s.mode === 'teams' ? ' (+1 punto)' : '!';
      V.showToast(successMsg + suffix);
      V.advanceTurnAfterAnswer();
    } else {
      V.sfx.ok();
      V.launchFireworks(3);
      V.showToast(successMsg + ' (modalità rigioca)');
    }
  };

  V.resetGame = function () {
    var s = V.state;
    V.clearActiveTimers();
    s.soloPos = 0;
    s.pendingTileId = null;
    s.tileStatus = {};
    s.currentTurn = 0;
    s.moveMode = false;
    s.activeTileId = null;
    for (var i = 0; i < s.teams.length; i++) {
      s.teams[i].pos = 0;
      s.teams[i].score = 0;
    }
    V.setDefaultDiceMessage();
    V.saveState();
    if (V.closeChallenge) V.closeChallenge();
    if (V.closeFinishCelebration) V.closeFinishCelebration();
    V.sfx.ok();
    if (V.renderAll) V.renderAll();
    V.showToast('Nuova partita iniziata! Tutti alla casella 0.');
  };
})(window.Veglione = window.Veglione || {});

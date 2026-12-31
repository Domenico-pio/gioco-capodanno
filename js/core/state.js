/* Store centralizzato Ruota Trivial — obiettivo punti, mazzo anti-ripetizione, bonus x2 */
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
        score: 0
      });
    }
    return list;
  }

  V.state = {
    mode: 'teams',
    teamCount: 4,
    targetScore: CFG.DEFAULT_TARGET_SCORE,
    currentTurn: 0,
    soloPawn: 'calice',
    soloScore: 0,
    roundsPlayed: 0,
    teams: makeDefaultTeams(),
    usedPoolIds: {},
    celebratedWinners: {},

    /* Stato Ruota */
    wheelAngle: 0,
    spinning: false,
    selectedSliceId: null,
    statusMessage: '',

    /* Stato Sfida Corrente (estratta dall'archivio) */
    activeChallenge: null,
    activeChallengeResolved: false, /* false | 'ok' | 'wrong' */
    modalRevealed: false,
    shuffledOptions: [],
    quizAttempts: 0,
    quizWrongIndices: [],
    focusedOptionIdx: 0,
    bonusMultiplier: 1,
    jollyChooseCategory: false,

    /* Mini-giochi */
    hmGuessed: [],
    hmWrong: 0,
    larinoLit: [false, false, false, false, false],
    larinoReplay: false,
    grapesScore: 0,
    grapesTray: [],
    grapeFaceState: 'idle', /* 'idle' | 'chew' | 'gross' | 'win' */
    grapeFaceTimer: null,
    grapesReplay: false,
    lentilsCollectedCount: 0,
    lentilsTarget: CFG.LENTILS_TARGET,
    lentilsReplay: false,
    raceProgress: 0,
    raceMeters: 0,
    raceReplay: false
  };

  var grapeUidCounter = 1;
  V.generateGrapesTray = function () {
    var size = CFG.GRAPES_TRAY_SIZE || 5;
    var minGood = CFG.GRAPES_MIN_GOOD || 2;
    var goodIdxs = {};
    while (Object.keys(goodIdxs).length < minGood) {
      goodIdxs[Math.floor(Math.random() * size)] = true;
    }
    var baseXs = [10, 30, 50, 70, 90];
    var startHigh = Math.random() < 0.5;
    var spots = baseXs.map(function (bx, i) {
      var high = (i % 2 === 0) ? startHigh : !startHigh;
      return {
        x: Math.max(9, Math.min(91, Math.round(bx + (Math.random() - 0.5) * 6))),
        y: high ? Math.round(18 + Math.random() * 8) : Math.round(72 + Math.random() * 8)
      };
    });
    spots = V.shuffleArray(spots);

    var tray = [];
    for (var i = 0; i < size; i++) {
      tray.push({
        uid: 'g_' + (grapeUidCounter++) + '_' + Math.floor(Math.random() * 999),
        bad: goodIdxs[i] ? false : (Math.random() < 0.55),
        x: spots[i].x,
        y: spots[i].y,
        rot: Math.round((Math.random() - 0.5) * 28)
      });
    }
    return tray;
  };

  V.replaceGrapeSlot = function (tray, slotIdx) {
    var minGood = CFG.GRAPES_MIN_GOOD || 2;
    var otherGood = 0;
    for (var i = 0; i < tray.length; i++) {
      if (i !== slotIdx && tray[i] && !tray[i].bad) otherGood += 1;
    }
    var mustBeGood = otherGood < minGood;
    tray[slotIdx] = {
      uid: 'g_' + (grapeUidCounter++) + '_' + Math.floor(Math.random() * 999),
      bad: mustBeGood ? false : (Math.random() < 0.55)
    };
    return tray;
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

  V.clearActiveTimers = function () {
    if (V.state.grapeFaceTimer) {
      clearTimeout(V.state.grapeFaceTimer);
      V.state.grapeFaceTimer = null;
    }
    V.state.grapeFaceState = 'idle';
    if (V.Games && V.Games.minigame_lentils && V.Games.minigame_lentils.stop) {
      V.Games.minigame_lentils.stop();
    }
    if (V.Games && V.Games.minigame_race && V.Games.minigame_race.stop) {
      V.Games.minigame_race.stop();
    }
    if (V.stopWheelSpin) V.stopWheelSpin();
  };

  V.saveState = function () {
    var s = V.state;
    try {
      localStorage.setItem(CFG.STORAGE_KEY, JSON.stringify({
        mode: s.mode,
        teamCount: s.teamCount,
        targetScore: s.targetScore,
        currentTurn: s.currentTurn,
        soloPawn: s.soloPawn,
        soloScore: s.soloScore,
        roundsPlayed: s.roundsPlayed,
        teams: s.teams,
        usedPoolIds: s.usedPoolIds,
        celebratedWinners: s.celebratedWinners,
        wheelAngle: s.wheelAngle,
        bonusMultiplier: s.bonusMultiplier,
        jollyChooseCategory: s.jollyChooseCategory
      }));
    } catch (e) {
      /* Sandbox/quota */
    }
  };

  V.loadState = function () {
    var s = V.state;
    try {
      var raw = localStorage.getItem(CFG.STORAGE_KEY);
      if (!raw) {
        for (var k = 0; k < CFG.LEGACY_STORAGE_KEYS.length; k++) {
          var leg = localStorage.getItem(CFG.LEGACY_STORAGE_KEYS[k]);
          if (leg) {
            var ld = JSON.parse(leg);
            if (ld.mode === 'solo' || ld.mode === 'teams') s.mode = ld.mode;
            if (typeof ld.teamCount === 'number' && ld.teamCount >= CFG.MIN_TEAMS && ld.teamCount <= CFG.MAX_TEAMS) {
              s.teamCount = ld.teamCount;
            }
            s.soloPawn = V.normalizePawnId(ld.soloPawn, 'calice');
            if (Array.isArray(ld.teams)) {
              for (var j = 0; j < CFG.MAX_TEAMS; j++) {
                if (ld.teams[j]) {
                  s.teams[j].name = typeof ld.teams[j].name === 'string'
                    ? ld.teams[j].name.slice(0, CFG.MAX_TEAM_NAME_LEN)
                    : '';
                  s.teams[j].icon = V.normalizePawnId(ld.teams[j].icon, CFG.DEFAULT_PAWNS[j]);
                }
              }
            }
            break;
          }
        }
        return;
      }

      var d = JSON.parse(raw);
      if (d.mode === 'solo' || d.mode === 'teams') s.mode = d.mode;
      if (typeof d.teamCount === 'number' && d.teamCount >= CFG.MIN_TEAMS && d.teamCount <= CFG.MAX_TEAMS) {
        s.teamCount = d.teamCount;
      }
      if (typeof d.targetScore === 'number' && CFG.TARGET_SCORE_OPTIONS.indexOf(d.targetScore) !== -1) {
        s.targetScore = d.targetScore;
      }
      if (typeof d.currentTurn === 'number') {
        s.currentTurn = Math.max(0, Math.min(s.teamCount - 1, d.currentTurn));
      }
      s.soloPawn = V.normalizePawnId(d.soloPawn, 'calice');
      if (typeof d.soloScore === 'number') s.soloScore = Math.max(0, d.soloScore);
      if (typeof d.roundsPlayed === 'number') s.roundsPlayed = Math.max(0, d.roundsPlayed);
      if (typeof d.wheelAngle === 'number' && isFinite(d.wheelAngle)) s.wheelAngle = d.wheelAngle;
      if (d.bonusMultiplier === 2) s.bonusMultiplier = 2;
      if (d.jollyChooseCategory === true) s.jollyChooseCategory = true;
      if (d.usedPoolIds && typeof d.usedPoolIds === 'object') s.usedPoolIds = d.usedPoolIds;
      if (d.celebratedWinners && typeof d.celebratedWinners === 'object') s.celebratedWinners = d.celebratedWinners;
      if (Array.isArray(d.teams)) {
        for (var i = 0; i < CFG.MAX_TEAMS; i++) {
          if (d.teams[i]) {
            s.teams[i].name = typeof d.teams[i].name === 'string'
              ? d.teams[i].name.slice(0, CFG.MAX_TEAM_NAME_LEN)
              : '';
            s.teams[i].icon = V.normalizePawnId(d.teams[i].icon, CFG.DEFAULT_PAWNS[i]);
            s.teams[i].score = typeof d.teams[i].score === 'number' ? Math.max(0, d.teams[i].score) : 0;
          }
        }
      }
    } catch (e) {
      /* Ignora JSON corrotto */
    }
  };

  V.setDefaultStatusMessage = function () {
    var s = V.state;
    if (s.selectedSliceId !== null) {
      var sl = V.WHEEL_SLICES[s.selectedSliceId - 1];
      var cat = sl ? V.CATEGORIES[sl.category] : null;
      s.statusMessage = 'Spicchio #' + s.selectedSliceId + ' (' + (cat ? cat.shortLabel : '') + ') pronto! Premi Apri Sfida o Spazio.';
    } else if (s.jollyChooseCategory) {
      s.statusMessage = 'JOLLY attivo! Scegli la categoria nella legenda o gira la ruota.';
    } else if (s.bonusMultiplier > 1) {
      s.statusMessage = 'BONUS ×2 attivo! La prossima sfida vinta vale doppio.';
    } else {
      s.statusMessage = 'Tocca a ' + V.getCurrentActorLabel() + ': premi Spazio o Gira la Ruota!';
    }
  };

  V.checkTargetReached = function () {
    var s = V.state;
    if (s.targetScore <= 0) return null;
    if (s.mode === 'solo') {
      if (s.soloScore >= s.targetScore && !s.celebratedWinners.solo) {
        s.celebratedWinners.solo = true;
        return 'Obiettivo ' + s.targetScore + ' sfide completato!';
      }
      return null;
    }
    var idx = s.currentTurn;
    if (s.teams[idx].score >= s.targetScore && !s.celebratedWinners[idx]) {
      s.celebratedWinners[idx] = true;
      return 'Vince ' + V.getTeamLabel(s.teams[idx], idx) + ' (' + s.teams[idx].score + ' pt)!';
    }
    return null;
  };

  /* Assegna punti rispettando Bonus x2 e controlla obiettivo vittoria */
  V.awardPoints = function (basePoints) {
    var s = V.state;
    var mult = s.bonusMultiplier || 1;
    var pts = basePoints * mult;
    s.bonusMultiplier = 1;

    if (s.mode === 'teams') {
      s.teams[s.currentTurn].score += pts;
    } else {
      s.soloScore += pts;
    }

    var winnerSub = V.checkTargetReached();
    if (winnerSub) {
      setTimeout(function () {
        V.triggerFinishCelebration(winnerSub);
      }, 900);
    }
    return pts;
  };

  V.advanceTurn = function (keepSameTeam) {
    var s = V.state;
    if (!keepSameTeam && s.mode === 'teams') {
      s.currentTurn = (s.currentTurn + 1) % s.teamCount;
    }
    s.selectedSliceId = null;
    s.roundsPlayed += 1;
    V.setDefaultStatusMessage();
    V.saveState();
    if (V.renderAll) V.renderAll();
  };

  V.completeActiveMinigame = function (successMsg) {
    var s = V.state;
    if (!s.activeChallengeResolved) {
      s.activeChallengeResolved = 'ok';
      s.modalRevealed = true;
      var pts = V.awardPoints(1);
      V.sfx.ok();
      setTimeout(function () { V.sfx.pop(); }, 180);
      V.launchFireworks(4);
      var suffix = s.mode === 'teams'
        ? (pts > 1 ? ' (+' + pts + ' punti BONUS ×2!)' : ' (+1 punto)')
        : '!';
      V.showToast(successMsg + suffix);
      V.advanceTurn(false);
    } else {
      V.sfx.ok();
      V.launchFireworks(3);
      V.showToast(successMsg + ' (modalità rigioca)');
    }
  };

  V.resetGame = function () {
    var s = V.state;
    V.clearActiveTimers();
    s.currentTurn = 0;
    s.soloScore = 0;
    s.roundsPlayed = 0;
    s.selectedSliceId = null;
    s.activeChallenge = null;
    s.activeChallengeResolved = false;
    s.usedPoolIds = {};
    s.celebratedWinners = {};
    s.bonusMultiplier = 1;
    s.jollyChooseCategory = false;
    for (var i = 0; i < s.teams.length; i++) {
      s.teams[i].score = 0;
    }
    V.setDefaultStatusMessage();
    V.saveState();
    if (V.closeChallenge) V.closeChallenge();
    if (V.closeFinishCelebration) V.closeFinishCelebration();
    V.sfx.ok();
    if (V.renderAll) V.renderAll();
    V.showToast('Nuova partita iniziata! Tutti a 0 punti.');
  };
})(window.Veglione = window.Veglione || {});

/* Client WebSocket multiplayer — si attiva solo quando servito via HTTP/HTTPS (su file:// resta offline) */
(function (V) {
  'use strict';

  var MY_TEAM_KEY = 'veglione_my_team_id';
  var ws = null;
  var connected = false;
  var reconnectMs = 1000;
  var reconnectTimer = null;

  var isHttp = location.protocol === 'http:' || location.protocol === 'https:';
  var params = new URLSearchParams(location.search || '');
  var isFullFromMobile = params.get('view') === 'full';
  var role = (window.VEGLIONE_PAGE === 'mobile' || isFullFromMobile) ? 'player' : 'host';

  var savedTeamRaw = null;
  try {
    savedTeamRaw = params.has('team') ? params.get('team') : localStorage.getItem(MY_TEAM_KEY);
  } catch (e) { /* ignore */ }
  var myTeamId = (savedTeamRaw !== null && savedTeamRaw !== '' && !isNaN(parseInt(savedTeamRaw, 10)))
    ? parseInt(savedTeamRaw, 10)
    : null;

  var meta = { teamCounts: {}, totalPhones: 0, totalHosts: 0 };
  var imageMap = {};

  function saveMyTeam(id) {
    myTeamId = (typeof id === 'number' && !isNaN(id)) ? id : null;
    try {
      if (myTeamId === null) localStorage.removeItem(MY_TEAM_KEY);
      else localStorage.setItem(MY_TEAM_KEY, String(myTeamId));
    } catch (e) { /* ignore */ }
  }

  function applyEvent(ev) {
    if (!ev) return;
    if (ev.sfx && V.sfx && V.sfx[ev.sfx]) V.sfx[ev.sfx]();
    if (ev.note && V.sfx && V.sfx.note) V.sfx.note(ev.note);
    if (ev.fireworks && V.launchFireworks) V.launchFireworks(ev.fireworks);
    if (ev.toast && V.showToast) V.showToast(ev.toast);
    if (ev.grapeFace && V.Games && V.Games.minigame_grapes && V.Games.minigame_grapes.triggerFaceState) {
      V.Games.minigame_grapes.triggerFaceState(ev.grapeFace);
    }
  }

  function syncStateFromServer(serverState, ev) {
    var s = V.state;
    var prevChallengeId = s.activeChallenge ? s.activeChallenge.instanceId : null;
    var prevFinishOpen = document.getElementById('finish-overlay')
      ? !document.getElementById('finish-overlay').classList.contains('hidden')
      : false;

    s.mode = serverState.mode;
    s.teamCount = serverState.teamCount;
    s.targetScore = serverState.targetScore;
    s.currentTurn = serverState.currentTurn;
    s.soloPawn = serverState.soloPawn;
    s.soloScore = serverState.soloScore;
    s.roundsPlayed = serverState.roundsPlayed;
    s.teams = serverState.teams;
    s.usedPoolIds = serverState.usedPoolIds || {};
    s.celebratedWinners = serverState.celebratedWinners || {};
    if (!s.spinning) {
      s.wheelAngle = serverState.wheelAngle;
    }
    s.spinning = !!serverState.spinning;
    s.selectedSliceId = serverState.selectedSliceId;
    s.statusMessage = serverState.statusMessage || '';

    s.activeChallenge = serverState.activeChallenge || null;
    s.activeChallengeResolved = serverState.activeChallengeResolved || false;
    s.modalRevealed = !!serverState.modalRevealed;
    s.shuffledOptions = serverState.shuffledOptions || [];
    s.quizAttempts = serverState.quizAttempts || 0;
    s.quizWrongIndices = serverState.quizWrongIndices || [];
    s.bonusMultiplier = serverState.bonusMultiplier || 1;
    s.jollyChooseCategory = !!serverState.jollyChooseCategory;

    s.hmGuessed = serverState.hmGuessed || [];
    s.hmWrong = serverState.hmWrong || 0;
    s.larinoLit = serverState.larinoLit || [false, false, false, false, false];
    s.larinoReplay = !!serverState.larinoReplay;
    s.grapesScore = serverState.grapesScore || 0;
    if (Array.isArray(serverState.grapesTray) && serverState.grapesTray.length === 5) {
      s.grapesTray = serverState.grapesTray;
    }
    if (!ev || !ev.grapeFace) {
      s.grapeFaceState = serverState.grapeFaceState || 'idle';
    }
    s.grapesReplay = !!serverState.grapesReplay;
    s.lentilsCollectedCount = serverState.lentilsCollectedCount || 0;
    s.lentilsTarget = serverState.lentilsTarget || V.CONFIG.LENTILS_TARGET;
    s.lentilsReplay = !!serverState.lentilsReplay;
    s.raceProgress = serverState.raceProgress || 0;
    s.raceMeters = serverState.raceMeters || 0;
    s.raceReplay = !!serverState.raceReplay;

    applyEvent(ev);

    if (window.VEGLIONE_PAGE === 'mobile' && V.Mobile && V.Mobile.render) {
      V.Mobile.render();
      return;
    }

    /* Aggiornamento schermata TV / Vista Completa */
    var chModal = document.getElementById('challenge-modal');
    var curChallengeId = s.activeChallenge ? s.activeChallenge.instanceId : null;
    var challengeChanged = prevChallengeId !== curChallengeId;

    if (s.activeChallenge && chModal) {
      if (V.syncChallengeModalSize) V.syncChallengeModalSize(s.activeChallenge);
      if (challengeChanged) {
        s.focusedOptionIdx = 0;
        var card = document.getElementById('challenge-card');
        var cat = V.CATEGORIES[s.activeChallenge.category];
        if (card && cat) {
          card.style.borderColor = cat.accentHex;
          card.style.boxShadow = '0 0 0 1px ' + cat.accentHex + '66, 0 24px 60px rgba(0,0,0,0.75)';
        }
        chModal.classList.remove('hidden');
        chModal.classList.add('flex');
        if (s.activeChallenge.type === 'minigame_lentils' && V.Games.minigame_lentils) {
          V.Games.minigame_lentils.init();
        }
        if (s.activeChallenge.type === 'minigame_race' && V.Games.minigame_race) {
          V.Games.minigame_race.init();
        }
      }
      V.renderAll();
      /* Evita di ricreare i canvas live (Lenticchie / Trenino) durante il gioco attivo */
      if ((s.activeChallenge.type === 'minigame_lentils' || s.activeChallenge.type === 'minigame_race') && !challengeChanged) {
        var badge = document.getElementById('lentils-counter-badge');
        if (badge) badge.textContent = s.lentilsCollectedCount + ' / ' + s.lentilsTarget + ' in pentola';
        var footerEl = document.getElementById('ch-footer-slot');
        if (footerEl && V.renderChallengeActions) {
          footerEl.innerHTML = V.renderChallengeActions(s.activeChallenge);
        }
      } else {
        V.renderChallengeBody();
      }
    } else if (chModal && !chModal.classList.contains('hidden')) {
      if (V.Games && V.Games.minigame_lentils && V.Games.minigame_lentils.stop) V.Games.minigame_lentils.stop();
      if (V.Games && V.Games.minigame_race && V.Games.minigame_race.stop) V.Games.minigame_race.stop();
      if (V.syncChallengeModalSize) V.syncChallengeModalSize(null);
      chModal.classList.add('hidden');
      chModal.classList.remove('flex');
      V.renderAll();
    } else {
      if (V.syncChallengeModalSize) V.syncChallengeModalSize(null);
      V.renderAll();
    }

    var fin = serverState.finishOverlay || { open: false, subtitle: '' };
    if (fin.open && !prevFinishOpen && V.triggerFinishCelebration) {
      V.triggerFinishCelebration(fin.subtitle || '');
    } else if (!fin.open && prevFinishOpen && V.closeFinishCelebration) {
      V.closeFinishCelebration();
    }

    if (V.updateConnectBadge) V.updateConnectBadge();
    if (V.renderConnectModalTeams) V.renderConnectModalTeams();
  }

  function connect() {
    if (!isHttp) return;
    var proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    var url = proto + '//' + location.host + '/ws';
    try {
      ws = new WebSocket(url);
    } catch (e) {
      scheduleReconnect();
      return;
    }

    ws.onopen = function () {
      connected = true;
      reconnectMs = 1000;
      ws.send(JSON.stringify({ type: 'hello', role: role, teamId: myTeamId }));
      if (V.updateConnectBadge) V.updateConnectBadge();
      if (V.Mobile && V.Mobile.render) V.Mobile.render();
    };

    ws.onmessage = function (e) {
      var msg;
      try { msg = JSON.parse(e.data); } catch (err) { return; }

      if (msg.type === 'state') {
        if (msg.meta) meta = msg.meta;
        if (msg.imageMap && typeof msg.imageMap === 'object') imageMap = msg.imageMap;
        if (typeof msg.yourTeamId === 'number') saveMyTeam(msg.yourTeamId);
        syncStateFromServer(msg.state, msg.event);
        return;
      }
      if (msg.type === 'meta') {
        meta = msg.meta || meta;
        if (V.renderScoreboard) V.renderScoreboard();
        if (V.updateConnectBadge) V.updateConnectBadge();
        if (V.renderConnectModalTeams) V.renderConnectModalTeams();
        if (V.Mobile && V.Mobile.render) V.Mobile.render();
        return;
      }
      if (msg.type === 'joined') {
        saveMyTeam(msg.teamId);
        if (V.Mobile && V.Mobile.onJoined) V.Mobile.onJoined(msg.teamId);
        return;
      }
      if (msg.type === 'error') {
        if (V.showToast) V.showToast(msg.message || 'Errore');
        if (V.Mobile && V.Mobile.showError) V.Mobile.showError(msg.message || 'Errore');
        return;
      }
      if (msg.type === 'wheel_spin') {
        if (window.VEGLIONE_PAGE !== 'mobile' && V.animateWheelTo) {
          V.animateWheelTo(msg.spinPayload);
        }
        return;
      }
      if (msg.type === 'lentils_frame') {
        if (V.Games && V.Games.minigame_lentils && V.Games.minigame_lentils.applyRemoteFrame) {
          V.Games.minigame_lentils.applyRemoteFrame(msg);
        }
        return;
      }
      if (msg.type === 'race_frame') {
        if (V.Games && V.Games.minigame_race && V.Games.minigame_race.applyRemoteFrame) {
          V.Games.minigame_race.applyRemoteFrame(msg);
        }
        return;
      }
      if (msg.type === 'cheer') {
        if (window.VEGLIONE_PAGE !== 'mobile' && V.spawnCheerBubble) {
          V.spawnCheerBubble(msg);
        }
        return;
      }
      if (msg.type === 'fx') {
        applyEvent(msg);
      }
    };

    ws.onclose = function () {
      connected = false;
      if (V.updateConnectBadge) V.updateConnectBadge();
      if (V.Mobile && V.Mobile.render) V.Mobile.render();
      scheduleReconnect();
    };

    ws.onerror = function () {
      try { ws.close(); } catch (err) { /* ignore */ }
    };
  }

  function scheduleReconnect() {
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(function () {
      reconnectTimer = null;
      reconnectMs = Math.min(5000, reconnectMs + 800);
      connect();
    }, reconnectMs);
  }

  V.Net = {
    isServerMode: function () { return isHttp; },
    isConnected: function () { return connected && ws && ws.readyState === 1; },
    isHost: function () { return role === 'host'; },
    isFullFromMobile: function () { return isFullFromMobile; },
    getMyTeamId: function () { return myTeamId; },
    setMyTeamId: saveMyTeam,
    getMeta: function () { return meta; },
    getImageUrl: function (slug) {
      if (!slug) return null;
      return imageMap[String(slug).toLowerCase()] || null;
    },
    canActLocally: function () {
      if (!this.isConnected()) return true;
      if (role === 'host') return true;
      if (V.state.mode === 'solo') return true;
      return myTeamId !== null && myTeamId === V.state.currentTurn;
    },
    send: function (type, payload) {
      if (!this.isConnected()) return false;
      var body = Object.assign({ type: type }, payload || {});
      try {
        ws.send(JSON.stringify(body));
        return true;
      } catch (e) {
        return false;
      }
    },
    init: function () {
      if (isHttp && typeof fetch === 'function') {
        fetch('/api/images')
          .then(function (r) { return r.json(); })
          .then(function (m) { if (m && typeof m === 'object') imageMap = m; })
          .catch(function () {});
      }
      connect();
    }
  };
})(window.Veglione = window.Veglione || {});

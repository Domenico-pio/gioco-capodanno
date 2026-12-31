/* Motore stanza multiplayer autorevole — unica fonte di verità per TV e Smartphone */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { scanImageMap } = require('./network');

const ROOT = path.resolve(__dirname, '..');
const STATE_FILE = path.join(__dirname, 'room-state.json');

function loadSharedGameData() {
  const sandbox = {
    window: {},
    document: { addEventListener: () => {} },
    console
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);

  const files = [
    'js/config.js',
    'js/icons.js',
    'js/data/postcards.js',
    'js/data/wheel.js',
    'js/data/challenge-pool.js'
  ];
  for (const rel of files) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, sandbox, { filename: rel });
  }
  return sandbox.Veglione;
}

class GameRoom {
  constructor() {
    this.V = loadSharedGameData();
    this.CFG = this.V.CONFIG;
    this.clients = new Set();
    this.spinFinishTimer = null;
    this.nextClientId = 1;
    this.state = this.createInitialState();
    this.loadPersisted();
  }

  makeDefaultTeams() {
    const list = [];
    for (let i = 0; i < this.CFG.MAX_TEAMS; i++) {
      list.push({
        id: i,
        name: '',
        icon: this.CFG.DEFAULT_PAWNS[i] || 'calice',
        score: 0
      });
    }
    return list;
  }

  createInitialState() {
    return {
      mode: 'teams',
      teamCount: 4,
      targetScore: this.CFG.DEFAULT_TARGET_SCORE,
      currentTurn: 0,
      soloPawn: 'calice',
      soloScore: 0,
      roundsPlayed: 0,
      teams: this.makeDefaultTeams(),
      usedPoolIds: {},
      celebratedWinners: {},

      wheelAngle: 0,
      spinning: false,
      spinPayload: null,
      selectedSliceId: null,
      statusMessage: '',

      activeChallenge: null,
      activeChallengeResolved: false,
      modalRevealed: false,
      shuffledOptions: [],
      quizAttempts: 0,
      quizWrongIndices: [],
      bonusMultiplier: 1,
      jollyChooseCategory: false,

      hmGuessed: [],
      hmWrong: 0,
      larinoLit: [false, false, false, false, false],
      larinoReplay: false,
      grapesScore: 0,
      grapesTray: this.generateGrapesTray(),
      grapeFaceState: 'idle',
      grapesReplay: false,
      lentilsCollectedCount: 0,
      lentilsTarget: this.CFG.LENTILS_TARGET,
      lentilsReplay: false,
      raceProgress: 0,
      raceMeters: 0,
      raceReplay: false,

      finishOverlay: { open: false, subtitle: '' }
    };
  }

  generateGrapesTray() {
    const size = this.CFG.GRAPES_TRAY_SIZE || 5;
    const minGood = this.CFG.GRAPES_MIN_GOOD || 2;
    const goodIdxs = new Set();
    while (goodIdxs.size < minGood) goodIdxs.add(Math.floor(Math.random() * size));

    /* 5 fasce X ben separate + Y sfalsate (zero overlap sia su TV sia su mobile 390px!) */
    const baseXs = [10, 30, 50, 70, 90];
    const startHigh = Math.random() < 0.5;
    const spots = baseXs.map((bx, i) => {
      const high = (i % 2 === 0) ? startHigh : !startHigh;
      return {
        x: Math.max(9, Math.min(91, Math.round(bx + (Math.random() - 0.5) * 6))),
        y: high ? Math.round(18 + Math.random() * 8) : Math.round(72 + Math.random() * 8)
      };
    });
    const shuffledSpots = this.V.shuffleArray(spots);

    const tray = [];
    for (let i = 0; i < size; i++) {
      tray.push({
        uid: 'g_' + Date.now() + '_' + i + '_' + Math.floor(Math.random() * 9999),
        bad: goodIdxs.has(i) ? false : (Math.random() < 0.55),
        x: shuffledSpots[i].x,
        y: shuffledSpots[i].y,
        rot: Math.round((Math.random() - 0.5) * 28)
      });
    }
    return tray;
  }

  replaceGrapeSlot(tray, slotIdx) {
    const minGood = this.CFG.GRAPES_MIN_GOOD || 2;
    let otherGood = 0;
    for (let i = 0; i < tray.length; i++) {
      if (i !== slotIdx && tray[i] && !tray[i].bad) otherGood += 1;
    }
    tray[slotIdx] = {
      uid: 'g_' + Date.now() + '_' + slotIdx + '_' + Math.floor(Math.random() * 9999),
      bad: otherGood < minGood ? false : (Math.random() < 0.55)
    };
  }

  normalizePawn(val, fallback) {
    if (val && typeof val === 'string' && this.V.PAWN_SVGS[val]) return val;
    if (val && this.CFG.PAWN_LEGACY_MAP[val]) return this.CFG.PAWN_LEGACY_MAP[val];
    return fallback || 'calice';
  }

  getTeamLabel(idx) {
    const t = this.state.teams[idx];
    const nm = t && t.name ? String(t.name).trim() : '';
    return nm || ('Squadra ' + (idx + 1));
  }

  loadPersisted() {
    try {
      if (!fs.existsSync(STATE_FILE)) return;
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const d = JSON.parse(raw);
      const s = this.state;
      if (d.mode === 'solo' || d.mode === 'teams') s.mode = d.mode;
      if (typeof d.teamCount === 'number' && d.teamCount >= this.CFG.MIN_TEAMS && d.teamCount <= this.CFG.MAX_TEAMS) {
        s.teamCount = d.teamCount;
      }
      if (typeof d.targetScore === 'number' && this.CFG.TARGET_SCORE_OPTIONS.includes(d.targetScore)) {
        s.targetScore = d.targetScore;
      }
      if (typeof d.currentTurn === 'number') {
        s.currentTurn = Math.max(0, Math.min(s.teamCount - 1, d.currentTurn));
      }
      s.soloPawn = this.normalizePawn(d.soloPawn, 'calice');
      if (typeof d.soloScore === 'number') s.soloScore = Math.max(0, d.soloScore);
      if (typeof d.roundsPlayed === 'number') s.roundsPlayed = Math.max(0, d.roundsPlayed);
      if (typeof d.wheelAngle === 'number' && isFinite(d.wheelAngle)) s.wheelAngle = d.wheelAngle;
      if (d.bonusMultiplier === 2) s.bonusMultiplier = 2;
      if (d.jollyChooseCategory === true) s.jollyChooseCategory = true;
      if (d.usedPoolIds && typeof d.usedPoolIds === 'object') s.usedPoolIds = d.usedPoolIds;
      if (d.celebratedWinners && typeof d.celebratedWinners === 'object') s.celebratedWinners = d.celebratedWinners;
      if (Array.isArray(d.teams)) {
        for (let i = 0; i < this.CFG.MAX_TEAMS; i++) {
          if (d.teams[i]) {
            s.teams[i].name = typeof d.teams[i].name === 'string'
              ? d.teams[i].name.slice(0, this.CFG.MAX_TEAM_NAME_LEN)
              : '';
            s.teams[i].icon = this.normalizePawn(d.teams[i].icon, this.CFG.DEFAULT_PAWNS[i]);
            s.teams[i].score = typeof d.teams[i].score === 'number' ? Math.max(0, d.teams[i].score) : 0;
          }
        }
      }
    } catch (e) {
      /* Ignora file di stato corrotto */
    }
  }

  persist() {
    try {
      const s = this.state;
      fs.writeFileSync(STATE_FILE, JSON.stringify({
        mode: s.mode,
        teamCount: s.teamCount,
        targetScore: s.targetScore,
        currentTurn: s.currentTurn,
        soloPawn: s.soloPawn,
        soloScore: s.soloScore,
        roundsPlayed: s.roundsPlayed,
        wheelAngle: s.wheelAngle,
        bonusMultiplier: s.bonusMultiplier,
        jollyChooseCategory: s.jollyChooseCategory,
        usedPoolIds: s.usedPoolIds,
        celebratedWinners: s.celebratedWinners,
        teams: s.teams
      }, null, 2), 'utf8');
    } catch (e) {
      /* Ignora errori disco */
    }
  }

  getConnectionMeta() {
    const teamCounts = {};
    let totalPhones = 0;
    let totalHosts = 0;
    for (const c of this.clients) {
      if (c.role === 'host') totalHosts += 1;
      else {
        totalPhones += 1;
        if (typeof c.teamId === 'number' && c.teamId >= 0) {
          teamCounts[c.teamId] = (teamCounts[c.teamId] || 0) + 1;
        }
      }
    }
    return { teamCounts, totalPhones, totalHosts };
  }

  sendTo(client, payload) {
    if (client.ws && client.ws.readyState === 1) {
      try {
        client.ws.send(JSON.stringify(payload));
      } catch (e) {
        /* ignore */
      }
    }
  }

  broadcast(payload, exceptClient) {
    const encoded = JSON.stringify(payload);
    for (const c of this.clients) {
      if (exceptClient && c === exceptClient) continue;
      if (c.ws && c.ws.readyState === 1) {
        try {
          c.ws.send(encoded);
        } catch (e) {
          /* ignore */
        }
      }
    }
  }

  broadcastState(event) {
    this.updateStatusMessage();
    this.persist();
    this.broadcast({
      type: 'state',
      state: this.state,
      meta: this.getConnectionMeta(),
      imageMap: scanImageMap(ROOT),
      event: event || null
    });
  }

  updateStatusMessage() {
    const s = this.state;
    if (s.spinning) {
      s.statusMessage = 'La ruota gira... quale categoria uscirà?';
    } else if (s.selectedSliceId !== null) {
      const sl = this.V.WHEEL_SLICES[s.selectedSliceId - 1];
      const cat = sl ? this.V.CATEGORIES[sl.category] : null;
      s.statusMessage = 'Spicchio #' + s.selectedSliceId + ' (' + (cat ? cat.shortLabel : '') + ') pronto! Premi Apri Sfida o Spazio.';
    } else if (s.jollyChooseCategory) {
      s.statusMessage = 'JOLLY attivo! Scegli la categoria o gira la ruota.';
    } else if (s.bonusMultiplier > 1) {
      s.statusMessage = 'BONUS ×2 attivo! La prossima sfida vinta vale doppio.';
    } else {
      const actor = s.mode === 'solo' ? 'Famiglia' : this.getTeamLabel(s.currentTurn);
      s.statusMessage = 'Tocca a ' + actor + ': premi Spazio o Gira la Ruota!';
    }
  }

  addClient(ws) {
    const client = {
      id: this.nextClientId++,
      ws,
      role: 'player',
      teamId: null,
      lastCheerAt: 0
    };
    this.clients.add(client);
    return client;
  }

  removeClient(client) {
    this.clients.delete(client);
    this.broadcast({
      type: 'meta',
      meta: this.getConnectionMeta()
    });
  }

  canAct(client) {
    if (client.role === 'host') return true;
    if (this.state.mode === 'solo') return true;
    return typeof client.teamId === 'number' && client.teamId === this.state.currentTurn;
  }

  drawFromCategory(catId) {
    const pool = this.V.CHALLENGE_POOL[catId];
    if (!pool || pool.length === 0) return { challenge: null, reshuffled: false };
    const s = this.state;
    if (!Array.isArray(s.usedPoolIds[catId])) s.usedPoolIds[catId] = [];
    const used = s.usedPoolIds[catId];
    let available = pool.filter((item) => !used.includes(item.id));
    let reshuffled = false;
    if (available.length === 0) {
      s.usedPoolIds[catId] = [];
      available = pool.slice();
      reshuffled = true;
    }
    const pick = available[Math.floor(Math.random() * available.length)];
    s.usedPoolIds[catId].push(pick.id);
    const challenge = Object.assign({}, pick, {
      instanceId: pick.id + '_' + Date.now() + '_' + Math.floor(Math.random() * 9999)
    });
    return { challenge, reshuffled };
  }

  awardPoints(basePoints) {
    const s = this.state;
    const mult = s.bonusMultiplier || 1;
    const pts = basePoints * mult;
    s.bonusMultiplier = 1;

    if (s.mode === 'teams') {
      s.teams[s.currentTurn].score += pts;
    } else {
      s.soloScore += pts;
    }

    if (s.targetScore > 0) {
      if (s.mode === 'solo') {
        if (s.soloScore >= s.targetScore && !s.celebratedWinners.solo) {
          s.celebratedWinners.solo = true;
          s.finishOverlay = { open: true, subtitle: 'Obiettivo ' + s.targetScore + ' sfide completato!' };
        }
      } else {
        const idx = s.currentTurn;
        if (s.teams[idx].score >= s.targetScore && !s.celebratedWinners[idx]) {
          s.celebratedWinners[idx] = true;
          s.finishOverlay = {
            open: true,
            subtitle: 'Vince ' + this.getTeamLabel(idx) + ' (' + s.teams[idx].score + ' pt)!'
          };
        }
      }
    }
    return pts;
  }

  advanceTurn(keepSameTeam) {
    const s = this.state;
    if (!keepSameTeam && s.mode === 'teams') {
      s.currentTurn = (s.currentTurn + 1) % s.teamCount;
    }
    s.selectedSliceId = null;
    s.roundsPlayed += 1;
  }

  openCategory(catId) {
    const s = this.state;
    const { challenge, reshuffled } = this.drawFromCategory(catId);
    if (!challenge) return;
    s.selectedSliceId = null;
    s.jollyChooseCategory = false;
    s.activeChallenge = challenge;
    s.activeChallengeResolved = false;
    s.modalRevealed = false;
    s.quizAttempts = 0;
    s.quizWrongIndices = [];
    s.hmGuessed = [];
    s.hmWrong = 0;
    s.larinoLit = [false, false, false, false, false];
    s.larinoReplay = false;
    s.grapesScore = 0;
    s.grapesTray = this.generateGrapesTray();
    s.grapeFaceState = 'idle';
    s.grapesReplay = false;
    s.lentilsCollectedCount = 0;
    s.lentilsReplay = false;
    s.raceProgress = 0;
    s.raceMeters = 0;
    s.raceReplay = false;

    if (challenge.type === 'quiz' || challenge.type === 'foto_storica') {
      s.shuffledOptions = this.V.shuffleArray(challenge.options);
    } else if (challenge.type === 'intruder') {
      s.shuffledOptions = this.V.shuffleArray(challenge.items);
    } else {
      s.shuffledOptions = [];
    }

    const cat = this.V.CATEGORIES[catId];
    const toast = reshuffled && cat ? ('Mazzo "' + cat.shortLabel + '" rimescolato!') : null;
    this.broadcastState(toast ? { sfx: 'click', toast } : { sfx: 'click' });
  }

  completeMinigame(msg) {
    const s = this.state;
    if (!s.activeChallengeResolved) {
      s.activeChallengeResolved = 'ok';
      s.modalRevealed = true;
      const pts = this.awardPoints(1);
      const suffix = s.mode === 'teams'
        ? (pts > 1 ? ' (+' + pts + ' punti BONUS ×2!)' : ' (+1 punto)')
        : '!';
      this.advanceTurn(false);
      this.broadcastState({ sfx: 'ok', fireworks: 4, toast: msg + suffix });
    } else {
      this.broadcastState({ sfx: 'ok', fireworks: 3, toast: msg + ' (modalità rigioca)' });
    }
  }

  handleMessage(client, msg) {
    if (!msg || typeof msg.type !== 'string') return;
    const s = this.state;

    if (msg.type === 'hello') {
      client.role = msg.role === 'host' ? 'host' : 'player';
      if (typeof msg.teamId === 'number' && msg.teamId >= 0 && msg.teamId < s.teamCount) {
        client.teamId = msg.teamId;
      }
      this.updateStatusMessage();
      this.sendTo(client, {
        type: 'state',
        state: s,
        meta: this.getConnectionMeta(),
        imageMap: scanImageMap(ROOT),
        yourClientId: client.id,
        yourTeamId: client.teamId
      });
      this.broadcast({ type: 'meta', meta: this.getConnectionMeta() }, client);
      return;
    }

    if (msg.type === 'join_team') {
      const tid = parseInt(msg.teamId, 10);
      if (s.mode === 'solo') {
        client.teamId = 0;
      } else if (!isNaN(tid) && tid >= 0 && tid < s.teamCount) {
        client.teamId = tid;
      } else {
        return;
      }
      this.sendTo(client, { type: 'joined', teamId: client.teamId });
      this.broadcast({ type: 'meta', meta: this.getConnectionMeta() });
      return;
    }

    if (msg.type === 'create_team') {
      const name = String(msg.name || '').trim().slice(0, this.CFG.MAX_TEAM_NAME_LEN);
      if (!name) {
        this.sendTo(client, { type: 'error', message: 'Inserisci un nome per la squadra.' });
        return;
      }
      const icon = this.normalizePawn(msg.icon, 'calice');
      let targetIdx = -1;

      if (s.mode === 'solo') {
        s.mode = 'teams';
        s.teamCount = 2;
        s.teams[0].name = name;
        s.teams[0].icon = icon;
        targetIdx = 0;
      } else {
        for (let i = 0; i < s.teamCount; i++) {
          if (!String(s.teams[i].name || '').trim()) {
            targetIdx = i;
            break;
          }
        }
        if (targetIdx === -1 && s.teamCount < this.CFG.MAX_TEAMS) {
          targetIdx = s.teamCount;
          s.teamCount += 1;
        }
        if (targetIdx === -1) {
          this.sendTo(client, { type: 'error', message: 'Limite massimo di 6 squadre raggiunto. Unisciti a una squadra esistente!' });
          return;
        }
        s.teams[targetIdx].name = name;
        s.teams[targetIdx].icon = icon;
      }

      client.teamId = targetIdx;
      this.sendTo(client, { type: 'joined', teamId: targetIdx });
      this.broadcastState({ sfx: 'ok', toast: 'Nuova squadra collegata: ' + name + '!' });
      return;
    }

    if (msg.type === 'cheer') {
      const now = Date.now();
      if (now - client.lastCheerAt < 450) return;
      client.lastCheerAt = now;
      const allowed = ['applause', 'toast', 'fire', 'heart'];
      const kind = allowed.includes(msg.kind) ? msg.kind : 'applause';
      let teamName = 'Tifoso';
      let icon = 'calice';
      if (s.mode === 'solo') {
        teamName = 'Famiglia';
        icon = s.soloPawn;
      } else if (typeof client.teamId === 'number' && s.teams[client.teamId]) {
        teamName = this.getTeamLabel(client.teamId);
        icon = s.teams[client.teamId].icon;
      }
      this.broadcast({ type: 'cheer', kind, teamName, icon });
      return;
    }

    /* Comandi solo Regia Host */
    if (msg.type === 'update_settings') {
      if (client.role !== 'host') return;
      if (msg.mode === 'solo' || msg.mode === 'teams') s.mode = msg.mode;
      if (typeof msg.teamCount === 'number' && msg.teamCount >= this.CFG.MIN_TEAMS && msg.teamCount <= this.CFG.MAX_TEAMS) {
        s.teamCount = msg.teamCount;
      }
      if (typeof msg.targetScore === 'number' && this.CFG.TARGET_SCORE_OPTIONS.includes(msg.targetScore)) {
        s.targetScore = msg.targetScore;
      }
      if (msg.soloPawn) s.soloPawn = this.normalizePawn(msg.soloPawn, s.soloPawn);
      if (Array.isArray(msg.teams)) {
        for (let i = 0; i < this.CFG.MAX_TEAMS; i++) {
          if (msg.teams[i]) {
            s.teams[i].name = String(msg.teams[i].name || '').trim().slice(0, this.CFG.MAX_TEAM_NAME_LEN);
            s.teams[i].icon = this.normalizePawn(msg.teams[i].icon, s.teams[i].icon);
          }
        }
      }
      if (s.currentTurn >= s.teamCount) s.currentTurn = 0;
      this.broadcastState({ sfx: 'ok', toast: s.mode === 'solo' ? 'Impostazioni salvate (Senza Squadre)!' : 'Squadre e obiettivo salvati!' });
      return;
    }

    if (msg.type === 'adjust_score') {
      if (client.role !== 'host') return;
      const idx = parseInt(msg.teamId, 10);
      const delta = parseInt(msg.delta, 10);
      if (!isNaN(idx) && idx >= 0 && idx < s.teamCount && (delta === 1 || delta === -1)) {
        s.teams[idx].score = Math.max(0, s.teams[idx].score + delta);
        this.broadcastState({ sfx: delta > 0 ? 'ok' : 'click' });
      }
      return;
    }

    if (msg.type === 'set_turn') {
      if (client.role !== 'host') return;
      const target = parseInt(msg.teamId, 10);
      if (!isNaN(target) && target >= 0 && target < s.teamCount && target !== s.currentTurn) {
        s.currentTurn = target;
        s.selectedSliceId = null;
        this.broadcastState({ sfx: 'click', toast: 'Turno passato a ' + this.getTeamLabel(target) });
      }
      return;
    }

    if (msg.type === 'fireworks_burst') {
      if (client.role !== 'host') return;
      s.finishOverlay = { open: true, subtitle: '' };
      this.broadcastState();
      return;
    }

    if (msg.type === 'close_finish') {
      if (client.role !== 'host') return;
      s.finishOverlay = { open: false, subtitle: '' };
      this.broadcastState();
      return;
    }

    if (msg.type === 'reset_game') {
      if (client.role !== 'host') return;
      if (this.spinFinishTimer) {
        clearTimeout(this.spinFinishTimer);
        this.spinFinishTimer = null;
      }
      const keepMode = s.mode;
      const keepCount = s.teamCount;
      const keepTarget = s.targetScore;
      const keepSoloPawn = s.soloPawn;
      const keepTeams = s.teams.map((t) => ({ id: t.id, name: t.name, icon: t.icon, score: 0 }));
      this.state = this.createInitialState();
      this.state.mode = keepMode;
      this.state.teamCount = keepCount;
      this.state.targetScore = keepTarget;
      this.state.soloPawn = keepSoloPawn;
      this.state.teams = keepTeams;
      this.broadcastState({ sfx: 'ok', toast: 'Nuova partita iniziata! Tutti a 0 punti.' });
      return;
    }

    if (msg.type === 'reveal_solution') {
      if (client.role !== 'host') return;
      const ch = s.activeChallenge;
      if (!ch || ch.type === 'surprise' || s.modalRevealed || s.activeChallengeResolved) return;
      s.modalRevealed = true;
      this.broadcastState({ sfx: 'reveal' });
      return;
    }

    if (msg.type === 'mark_result') {
      if (client.role !== 'host') return;
      const ch = s.activeChallenge;
      if (!ch || ch.type === 'surprise' || s.activeChallengeResolved) return;
      const isOk = !!msg.isOk;
      s.activeChallengeResolved = isOk ? 'ok' : 'wrong';
      s.modalRevealed = true;
      if (isOk) {
        const pts = this.awardPoints(1);
        this.advanceTurn(false);
        this.broadcastState({
          sfx: 'ok',
          fireworks: 3,
          toast: s.mode === 'teams'
            ? (pts > 1 ? 'Risposta Esatta! +' + pts + ' punti BONUS ×2!' : 'Risposta Esatta! +1 punto')
            : 'Risposta Esatta!'
        });
      } else {
        s.bonusMultiplier = 1;
        this.advanceTurn(false);
        this.broadcastState({
          sfx: 'err',
          toast: s.mode === 'teams' ? 'Risposta Errata (0 pt) — passa il turno' : 'Risposta Errata'
        });
      }
      return;
    }

    /* Comandi turno (squadra di turno o Host Regia) */
    if (!this.canAct(client)) return;

    if (msg.type === 'spin_wheel') {
      if (s.spinning || s.activeChallenge) return;
      if (s.selectedSliceId !== null) {
        const sl = this.V.WHEEL_SLICES[s.selectedSliceId - 1];
        if (sl) this.openCategory(sl.category);
        return;
      }

      const ang = this.V.SLICE_ANGLE;
      const count = this.V.WHEEL_SLICES.length;
      const targetIdx = Math.floor(Math.random() * count);
      const targetSlice = this.V.WHEEL_SLICES[targetIdx];
      const jitter = (Math.random() - 0.5) * 12;
      const desiredMod = (360 - ((targetIdx * ang) + ang / 2) + jitter + 360) % 360;
      const curMod = ((s.wheelAngle % 360) + 360) % 360;
      const delta = (desiredMod - curMod + 360) % 360;
      const fullTurns = (5 + Math.floor(Math.random() * 2)) * 360;
      const startAngle = s.wheelAngle;
      const endAngle = startAngle + fullTurns + delta;
      const duration = 3400;

      s.spinning = true;
      s.selectedSliceId = null;
      s.spinPayload = { startAngle, endAngle, targetSliceId: targetSlice.id, duration, startedAt: Date.now() };
      this.broadcast({ type: 'wheel_spin', spinPayload: s.spinPayload });
      this.broadcastState({ sfx: 'click' });

      if (this.spinFinishTimer) clearTimeout(this.spinFinishTimer);
      this.spinFinishTimer = setTimeout(() => {
        this.spinFinishTimer = null;
        s.spinning = false;
        s.wheelAngle = endAngle;
        s.spinPayload = null;
        s.selectedSliceId = targetSlice.id;
        this.broadcastState({ sfx: 'pop' });
      }, duration + 60);
      return;
    }

    if (msg.type === 'open_selected_slice') {
      if (s.spinning || s.selectedSliceId === null) return;
      const sl = this.V.WHEEL_SLICES[s.selectedSliceId - 1];
      if (sl) this.openCategory(sl.category);
      return;
    }

    if (msg.type === 'select_slice') {
      if (s.spinning) return;
      const sid = parseInt(msg.sliceId, 10);
      const sl = this.V.WHEEL_SLICES[sid - 1];
      if (!sl) return;
      s.selectedSliceId = sl.id;
      this.openCategory(sl.category);
      return;
    }

    if (msg.type === 'open_category') {
      if (s.spinning) return;
      if (this.V.CATEGORIES[msg.category]) this.openCategory(msg.category);
      return;
    }

    if (msg.type === 'close_challenge') {
      s.activeChallenge = null;
      s.activeChallengeResolved = false;
      s.modalRevealed = false;
      this.broadcastState();
      return;
    }

    if (msg.type === 'select_option') {
      const ch = s.activeChallenge;
      if (!ch || (ch.type !== 'quiz' && ch.type !== 'foto_storica' && ch.type !== 'intruder')) return;
      if (s.activeChallengeResolved || s.modalRevealed) return;
      const idx = parseInt(msg.index, 10);
      if (isNaN(idx) || idx < 0 || idx >= s.shuffledOptions.length) return;
      if (s.quizWrongIndices.includes(idx)) return;

      const chosen = s.shuffledOptions[idx];
      const isCorrect = ch.type === 'intruder' ? (chosen === ch.intruder) : !!chosen.ok;
      if (isCorrect) {
        s.activeChallengeResolved = 'ok';
        s.modalRevealed = true;
        const pts = this.awardPoints(1);
        this.advanceTurn(false);
        this.broadcastState({
          sfx: 'ok',
          fireworks: 3,
          toast: s.mode === 'teams'
            ? (pts > 1 ? 'Risposta Esatta! +' + pts + ' punti BONUS ×2!' : 'Risposta Esatta! +1 punto')
            : 'Risposta Esatta!'
        });
      } else {
        s.quizWrongIndices.push(idx);
        s.quizAttempts += 1;
        if (s.quizAttempts < this.CFG.MAX_QUIZ_ATTEMPTS) {
          this.broadcastState({ sfx: 'err', toast: 'Risposta errata! Hai ancora 1 tentativo (riprova)!' });
        } else {
          s.activeChallengeResolved = 'wrong';
          s.modalRevealed = true;
          s.bonusMultiplier = 1;
          this.advanceTurn(false);
          this.broadcastState({
            sfx: 'err',
            toast: s.mode === 'teams' ? 'Secondo errore! Passa il turno' : 'Secondo errore! Ecco la soluzione'
          });
        }
      }
      return;
    }

    if (msg.type === 'hangman_letter') {
      const ch = s.activeChallenge;
      if (!ch || ch.type !== 'hangman' || s.activeChallengeResolved || s.modalRevealed) return;
      const letter = String(msg.letter || '').toUpperCase();
      if (!/^[A-Z]$/.test(letter) || s.hmGuessed.includes(letter)) return;

      const word = ch.word.toUpperCase();
      s.hmGuessed.push(letter);
      if (word.includes(letter)) {
        const won = word.split('').every((c) => c === ' ' || s.hmGuessed.includes(c));
        if (won) {
          s.activeChallengeResolved = 'ok';
          s.modalRevealed = true;
          const pts = this.awardPoints(1);
          this.advanceTurn(false);
          this.broadcastState({
            sfx: 'ok',
            fireworks: 3,
            toast: s.mode === 'teams'
              ? (pts > 1 ? 'Parola indovinata! +' + pts + ' punti BONUS ×2!' : 'Parola indovinata! +1 punto')
              : 'Parola indovinata!'
          });
        } else {
          this.broadcastState({ sfx: 'ok' });
        }
      } else {
        s.hmWrong += 1;
        if (s.hmWrong >= this.CFG.MAX_HANGMAN_WRONG) {
          s.activeChallengeResolved = 'wrong';
          s.modalRevealed = true;
          s.bonusMultiplier = 1;
          this.advanceTurn(false);
          this.broadcastState({
            sfx: 'err',
            toast: s.mode === 'teams'
              ? 'Tentativi esauriti (6/6)! Era "' + word + '" — passa il turno'
              : 'Tentativi esauriti (6/6)! Era "' + word + '"'
          });
        } else {
          this.broadcastState({ sfx: 'err' });
        }
      }
      return;
    }

    if (msg.type === 'larino_toggle') {
      const ch = s.activeChallenge;
      const idx = parseInt(msg.index, 10);
      if (!ch || ch.type !== 'larino_game' || isNaN(idx) || idx < 0 || idx > 4) return;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
      if (s.larinoLit[idx]) {
        this.broadcast({ type: 'fx', note: notes[idx] });
        return;
      }
      s.larinoLit[idx] = true;
      if (s.larinoLit.every(Boolean)) {
        this.completeMinigame('Luminarie di Larino accese 5/5!');
      } else {
        this.broadcastState({ note: notes[idx] });
      }
      return;
    }

    if (msg.type === 'grape_eat') {
      const ch = s.activeChallenge;
      const target = this.CFG.GRAPES_TARGET || 12;
      if (!ch || ch.type !== 'minigame_grapes' || s.grapesScore >= target) return;
      const slotIdx = parseInt(msg.slotIdx, 10);
      if (isNaN(slotIdx) || slotIdx < 0 || slotIdx >= s.grapesTray.length) return;
      const item = s.grapesTray[slotIdx];
      if (!item) return;

      if (item.bad) {
        s.grapesScore = Math.max(0, s.grapesScore - 1);
        s.grapesTray = this.generateGrapesTray();
        s.grapeFaceState = 'gross';
        this.broadcastState({ sfx: 'err', grapeFace: 'gross', toast: 'Bleah! Chicco secco/marcio! -1' });
      } else {
        s.grapesScore += 1;
        s.grapesTray = this.generateGrapesTray();
        if (s.grapesScore >= target) {
          s.grapeFaceState = 'win';
          this.completeMinigame('12/12 chicchi d’uva! Buon 2027 fortunatissimo!');
        } else {
          s.grapeFaceState = 'chew';
          this.broadcastState({ sfx: 'chew', grapeFace: 'chew' });
        }
      }
      return;
    }

    if (msg.type === 'race_frame') {
      const ch = s.activeChallenge;
      if (!ch || ch.type !== 'minigame_race') return;
      const dist = Math.max(0, Math.min(this.CFG.RACE_TOTAL_DIST || 1000, Number(msg.dist) || 0));
      s.raceMeters = Math.round(dist);
      s.raceProgress = Math.round((dist / (this.CFG.RACE_TOTAL_DIST || 1000)) * 100);
      this.broadcast({
        type: 'race_frame',
        dist,
        trainX: typeof msg.trainX === 'number' ? msg.trainX : 300,
        hitFlash: !!msg.hitFlash,
        obstacles: Array.isArray(msg.obstacles) ? msg.obstacles.slice(0, 24) : [],
        finished: !!msg.finished
      }, client);
      return;
    }

    if (msg.type === 'race_complete') {
      const ch = s.activeChallenge;
      if (!ch || ch.type !== 'minigame_race') return;
      s.raceMeters = this.CFG.RACE_TOTAL_DIST || 1000;
      s.raceProgress = 100;
      this.completeMinigame('Trenino arrivato al 2027!');
      return;
    }

    if (msg.type === 'lentils_frame') {
      const ch = s.activeChallenge;
      if (!ch || ch.type !== 'minigame_lentils') return;
      const count = Math.max(0, Math.min(s.lentilsTarget, parseInt(msg.count, 10) || 0));
      s.lentilsCollectedCount = count;
      this.broadcast({
        type: 'lentils_frame',
        potX: typeof msg.potX === 'number' ? msg.potX : 300,
        potBounce: typeof msg.potBounce === 'number' ? msg.potBounce : 0,
        lentils: Array.isArray(msg.lentils) ? msg.lentils.slice(0, 20) : [],
        count,
        finished: !!msg.finished
      }, client);
      return;
    }

    if (msg.type === 'lentils_complete') {
      const ch = s.activeChallenge;
      if (!ch || ch.type !== 'minigame_lentils') return;
      s.lentilsCollectedCount = s.lentilsTarget;
      this.completeMinigame('10/10 lenticchie raccolte nella pentola!');
      return;
    }

    if (msg.type === 'minigame_replay') {
      const ch = s.activeChallenge;
      if (!ch) return;
      if (ch.type === 'larino_game') { s.larinoLit = [false, false, false, false, false]; s.larinoReplay = true; }
      else if (ch.type === 'minigame_grapes') {
        s.grapesScore = 0;
        s.grapesTray = this.generateGrapesTray();
        s.grapeFaceState = 'idle';
        s.grapesReplay = true;
      }
      else if (ch.type === 'minigame_lentils') { s.lentilsCollectedCount = 0; s.lentilsReplay = true; }
      else if (ch.type === 'minigame_race') { s.raceProgress = 0; s.raceMeters = 0; s.raceReplay = true; }
      this.broadcastState({ sfx: 'click' });
      return;
    }

    if (msg.type === 'surprise_action') {
      const ch = s.activeChallenge;
      if (!ch || ch.type !== 'surprise') return;
      if (ch.effect === 'choose_category') {
        if (msg.category && this.V.CATEGORIES[msg.category]) {
          s.jollyChooseCategory = false;
          this.openCategory(msg.category);
        }
        return;
      }
      if (s.activeChallengeResolved) return;
      s.activeChallengeResolved = 'ok';
      s.modalRevealed = true;
      let ev = { sfx: 'pop', fireworks: 3, toast: ch.title };
      if (ch.effect === 'bonus_point') {
        const pts = this.awardPoints(1);
        ev.fireworks = 4;
        ev.toast = s.mode === 'teams'
          ? (ch.title + ' +' + pts + (pts > 1 ? ' punti!' : ' punto!'))
          : ch.title;
        this.advanceTurn(false);
      } else if (ch.effect === 'double_next') {
        s.bonusMultiplier = 2;
        ev.toast = 'BONUS ×2 attivato! Gira di nuovo la ruota!';
        this.advanceTurn(true);
      } else if (ch.effect === 'extra_spin') {
        ev.toast = 'Giro Extra! Tieni il turno e gira ancora!';
        this.advanceTurn(true);
      }
      s.activeChallenge = null;
      s.activeChallengeResolved = false;
      s.modalRevealed = false;
      this.broadcastState(ev);
    }
  }
}

module.exports = { GameRoom };

/* Mini-Gioco: Trenino di Natale verso il 2027 — Percorso curvo, ostacoli natalizi, Frecce PC + Accelerometro */
(function (V) {
  'use strict';

  var LOGICAL_W = 640;
  var LOGICAL_H = 420;
  var ROAD_W = 260;
  var TRAIN_Y = 324;
  var TOTAL_DIST = 1000; /* ~26-28 secondi a 38 m/s */
  var BASE_SPEED = 38;
  var HIT_SPEED = 14;
  var STEER_SPEED = 290;

  var tiltPermissionGranted = false;

  var sim = {
    canvas: null,
    ctx: null,
    rafId: null,
    lastTs: 0,
    dist: 0,
    trainX: 320,
    prevTrainX: 320,
    hitTimer: 0,
    hitsCount: 0,
    obstacles: [],
    smoke: [],
    sparks: [],
    keys: { left: false, right: false },
    pointerActive: false,
    tiltEnabled: false,
    tiltDataReceived: false,
    tiltZero: 0,
    tiltRawAngle: 0,
    tiltSteer: 0, /* -1..1 */
    orientHandler: null,
    orientAbsHandler: null,
    motionHandler: null,
    tiltFallbackTimer: null,
    running: false,
    finished: false,
    localControl: true,
    hasLocalInput: false,
    remoteActiveUntil: 0,
    remoteFrame: null,
    lastNetSendAt: 0
  };

  function roadCenterAt(worldM) {
    return 320 + Math.sin(worldM * 0.022) * 114 + Math.sin(worldM * 0.009) * 50;
  }

  function hasActiveTurnPhones() {
    if (!V.Net || !V.Net.getMeta) return false;
    var meta = V.Net.getMeta();
    if (!meta) return false;
    if (V.state && V.state.mode === 'solo') return (meta.totalPhones || 0) > 0;
    var turn = V.state ? V.state.currentTurn : 0;
    return !!(meta.teamCounts && (meta.teamCounts[turn] || 0) > 0);
  }

  function computeDefaultLocalControl() {
    if (!V.Net || !V.Net.isConnected()) return true;
    if (!V.Net.canActLocally()) return false;
    if (V.Net.isHost() && hasActiveTurnPhones()) return false;
    return true;
  }

  function refreshStatusText() {
    var statusEl = document.getElementById('race-tilt-status');
    if (!statusEl) return;
    if (V.Net && V.Net.isConnected() && V.Net.isHost() && !sim.localControl) {
      var who = (V.getCurrentActorLabel && V.getCurrentActorLabel()) || 'squadra di turno';
      statusEl.textContent = 'In diretta dallo smartphone di ' + who + ' • Premi ←/→ sul PC per prendere il controllo';
      return;
    }
    if (V.Net && V.Net.isConnected() && !V.Net.canActLocally()) {
      var actor = (V.getCurrentActorLabel && V.getCurrentActorLabel()) || 'squadra di turno';
      statusEl.textContent = 'Spettatore live • Sta guidando ' + actor;
      return;
    }
    if (sim.tiltDataReceived) {
      statusEl.textContent = 'Accelerometro attivo! Inclina il dispositivo • Oppure usa ◀ ▶ o trascina';
      return;
    }
    var needsIosUnlock = typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function' &&
      !tiltPermissionGranted;
    if (needsIosUnlock && window.VEGLIONE_PAGE === 'mobile') {
      statusEl.textContent = 'Su iPhone/iPad tocca "Sblocca Sensore" oppure usa ◀ ▶ o trascina';
      return;
    }
    statusEl.textContent = 'PC: frecce ←/→ o A/D • Smartphone/Tablet: accelerometro automatico, touch o ◀ ▶';
  }

  function claimLocalControl() {
    if (V.Net && V.Net.isConnected() && !V.Net.canActLocally()) return false;
    var wasSpectator = !sim.localControl;
    sim.localControl = true;
    sim.hasLocalInput = true;
    sim.remoteActiveUntil = 0;
    if (wasSpectator) refreshStatusText();
    return true;
  }

  function shuffleTypes(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function generateObstacles() {
    var baseTypes = ['panettone', 'pandoro', 'regalo', 'brindisi'];
    var lanes = [-72, 0, 72];
    var bag = [];
    var prevLane = -1;
    var list = [];
    for (var m = 36; m < TOTAL_DIST - 45; m += 28 + Math.floor(Math.random() * 14)) {
      if (bag.length === 0) {
        bag = shuffleTypes(baseTypes);
      }
      var type = bag.pop();
      var laneIdx = Math.floor(Math.random() * lanes.length);
      if (laneIdx === prevLane) {
        laneIdx = (laneIdx + 1 + Math.floor(Math.random() * (lanes.length - 1))) % lanes.length;
      }
      prevLane = laneIdx;
      var center = roadCenterAt(m);
      var laneOffset = lanes[laneIdx] + (Math.random() - 0.5) * 18;
      var minX = Math.max(58, center - ROAD_W / 2 + 28);
      var maxX = Math.min(LOGICAL_W - 58, center + ROAD_W / 2 - 28);
      list.push({
        m: m,
        x: Math.max(minX, Math.min(maxX, center + laneOffset)),
        type: type,
        hit: false
      });
    }
    return list;
  }

  function resetSim() {
    sim.lastTs = 0;
    sim.dist = 0;
    sim.trainX = roadCenterAt(0);
    sim.prevTrainX = sim.trainX;
    sim.hitTimer = 0;
    sim.hitsCount = 0;
    sim.obstacles = generateObstacles();
    sim.smoke = [];
    sim.sparks = [];
    sim.keys.left = false;
    sim.keys.right = false;
    sim.pointerActive = false;
    sim.finished = false;
    sim.tiltSteer = 0;
    sim.tiltZero = 0;
    sim.tiltRawAngle = 0;
    sim.remoteFrame = null;
    sim.remoteActiveUntil = 0;
    sim.hasLocalInput = false;
    sim.localControl = computeDefaultLocalControl();
  }

  function updateHUD() {
    var pct = Math.min(100, Math.round((sim.dist / TOTAL_DIST) * 100));
    var rem = Math.max(0, Math.round(TOTAL_DIST - sim.dist));
    var badge = document.getElementById('race-counter-badge');
    if (badge) badge.textContent = pct + '% • ' + rem + 'm al 2027';
    var bar = document.getElementById('race-progress-bar');
    if (bar) bar.style.width = pct + '%';
    var tiltInd = document.getElementById('race-tilt-indicator');
    if (tiltInd && sim.tiltEnabled) {
      tiltInd.style.left = (50 + sim.tiltSteer * 44) + '%';
    }
  }

  function drawObstacle(ctx, type, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.12, 1.12);

    /* Alone di contrasto a terra per distinguere chiaramente ogni ostacolo sul binario scuro */
    ctx.fillStyle = 'rgba(7, 11, 26, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.25)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 21, 0, Math.PI * 2);
    ctx.stroke();

    if (type === 'panettone') {
      /* Pirottino + cupola marrone + canditi */
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-15, -2, 30, 16);
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.arc(0, -2, 16, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-6, -8, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(5, -10, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(1, -5, 2, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'pandoro') {
      /* Pandoro a cono dorato con zucchero a velo */
      ctx.fillStyle = '#eab308';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(17, 13);
      ctx.lineTo(-17, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(8, -6);
      ctx.lineTo(-8, -6);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'regalo') {
      /* Pacco regalo con fiocco */
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.fillRect(-14, -14, 28, 28);
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-3, -14, 6, 28);
      ctx.fillRect(-14, -3, 28, 6);
      ctx.beginPath(); ctx.arc(-5, -16, 4.5, 0, Math.PI * 2); ctx.arc(5, -16, 4.5, 0, Math.PI * 2); ctx.fill();
    } else {
      /* Brindisi: due calici champagne incrociati */
      ctx.save(); ctx.rotate(-0.22);
      ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(7, -18); ctx.lineTo(4, -2); ctx.lineTo(-4, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(-1.5, -2, 3, 14); ctx.fillRect(-6, 11, 12, 2.5);
      ctx.restore();
      ctx.save(); ctx.rotate(0.22);
      ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-7, -18); ctx.lineTo(7, -18); ctx.lineTo(4, -2); ctx.lineTo(-4, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillRect(-1.5, -2, 3, 14); ctx.fillRect(-6, 11, 12, 2.5);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawTree(ctx, x, y, sc) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-4, 4, 8, 10);
    ctx.fillStyle = '#14532d';
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(18, 6); ctx.lineTo(-18, 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(8, -12); ctx.lineTo(-8, -12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f5c869';
    ctx.beginPath(); ctx.arc(0, -28, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawTrain(ctx, x, y, tilt, blinking) {
    if (blinking) ctx.globalAlpha = 0.55;
    /* Vagoncino posteriore con regali */
    var wagonX = sim.prevTrainX;
    ctx.save();
    ctx.translate(wagonX, y + 48);
    ctx.rotate((x - wagonX) * 0.012);
    ctx.fillStyle = '#1d4ed8';
    ctx.strokeStyle = '#f5c869';
    ctx.lineWidth = 2.5;
    ctx.fillRect(-20, -18, 40, 36);
    ctx.strokeRect(-20, -18, 40, 36);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-12, -10, 11, 11);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(2, -8, 11, 11);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-14, 4, 28, 4);
    ctx.restore();

    /* Locomotiva di Natale */
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.max(-0.26, Math.min(0.26, tilt)));

    /* Cono faro anteriore */
    var beam = ctx.createLinearGradient(0, -28, 0, -110);
    beam.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
    beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(-12, -26);
    ctx.lineTo(-42, -110);
    ctx.lineTo(42, -110);
    ctx.lineTo(12, -26);
    ctx.closePath();
    ctx.fill();

    /* Ruote laterali */
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-26, -18, 5, 16); ctx.fillRect(21, -18, 5, 16);
    ctx.fillRect(-26, 6, 5, 16); ctx.fillRect(21, 6, 5, 16);

    /* Scocca rossa */
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#f5c869';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-22, -28, 44, 58, 10) : ctx.rect(-22, -28, 44, 58);
    ctx.fill();
    ctx.stroke();

    /* Tetto cabina dorato */
    ctx.fillStyle = '#14532d';
    ctx.fillRect(-18, 2, 36, 22);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(-18, 2, 36, 22);

    /* Caldaia & faro */
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(0, -15, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.arc(0, -25, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f5c869';
    ctx.fillRect(-22, -4, 44, 4);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawScene(ctx) {
    /* Sfondo neve notturna */
    var bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bg.addColorStop(0, '#09122e');
    bg.addColorStop(1, '#1e2959');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    /* Strada / binari curvi disegnati a strisce */
    var stepPx = 10;
    var pxPerMeter = 5.2;
    for (var y = LOGICAL_H; y >= -10; y -= stepPx) {
      var m = sim.dist + (TRAIN_Y - y) / pxPerMeter;
      var cx = roadCenterAt(m);
      var alt = Math.floor(m / 6) % 2 === 0;

      /* Bordo neve illuminato */
      ctx.fillStyle = alt ? '#e2e8f0' : '#cbd5e1';
      ctx.fillRect(cx - ROAD_W / 2 - 14, y - stepPx, ROAD_W + 28, stepPx + 1);

      /* Fondo binari */
      ctx.fillStyle = alt ? '#1f2937' : '#263244';
      ctx.fillRect(cx - ROAD_W / 2, y - stepPx, ROAD_W, stepPx + 1);

      /* Traversine legno centrale */
      if (alt) {
        ctx.fillStyle = '#475569';
        ctx.fillRect(cx - 34, y - 4, 68, 4);
      }

      /* Binari acciaio/oro */
      ctx.fillStyle = '#f5c869';
      ctx.fillRect(cx - 24, y - stepPx, 4, stepPx + 1);
      ctx.fillRect(cx + 20, y - stepPx, 4, stepPx + 1);

      /* Abeti ai lati */
      if (Math.floor(m) % 18 === 0) {
        drawTree(ctx, cx - ROAD_W / 2 - 42, y, 0.85);
        drawTree(ctx, cx + ROAD_W / 2 + 42, y, 0.85);
      }
    }

    /* Striscione di arrivo 2027 */
    var finishY = TRAIN_Y - (TOTAL_DIST - sim.dist) * pxPerMeter;
    if (finishY > -60 && finishY < LOGICAL_H + 60) {
      var fcx = roadCenterAt(TOTAL_DIST);
      ctx.fillStyle = '#f5c869';
      ctx.fillRect(fcx - ROAD_W / 2, finishY - 10, ROAD_W, 20);
      ctx.fillStyle = '#070b1a';
      ctx.font = '900 14px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('★ TRAGUARDO 2027 ★', fcx, finishY + 5);
    }

    /* Cartelli distanza 750m / 500m / 250m */
    [250, 500, 750].forEach(function (mark) {
      var my = TRAIN_Y - (mark - sim.dist) * pxPerMeter;
      if (my > -30 && my < LOGICAL_H + 30) {
        var mcx = roadCenterAt(mark);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#f5c869';
        ctx.lineWidth = 2;
        ctx.fillRect(mcx + ROAD_W / 2 + 12, my - 12, 46, 22);
        ctx.strokeRect(mcx + ROAD_W / 2 + 12, my - 12, 46, 22);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 11px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText((TOTAL_DIST - mark) + 'm', mcx + ROAD_W / 2 + 35, my + 3);
      }
    });

    /* Ostacoli nelle curve */
    var obsList = (Date.now() < sim.remoteActiveUntil && sim.remoteFrame && Array.isArray(sim.remoteFrame.obstacles))
      ? sim.remoteFrame.obstacles
      : sim.obstacles;
    for (var i = 0; i < obsList.length; i++) {
      var ob = obsList[i];
      if (ob.hit) continue;
      var oy = TRAIN_Y - (ob.m - sim.dist) * pxPerMeter;
      if (oy > -40 && oy < LOGICAL_H + 40) {
        drawObstacle(ctx, ob.type, ob.x, oy);
      }
    }

    /* Sbuffi di fumo */
    for (var s = 0; s < sim.smoke.length; s++) {
      var sm = sim.smoke[s];
      ctx.globalAlpha = Math.max(0, sm.life * 0.65);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* Trenino di Natale */
    var tilt = (sim.trainX - sim.prevTrainX) * 0.04;
    var blinking = sim.hitTimer > 0 && Math.floor(sim.hitTimer * 16) % 2 === 0;
    drawTrain(ctx, sim.trainX, TRAIN_Y, tilt, blinking);

    /* Scintille urto */
    for (var k = 0; k < sim.sparks.length; k++) {
      var sp = sim.sparks[k];
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.c;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (sim.finished) {
      ctx.fillStyle = 'rgba(7,11,26,0.74)';
      ctx.fillRect(0, LOGICAL_H / 2 - 44, LOGICAL_W, 88);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 32px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Arrivo al 2027!', LOGICAL_W / 2, LOGICAL_H / 2 + 10);
    }
  }

  function stepFrame(ts) {
    if (!sim.running || !sim.canvas || !sim.ctx) return;
    if (!sim.lastTs) sim.lastTs = ts;
    var dt = Math.min(0.05, (ts - sim.lastTs) / 1000);
    sim.lastTs = ts;

    /* Modalità spettatore remota: renderizza snapshot del pilota senza inviare nulla */
    if (!sim.localControl || (Date.now() < sim.remoteActiveUntil && sim.remoteFrame)) {
      if (Date.now() < sim.remoteActiveUntil && sim.remoteFrame) {
        sim.dist = sim.remoteFrame.dist || 0;
        sim.prevTrainX = sim.trainX;
        sim.trainX = sim.remoteFrame.trainX || (LOGICAL_W / 2);
        sim.hitTimer = sim.remoteFrame.hitFlash ? 0.2 : 0;
        sim.finished = !!sim.remoteFrame.finished;
      }
      updateHUD();
      drawScene(sim.ctx);
      sim.rafId = requestAnimationFrame(stepFrame);
      return;
    }

    /* Sterzo da tastiera + accelerometro */
    var keyDir = (sim.keys.right ? 1 : 0) - (sim.keys.left ? 1 : 0);
    var steer = keyDir !== 0 ? keyDir : (sim.tiltEnabled ? sim.tiltSteer : 0);

    sim.prevTrainX += (sim.trainX - sim.prevTrainX) * Math.min(1, dt * 8);
    if (!sim.finished) {
      sim.trainX += steer * STEER_SPEED * dt;
      sim.trainX = Math.max(44, Math.min(LOGICAL_W - 44, sim.trainX));

      var curRoad = roadCenterAt(sim.dist);
      var offRoad = Math.abs(sim.trainX - curRoad) > ROAD_W / 2 + 12;
      var spd = sim.hitTimer > 0 ? HIT_SPEED : (offRoad ? 24 : BASE_SPEED);
      sim.dist = Math.min(TOTAL_DIST, sim.dist + spd * dt);
      if (sim.hitTimer > 0) sim.hitTimer = Math.max(0, sim.hitTimer - dt);

      /* Collisione con panettoni / pandori / regali / brindisi */
      for (var i = 0; i < sim.obstacles.length; i++) {
        var ob = sim.obstacles[i];
        if (ob.hit) continue;
        if (Math.abs(ob.m - sim.dist) < 4.5 && Math.abs(ob.x - sim.trainX) < 30) {
          ob.hit = true;
          if (sim.hitTimer <= 0) {
            sim.hitTimer = 0.85;
            sim.hitsCount += 1;
            V.sfx.err();
            for (var p = 0; p < 14; p++) {
              var a = Math.random() * Math.PI * 2;
              var sp = 50 + Math.random() * 110;
              sim.sparks.push({ x: ob.x, y: TRAIN_Y - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, r: 3, c: '#fef08a' });
            }
          }
        }
      }

      /* Sbuffo di fumo dal comignolo */
      if (Math.random() < 0.35) {
        sim.smoke.push({ x: sim.trainX, y: TRAIN_Y - 22, r: 4, life: 1, vy: -32 });
      }

      if (sim.dist >= TOTAL_DIST) {
        sim.finished = true;
        if (V.Net && V.Net.isConnected()) {
          V.Net.send('race_frame', {
            dist: TOTAL_DIST, trainX: Math.round(sim.trainX), hitFlash: false, obstacles: [], finished: true
          });
          V.Net.send('race_complete');
        } else {
          V.completeActiveMinigame('Trenino arrivato al 2027!');
          var footerEl = document.getElementById('ch-footer-slot');
          if (footerEl && V.renderChallengeActions) {
            footerEl.innerHTML = V.renderChallengeActions(V.state.activeChallenge);
          }
        }
      }
    }

    /* Aggiorna fumo e scintille */
    var liveSmoke = [];
    for (var s = 0; s < sim.smoke.length; s++) {
      var sm = sim.smoke[s];
      sm.y += sm.vy * dt; sm.r += dt * 14; sm.life -= dt * 1.4;
      if (sm.life > 0) liveSmoke.push(sm);
    }
    sim.smoke = liveSmoke;

    var liveSparks = [];
    for (var k = 0; k < sim.sparks.length; k++) {
      var spk = sim.sparks[k];
      spk.x += spk.vx * dt; spk.y += spk.vy * dt; spk.life -= dt * 2.2;
      if (spk.life > 0) liveSparks.push(spk);
    }
    sim.sparks = liveSparks;

    /* Streaming live verso TV (~22fps), solo dal pilota locale */
    if (sim.localControl && V.Net && V.Net.isConnected() && (ts - sim.lastNetSendAt) >= 45) {
      sim.lastNetSendAt = ts;
      var visibleObs = [];
      for (var j = 0; j < sim.obstacles.length; j++) {
        var o = sim.obstacles[j];
        if (!o.hit && o.m >= sim.dist - 22 && o.m <= sim.dist + 95) {
          visibleObs.push({ m: Math.round(o.m), x: Math.round(o.x), type: o.type });
        }
      }
      V.Net.send('race_frame', {
        dist: Number(sim.dist.toFixed(1)),
        trainX: Math.round(sim.trainX),
        hitFlash: sim.hitTimer > 0,
        obstacles: visibleObs,
        finished: sim.finished
      });
    }

    updateHUD();
    drawScene(sim.ctx);
    sim.rafId = requestAnimationFrame(stepFrame);
  }

  function getScreenOrientationAngle() {
    if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === 'number') {
      return window.screen.orientation.angle;
    }
    if (typeof window.orientation === 'number') {
      return window.orientation;
    }
    return 0;
  }

  function applyTiltAngle(rawDeg) {
    if (rawDeg === null || rawDeg === undefined || !isFinite(rawDeg)) return;
    sim.tiltRawAngle = rawDeg;
    var diff = rawDeg - (sim.tiltZero || 0);
    var adj = 0;
    if (Math.abs(diff) >= 2.5) {
      adj = diff - (diff > 0 ? 2.5 : -2.5);
    }
    var target = Math.max(-1, Math.min(1, adj / 20));
    sim.tiltSteer += (target - sim.tiltSteer) * 0.35;

    if (!sim.tiltDataReceived) {
      sim.tiltDataReceived = true;
      var wrap = document.getElementById('race-tilt-bar-wrap');
      if (wrap) wrap.classList.remove('hidden');
      var btn = document.getElementById('btn-race-tilt');
      if (btn) {
        var lbl = btn.querySelector('.race-tilt-btn-label');
        if (lbl) lbl.textContent = 'Centra';
        else btn.textContent = 'Centra';
      }
      refreshStatusText();
    }

    /* Inclinare realmente il telefono prende automaticamente il controllo senza cliccare il trenino */
    if (Math.abs(sim.tiltSteer) > 0.08 && !sim.localControl) {
      claimLocalControl();
    }
  }

  function removeTiltListeners() {
    if (sim.tiltFallbackTimer) {
      clearTimeout(sim.tiltFallbackTimer);
      sim.tiltFallbackTimer = null;
    }
    if (sim.orientHandler) {
      window.removeEventListener('deviceorientation', sim.orientHandler);
      sim.orientHandler = null;
    }
    if (sim.orientAbsHandler) {
      window.removeEventListener('deviceorientationabsolute', sim.orientAbsHandler);
      sim.orientAbsHandler = null;
    }
    if (sim.motionHandler) {
      window.removeEventListener('devicemotion', sim.motionHandler);
      sim.motionHandler = null;
    }
    sim.tiltEnabled = false;
    sim.tiltDataReceived = false;
    sim.tiltSteer = 0;
  }

  function attachTiltListeners() {
    removeTiltListeners();
    var gotOrientation = false;
    var allowMotionFallback = false;

    function handleOrientation(e) {
      var angle = getScreenOrientationAngle();
      var raw = null;
      if (angle === 90) {
        raw = e.beta;
      } else if (angle === 270 || angle === -90) {
        raw = (e.beta === null || e.beta === undefined) ? null : -e.beta;
      } else if (angle === 180) {
        raw = (e.gamma === null || e.gamma === undefined) ? null : -e.gamma;
      } else {
        raw = e.gamma;
      }
      if (raw === null || raw === undefined || !isFinite(raw)) return;
      gotOrientation = true;
      if (sim.tiltFallbackTimer) {
        clearTimeout(sim.tiltFallbackTimer);
        sim.tiltFallbackTimer = null;
      }
      applyTiltAngle(raw);
    }

    sim.orientHandler = handleOrientation;
    sim.orientAbsHandler = function (e) {
      if (gotOrientation) return;
      handleOrientation(e);
    };
    sim.motionHandler = function (e) {
      if (gotOrientation || !allowMotionFallback) return;
      var acc = e.accelerationIncludingGravity;
      if (!acc) return;
      var angle = getScreenOrientationAngle();
      var raw = null;
      if (angle === 90) {
        if (acc.y !== null && acc.y !== undefined && isFinite(acc.y)) raw = (acc.y / 5.5) * 20;
      } else if (angle === 270 || angle === -90) {
        if (acc.y !== null && acc.y !== undefined && isFinite(acc.y)) raw = (-acc.y / 5.5) * 20;
      } else if (angle === 180) {
        if (acc.x !== null && acc.x !== undefined && isFinite(acc.x)) raw = (acc.x / 5.5) * 20;
      } else {
        if (acc.x !== null && acc.x !== undefined && isFinite(acc.x)) raw = (-acc.x / 5.5) * 20;
      }
      if (raw !== null) applyTiltAngle(raw);
    };

    window.addEventListener('deviceorientation', sim.orientHandler);
    window.addEventListener('deviceorientationabsolute', sim.orientAbsHandler);
    window.addEventListener('devicemotion', sim.motionHandler);
    sim.tiltEnabled = true;

    sim.tiltFallbackTimer = setTimeout(function () {
      sim.tiltFallbackTimer = null;
      if (!gotOrientation) allowMotionFallback = true;
    }, 400);
  }

  function enableTiltSensor(isAuto) {
    var statusEl = document.getElementById('race-tilt-status');
    var needsPerm = typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function';

    if (needsPerm) {
      if (tiltPermissionGranted) {
        attachTiltListeners();
        refreshStatusText();
        return;
      }
      if (isAuto) {
        refreshStatusText();
        return;
      }
      DeviceOrientationEvent.requestPermission()
        .then(function (res) {
          if (res === 'granted') {
            tiltPermissionGranted = true;
            if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
              DeviceMotionEvent.requestPermission().catch(function () {});
            }
            attachTiltListeners();
            if (!V.Net || !V.Net.isHost()) claimLocalControl();
            refreshStatusText();
          } else if (statusEl) {
            statusEl.textContent = 'Permesso negato: usa i pulsanti ◀ ▶ o il touch';
          }
        })
        .catch(function () {
          if (statusEl) statusEl.textContent = 'Sensore bloccato su HTTP: usa ◀ ▶ o trascina sul canvas';
        });
    } else if (typeof DeviceOrientationEvent !== 'undefined' || typeof DeviceMotionEvent !== 'undefined') {
      attachTiltListeners();
      refreshStatusText();
    } else if (statusEl && !isAuto) {
      statusEl.textContent = 'Sensore non disponibile su questo dispositivo: usa ◀ ▶';
    }
  }

  function bindControls(canvas) {
    function moveToClientX(clientX) {
      var rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      if (!claimLocalControl()) return;
      var norm = (clientX - rect.left) / rect.width;
      sim.trainX = Math.max(44, Math.min(LOGICAL_W - 44, norm * LOGICAL_W));
    }
    canvas.addEventListener('pointerdown', function (e) { sim.pointerActive = true; moveToClientX(e.clientX); });
    canvas.addEventListener('pointermove', function (e) { if (sim.pointerActive) moveToClientX(e.clientX); });
    canvas.addEventListener('pointerup', function () { sim.pointerActive = false; });
    canvas.addEventListener('pointercancel', function () { sim.pointerActive = false; });

    function bindHold(id, side) {
      var btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (!claimLocalControl()) return;
        sim.keys[side] = true;
      });
      btn.addEventListener('pointerup', function () { sim.keys[side] = false; });
      btn.addEventListener('pointerleave', function () { sim.keys[side] = false; });
      btn.addEventListener('pointercancel', function () { sim.keys[side] = false; });
    }
    bindHold('btn-race-left', 'left');
    bindHold('btn-race-right', 'right');
  }

  V.Games = V.Games || {};
  V.Games.minigame_race = {
    stop: function () {
      sim.running = false;
      if (sim.rafId) { cancelAnimationFrame(sim.rafId); sim.rafId = null; }
      sim.keys.left = false;
      sim.keys.right = false;
      sim.pointerActive = false;
      removeTiltListeners();
    },
    init: function () {
      this.stop();
      resetSim();
      V.state.raceProgress = 0;
      V.state.raceMeters = 0;
      V.state.raceReplay = false;
    },
    primeTiltFromGesture: function () {
      if (typeof DeviceOrientationEvent !== 'undefined' &&
          typeof DeviceOrientationEvent.requestPermission === 'function' &&
          !tiltPermissionGranted) {
        DeviceOrientationEvent.requestPermission()
          .then(function (res) {
            if (res === 'granted') {
              tiltPermissionGranted = true;
              if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
                DeviceMotionEvent.requestPermission().catch(function () {});
              }
              if (sim.running) attachTiltListeners();
              refreshStatusText();
            }
          })
          .catch(function () {});
      }
    },
    applyRemoteFrame: function (frame) {
      sim.remoteFrame = frame;
      sim.remoteActiveUntil = Date.now() + 1400;
      sim.dist = frame.dist || 0;
      if (!sim.hasLocalInput) {
        sim.localControl = false;
      }
    },
    replay: function () {
      if (V.Net && V.Net.isConnected()) V.Net.send('minigame_replay');
      this.stop();
      resetSim();
      V.state.raceReplay = true;
      V.sfx.click();
      if (window.VEGLIONE_PAGE === 'mobile' && V.Mobile && V.Mobile.render) V.Mobile.render();
      else V.renderChallengeBody();
    },
    afterRender: function () {
      var canvas = document.getElementById('race-canvas');
      if (!canvas) return;
      if (!Array.isArray(sim.obstacles) || sim.obstacles.length === 0) {
        resetSim();
      }
      if (!sim.hasLocalInput) {
        sim.localControl = computeDefaultLocalControl();
      }
      var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
      sim.canvas = canvas;
      sim.ctx = canvas.getContext('2d');
      sim.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bindControls(canvas);
      if (!V.Net || !V.Net.isConnected() || V.Net.canActLocally()) {
        enableTiltSensor(true);
      }
      refreshStatusText();

      sim.running = true;
      sim.lastTs = 0;
      if (sim.rafId) cancelAnimationFrame(sim.rafId);
      sim.rafId = requestAnimationFrame(stepFrame);
    },
    render: function () {
      var hasMotion = typeof DeviceOrientationEvent !== 'undefined' || typeof DeviceMotionEvent !== 'undefined';
      var isTouchDevice = window.VEGLIONE_PAGE === 'mobile' ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0);
      var showTiltBtn = hasMotion && isTouchDevice;
      var needsIosUnlock = typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function' &&
        !tiltPermissionGranted;
      var tiltBtnLabel = needsIosUnlock ? 'Sblocca Sensore' : 'Centra';
      return '<div class="race-root text-center space-y-1.5">'
        + '<div class="race-top-row flex flex-wrap items-center justify-between gap-2">'
        + '<p class="race-prompt-text text-xs sm:text-sm md:text-base font-bold text-amber-100 text-left">Guida il <strong>Trenino di Natale</strong> nelle curve schivando panettoni, pandori, regali e brindisi!</p>'
        + '<span id="race-counter-badge" class="inline-flex items-center px-3 py-1 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] font-black text-xs sm:text-sm shrink-0">0% • ' + TOTAL_DIST + 'm al 2027</span></div>'
        + '<div class="race-progress-track w-full h-2 rounded-full bg-[#070b1a] overflow-hidden border border-[#d4a63f]/40">'
        + '<div id="race-progress-bar" class="h-full bg-gradient-to-r from-[#d4a63f] to-[#fef08a]" style="width:0%"></div></div>'
        + '<div class="race-stage-grid">'
        + '<div class="race-canvas-wrap mx-auto rounded-2xl overflow-hidden border-2 border-[#f5c869] shadow-2xl bg-[#09122e]">'
        + '<canvas id="race-canvas" class="w-full aspect-[640/420] block touch-none cursor-ew-resize"></canvas></div>'
        + '<button type="button" id="btn-race-left" class="race-btn-left btn-tv select-none touch-none inline-flex items-center justify-center gap-1 bg-[#070b1a] border-2 border-[#f5c869]/70 text-amber-100 font-black px-5 py-2 rounded-xl text-sm">'
        + V.icon('chevron-left', 'w-5 h-5') + ' <span>Sinistra</span></button>'
        + (showTiltBtn ? '<button type="button" id="btn-race-tilt" class="race-btn-tilt btn-tv inline-flex items-center justify-center gap-1 bg-[#1e3a8a] border border-blue-400/70 text-white font-bold px-3.5 py-2 rounded-xl text-xs">'
          + V.icon('smartphone', 'w-4 h-4') + ' <span class="race-tilt-btn-label">' + tiltBtnLabel + '</span></button>' : '')
        + '<button type="button" id="btn-race-right" class="race-btn-right btn-tv select-none touch-none inline-flex items-center justify-center gap-1 bg-[#070b1a] border-2 border-[#f5c869]/70 text-amber-100 font-black px-5 py-2 rounded-xl text-sm">'
        + '<span>Destra</span> ' + V.icon('chevron-right', 'w-5 h-5') + '</button>'
        + '</div>'
        + '<div id="race-tilt-status" class="race-status-line text-[11px] text-slate-300">PC: frecce ←/→ o A/D • Smartphone/Tablet: accelerometro automatico, touch o ◀ ▶</div>'
        + '<div id="race-tilt-bar-wrap" class="hidden max-w-xs mx-auto h-2 rounded-full bg-[#070b1a] border border-blue-400/50 relative overflow-hidden">'
        + '<div id="race-tilt-indicator" class="w-3 h-3 rounded-full bg-[#fef08a] absolute top-1/2 -translate-y-1/2 -translate-x-1/2" style="left:50%"></div></div>'
        + '</div>';
    },
    onClick: function (el) {
      if (el.id === 'btn-race-tilt') {
        if (sim.tiltEnabled && sim.tiltDataReceived) {
          sim.tiltZero = sim.tiltRawAngle;
          sim.tiltSteer = 0;
          if (!V.Net || !V.Net.isHost()) claimLocalControl();
          var statusEl = document.getElementById('race-tilt-status');
          if (statusEl) statusEl.textContent = 'Centro ricalibrato! Inclina il dispositivo per sterzare';
          if (V.showToast) V.showToast('Centro ricalibrato!');
        } else {
          enableTiltSensor(false);
        }
        return true;
      }
      return false;
    },
    onKey: function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        if (!claimLocalControl()) return true;
        sim.keys.left = true;
        return true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        if (!claimLocalControl()) return true;
        sim.keys.right = true;
        return true;
      }
      return false;
    },
    onKeyUp: function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') sim.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') sim.keys.right = false;
    }
  };
})(window.Veglione = window.Veglione || {});

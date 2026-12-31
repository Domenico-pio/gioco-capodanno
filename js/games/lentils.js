/* Mini-Gioco Arcade: Acchiappa le Lenticchie (caduta dall'alto su Canvas DPR-aware 60fps) */
(function (V) {
  'use strict';

  var LOGICAL_W = 600;
  var LOGICAL_H = 300;
  var POT_W = 108;
  var POT_H = 44;
  var POT_Y = LOGICAL_H - 54;
  var POT_SPEED = 420; /* px/s */

  var sim = {
    canvas: null,
    ctx: null,
    rafId: null,
    lastTs: 0,
    spawnTimer: 0,
    potX: LOGICAL_W / 2,
    potBounce: 0,
    lentils: [],
    sparks: [],
    keys: { left: false, right: false },
    pointerActive: false,
    running: false,
    finished: false,
    remoteActiveUntil: 0,
    lastNetSendAt: 0,
    remoteFrame: null
  };

  function resetSimData() {
    sim.potX = LOGICAL_W / 2;
    sim.potBounce = 0;
    sim.lentils = [];
    sim.sparks = [];
    sim.spawnTimer = 0.25;
    sim.lastTs = 0;
    sim.finished = false;
    sim.keys.left = false;
    sim.keys.right = false;
    sim.pointerActive = false;
  }

  function spawnLentil() {
    var golden = Math.random() < 0.2; /* 20% lenticchia d'oro vale +2 */
    var r = golden ? 13 : 11;
    var margin = 36;
    sim.lentils.push({
      x: margin + Math.random() * (LOGICAL_W - margin * 2),
      y: -18,
      r: r,
      vy: (golden ? 155 : 118) + Math.random() * 48,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 3.2,
      golden: golden,
      value: golden ? 2 : 1
    });
  }

  function spawnSparks(x, y, golden) {
    var colors = golden ? ['#fef08a', '#f5c869', '#ffffff'] : ['#fcd34d', '#fb923c', '#fef08a'];
    for (var i = 0; i < (golden ? 16 : 9); i++) {
      var a = -Math.PI + Math.random() * Math.PI;
      var spd = 70 + Math.random() * 140;
      sim.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 30,
        life: 1,
        r: 2.2 + Math.random() * 2.5,
        c: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function updateProgressUI() {
    var s = V.state;
    var lbl = document.getElementById('lentils-counter-badge');
    if (lbl) lbl.textContent = s.lentilsCollectedCount + ' / ' + s.lentilsTarget + ' in pentola';
  }

  function drawScene(ctx) {
    /* Sfondo notturno */
    var bg = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    bg.addColorStop(0, '#060a1c');
    bg.addColorStop(1, '#151e42');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    /* Stelline */
    ctx.fillStyle = 'rgba(254, 240, 138, 0.55)';
    var stars = [[42, 34], [120, 62], [210, 26], [315, 52], [430, 30], [520, 68], [568, 28], [76, 118], [490, 126]];
    for (var i = 0; i < stars.length; i++) {
      ctx.beginPath();
      ctx.arc(stars[i][0], stars[i][1], (i % 2 === 0 ? 2 : 1.4), 0, Math.PI * 2);
      ctx.fill();
    }

    /* Pavimento tavolo */
    ctx.fillStyle = '#0d132b';
    ctx.fillRect(0, LOGICAL_H - 18, LOGICAL_W, 18);
    ctx.strokeStyle = 'rgba(245, 200, 105, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, LOGICAL_H - 18);
    ctx.lineTo(LOGICAL_W, LOGICAL_H - 18);
    ctx.stroke();

    /* Lenticchie in caduta */
    for (var l = 0; l < sim.lentils.length; l++) {
      var ln = sim.lentils[l];
      ctx.save();
      ctx.translate(ln.x, ln.y);
      ctx.rotate(ln.rot);
      if (ln.golden) {
        ctx.shadowColor = '#fef08a';
        ctx.shadowBlur = 14;
      }
      ctx.fillStyle = ln.golden ? '#facc15' : '#b45309';
      ctx.strokeStyle = ln.golden ? '#ffffff' : '#fcd34d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, ln.r, ln.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = ln.golden ? 'rgba(255,255,255,0.8)' : 'rgba(254,240,138,0.55)';
      ctx.beginPath();
      ctx.ellipse(-ln.r * 0.28, -ln.r * 0.22, ln.r * 0.32, ln.r * 0.18, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* Pentola dorata mobile */
    var bounceOffset = Math.sin(sim.potBounce * Math.PI) * 7;
    var px = sim.potX;
    var py = POT_Y + bounceOffset;

    ctx.save();
    /* Vapore festoso al traguardo */
    if (sim.finished) {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.8)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (var v = -1; v <= 1; v++) {
        var vx = px + v * 26;
        var wave = Math.sin(Date.now() * 0.006 + v) * 6;
        ctx.beginPath();
        ctx.moveTo(vx, py - 10);
        ctx.quadraticCurveTo(vx + wave, py - 28, vx - wave * 0.5, py - 46);
        ctx.stroke();
      }
    }

    /* Manici */
    ctx.fillStyle = '#d4a63f';
    ctx.fillRect(px - POT_W / 2 - 12, py + 8, 14, 9);
    ctx.fillRect(px + POT_W / 2 - 2, py + 8, 14, 9);

    /* Corpo pentola */
    var pGrad = ctx.createLinearGradient(px - POT_W / 2, py, px + POT_W / 2, py);
    pGrad.addColorStop(0, '#1e293b');
    pGrad.addColorStop(0.5, '#334155');
    pGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = '#f5c869';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - POT_W / 2, py);
    ctx.lineTo(px + POT_W / 2, py);
    ctx.lineTo(px + POT_W / 2 - 6, py + POT_H - 12);
    ctx.quadraticCurveTo(px + POT_W / 2 - 6, py + POT_H, px + POT_W / 2 - 22, py + POT_H);
    ctx.lineTo(px - POT_W / 2 + 22, py + POT_H);
    ctx.quadraticCurveTo(px - POT_W / 2 + 6, py + POT_H, px - POT_W / 2 + 6, py + POT_H - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    /* Bocca pentola */
    var fullRatio = Math.min(1, V.state.lentilsCollectedCount / V.state.lentilsTarget);
    ctx.fillStyle = fullRatio > 0 ? '#92400e' : '#090f24';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(px, py, POT_W / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    /* Etichetta conteggio sulla pentola */
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 15px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(V.state.lentilsCollectedCount + '/' + V.state.lentilsTarget, px, py + 29);
    ctx.restore();

    /* Scintille raccolta */
    for (var k = 0; k < sim.sparks.length; k++) {
      var sp = sim.sparks[k];
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.c;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    /* Banner completamento */
    if (sim.finished) {
      ctx.fillStyle = 'rgba(7, 11, 26, 0.72)';
      ctx.fillRect(0, 88, LOGICAL_W, 74);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 28px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Pentola piena! Buon 2027!', LOGICAL_W / 2, 134);
    }
  }

  function stepFrame(ts) {
    if (!sim.running || !sim.canvas || !sim.ctx) return;
    if (!sim.lastTs) sim.lastTs = ts;
    var dt = Math.min(0.05, (ts - sim.lastTs) / 1000);
    sim.lastTs = ts;

    /* Modalità spettatore remota: se un telefono sta giocando live, disegna lo snapshot ricevuto */
    if (Date.now() < sim.remoteActiveUntil && sim.remoteFrame) {
      sim.potX = sim.remoteFrame.potX;
      sim.potBounce = sim.remoteFrame.potBounce || 0;
      sim.lentils = sim.remoteFrame.lentils || [];
      sim.finished = !!sim.remoteFrame.finished;
      drawScene(sim.ctx);
      sim.rafId = requestAnimationFrame(stepFrame);
      return;
    }

    /* Se siamo un telefono spettatore (non di turno), resta in attesa dei frame remoti */
    if (V.Net && V.Net.isConnected() && !V.Net.canActLocally()) {
      drawScene(sim.ctx);
      sim.rafId = requestAnimationFrame(stepFrame);
      return;
    }

    /* Se siamo Host TV e un telefono sta giocando, aspetta che il telefono finisca (o input locale Host) */
    var dir = (sim.keys.right ? 1 : 0) - (sim.keys.left ? 1 : 0);
    if (dir !== 0 && !sim.finished) {
      sim.potX += dir * POT_SPEED * dt;
    }
    var minX = POT_W / 2 + 10;
    var maxX = LOGICAL_W - POT_W / 2 - 10;
    if (sim.potX < minX) sim.potX = minX;
    if (sim.potX > maxX) sim.potX = maxX;

    if (sim.potBounce > 0) sim.potBounce = Math.max(0, sim.potBounce - dt * 4.5);

    /* Spawn e caduta lenticchie */
    if (!sim.finished) {
      sim.spawnTimer -= dt;
      if (sim.spawnTimer <= 0) {
        spawnLentil();
        sim.spawnTimer = 0.62 + Math.random() * 0.3;
      }
    }

    var remaining = [];
    for (var i = 0; i < sim.lentils.length; i++) {
      var ln = sim.lentils[i];
      ln.y += ln.vy * dt;
      ln.rot += ln.vrot * dt;

      var caughtX = Math.abs(ln.x - sim.potX) <= POT_W / 2 + ln.r * 0.65;
      var caughtY = ln.y + ln.r >= POT_Y - 10 && ln.y - ln.r <= POT_Y + 18;
      if (!sim.finished && caughtX && caughtY) {
        sim.potBounce = 1;
        spawnSparks(ln.x, POT_Y, ln.golden);
        var s = V.state;
        s.lentilsCollectedCount = Math.min(s.lentilsTarget, s.lentilsCollectedCount + ln.value);
        V.sfx.note(440 + s.lentilsCollectedCount * 42);
        updateProgressUI();

        if (s.lentilsCollectedCount >= s.lentilsTarget) {
          sim.finished = true;
          sim.lentils = [];
          if (V.Net && V.Net.isConnected()) {
            V.Net.send('lentils_frame', { potX: sim.potX, potBounce: 1, lentils: [], count: s.lentilsTarget, finished: true });
            V.Net.send('lentils_complete');
          } else {
            V.completeActiveMinigame('10/10 lenticchie raccolte nella pentola!');
            var footerEl = document.getElementById('ch-footer-slot');
            if (footerEl && V.renderChallengeActions) {
              footerEl.innerHTML = V.renderChallengeActions(s.activeChallenge);
            }
          }
          break;
        }
        continue;
      }
      if (ln.y < LOGICAL_H + 30) remaining.push(ln);
    }
    sim.lentils = remaining;

    /* Streaming live verso TV/altri telefoni (~16fps) quando connesso */
    if (V.Net && V.Net.isConnected() && (ts - sim.lastNetSendAt) >= 60) {
      sim.lastNetSendAt = ts;
      V.Net.send('lentils_frame', {
        potX: Math.round(sim.potX),
        potBounce: sim.potBounce,
        lentils: sim.lentils.map(function (it) {
          return { x: Math.round(it.x), y: Math.round(it.y), r: it.r, rot: Number(it.rot.toFixed(2)), golden: it.golden, value: it.value };
        }),
        count: V.state.lentilsCollectedCount,
        finished: sim.finished
      });
    }

    /* Scintille */
    var liveSparks = [];
    for (var k = 0; k < sim.sparks.length; k++) {
      var sp = sim.sparks[k];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 260 * dt;
      sp.life -= dt * 2.2;
      if (sp.life > 0) liveSparks.push(sp);
    }
    sim.sparks = liveSparks;

    drawScene(sim.ctx);
    sim.rafId = requestAnimationFrame(stepFrame);
  }

  function bindCanvasPointer(canvas) {
    function moveToClientX(clientX) {
      var rect = canvas.getBoundingClientRect();
      if (rect.width <= 0) return;
      if (V.Net && V.Net.isConnected() && !V.Net.canActLocally()) return;
      sim.remoteActiveUntil = 0; /* Input locale riprende il controllo */
      var norm = (clientX - rect.left) / rect.width;
      sim.potX = Math.max(POT_W / 2 + 10, Math.min(LOGICAL_W - POT_W / 2 - 10, norm * LOGICAL_W));
    }
    canvas.addEventListener('pointerdown', function (e) {
      sim.pointerActive = true;
      moveToClientX(e.clientX);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (sim.pointerActive || e.pointerType === 'mouse') {
        moveToClientX(e.clientX);
      }
    });
    canvas.addEventListener('pointerup', function () { sim.pointerActive = false; });
    canvas.addEventListener('pointercancel', function () { sim.pointerActive = false; });
  }

  function bindHoldButton(id, side) {
    var btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener('pointerdown', function () {
      sim.keys[side] = true;
    });
    btn.addEventListener('pointerup', function () { sim.keys[side] = false; });
    btn.addEventListener('pointerleave', function () { sim.keys[side] = false; });
    btn.addEventListener('pointercancel', function () { sim.keys[side] = false; });
  }

  V.Games = V.Games || {};
  V.Games.minigame_lentils = {
    stop: function () {
      sim.running = false;
      if (sim.rafId) {
        cancelAnimationFrame(sim.rafId);
        sim.rafId = null;
      }
      sim.keys.left = false;
      sim.keys.right = false;
      sim.pointerActive = false;
    },
    init: function () {
      this.stop();
      resetSimData();
      V.state.lentilsCollectedCount = 0;
      V.state.lentilsReplay = false;
    },
    applyRemoteFrame: function (frame) {
      sim.remoteFrame = frame;
      sim.remoteActiveUntil = Date.now() + 1400;
      V.state.lentilsCollectedCount = frame.count || 0;
      updateProgressUI();
    },
    replay: function () {
      if (V.Net && V.Net.isConnected()) { V.Net.send('minigame_replay'); }
      this.stop();
      resetSimData();
      sim.remoteActiveUntil = 0;
      V.state.lentilsCollectedCount = 0;
      V.state.lentilsReplay = true;
      V.sfx.click();
      if (window.VEGLIONE_PAGE === 'mobile' && V.Mobile && V.Mobile.render) V.Mobile.render();
      else V.renderChallengeBody();
    },
    afterRender: function () {
      var canvas = document.getElementById('lentils-canvas');
      if (!canvas) return;
      var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      canvas.width = LOGICAL_W * dpr;
      canvas.height = LOGICAL_H * dpr;
      sim.canvas = canvas;
      sim.ctx = canvas.getContext('2d');
      sim.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      bindCanvasPointer(canvas);
      bindHoldButton('btn-lentil-left', 'left');
      bindHoldButton('btn-lentil-right', 'right');

      sim.finished = V.state.lentilsCollectedCount >= V.state.lentilsTarget;
      sim.running = true;
      sim.lastTs = 0;
      if (sim.rafId) cancelAnimationFrame(sim.rafId);
      sim.rafId = requestAnimationFrame(stepFrame);
    },
    nudge: function (dir) {
      if (sim.finished) return;
      if (V.Net && V.Net.isConnected() && !V.Net.canActLocally()) return;
      sim.remoteActiveUntil = 0;
      sim.potX = Math.max(POT_W / 2 + 10, Math.min(LOGICAL_W - POT_W / 2 - 10, sim.potX + dir * 48));
    },
    render: function () {
      var s = V.state;
      return '<div class="text-center space-y-2.5">'
        + '<div class="flex flex-wrap items-center justify-between gap-2">'
        + '<p class="text-sm sm:text-base font-bold text-amber-100 text-left">Muovi la pentola per <strong>acchiappare 10 lenticchie</strong> che cadono! (Quelle dorate valgono +2)</p>'
        + '<span id="lentils-counter-badge" class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] font-black text-sm shrink-0">'
        + s.lentilsCollectedCount + ' / ' + s.lentilsTarget + ' in pentola</span></div>'
        + '<div class="w-full max-w-2xl mx-auto rounded-2xl overflow-hidden border-2 border-[#f5c869] shadow-2xl bg-[#060a1c]">'
        + '<canvas id="lentils-canvas" class="w-full aspect-[2/1] block touch-none cursor-ew-resize"></canvas>'
        + '</div>'
        + '<div class="flex items-center justify-center gap-3">'
        + '<button type="button" id="btn-lentil-left" class="btn-tv inline-flex items-center gap-1.5 bg-[#070b1a] border-2 border-[#f5c869]/70 text-amber-100 font-black px-5 py-2 rounded-xl text-sm">'
        + V.icon('chevron-left', 'w-5 h-5') + ' Sinistra (←)</button>'
        + '<span class="text-xs text-slate-300 hidden sm:inline">Tasti ←/→, A/D, mouse o touch</span>'
        + '<button type="button" id="btn-lentil-right" class="btn-tv inline-flex items-center gap-1.5 bg-[#070b1a] border-2 border-[#f5c869]/70 text-amber-100 font-black px-5 py-2 rounded-xl text-sm">'
        + 'Destra (→) ' + V.icon('chevron-right', 'w-5 h-5') + '</button>'
        + '</div></div>';
    },
    onClick: function (el) {
      if (el.id === 'btn-lentil-left') { this.nudge(-1); return true; }
      if (el.id === 'btn-lentil-right') { this.nudge(1); return true; }
      return false;
    },
    onKey: function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        sim.keys.left = true;
        return true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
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

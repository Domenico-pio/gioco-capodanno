/* Canvas pirotecnico DPR-aware — Gran Finale "Buon 2027" con cornice di fuochi e scie luminose */
(function (V) {
  'use strict';

  var MAX_PARTICLES = 900;
  var canvas = null;
  var ctx = null;
  var particles = [];
  var running = false;
  var continuousTimer = null;
  var viewW = 0;
  var viewH = 0;

  V.midnightCelebrated = false;

  V.initFireworks = function () {
    canvas = document.getElementById('fx-canvas');
    ctx = canvas ? canvas.getContext('2d') : null;
    V.resizeFx();
    window.addEventListener('resize', V.resizeFx);
  };

  V.resizeFx = function () {
    if (!canvas || !ctx) return;
    var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    canvas.style.width = viewW + 'px';
    canvas.style.height = viewH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  function pickBurstCenter(perimeter) {
    if (!perimeter) {
      return { x: viewW * (0.1 + Math.random() * 0.8), y: viewH * (0.1 + Math.random() * 0.55) };
    }
    var side = Math.floor(Math.random() * 5);
    if (side === 0) return { x: viewW * (0.06 + Math.random() * 0.88), y: viewH * (0.06 + Math.random() * 0.2) }; /* sopra */
    if (side === 1) return { x: viewW * (0.06 + Math.random() * 0.88), y: viewH * (0.76 + Math.random() * 0.18) }; /* sotto */
    if (side === 2) return { x: viewW * (0.04 + Math.random() * 0.18), y: viewH * (0.18 + Math.random() * 0.64) }; /* sinistra */
    if (side === 3) return { x: viewW * (0.78 + Math.random() * 0.18), y: viewH * (0.18 + Math.random() * 0.64) }; /* destra */
    return { x: viewW * (0.2 + Math.random() * 0.6), y: viewH * (0.15 + Math.random() * 0.7) };
  }

  function spawnBurst(opts) {
    if (!canvas || !ctx || document.hidden) return;
    if (particles.length >= MAX_PARTICLES) return;
    opts = opts || {};
    var colors = ['#f5c869', '#fef08a', '#ffffff', '#fb7185', '#60a5fa', '#c084fc', '#34d399', '#fb923c'];
    var pos = pickBurstCenter(!!opts.perimeter);
    var count = opts.count || (opts.perimeter ? 64 : 44);
    var baseColor = Math.random() < 0.45 ? colors[Math.floor(Math.random() * colors.length)] : null;

    for (var i = 0; i < count; i++) {
      var ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.12;
      var spd = (opts.perimeter ? 2.6 : 2.2) + Math.random() * (opts.perimeter ? 6.8 : 5.4);
      var col = baseColor && Math.random() < 0.7 ? baseColor : colors[Math.floor(Math.random() * colors.length)];
      particles.push({
        x: pos.x,
        y: pos.y,
        px: pos.x,
        py: pos.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: 0.011 + Math.random() * 0.01,
        r: 2 + Math.random() * 3.2,
        c: col
      });
    }
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  }

  function tick() {
    if (!canvas || !ctx) {
      running = false;
      return;
    }
    ctx.clearRect(0, 0, viewW, viewH);
    var alive = [];
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.px = p.x;
      p.py = p.y;
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.988;
      p.vy += 0.055;
      p.life -= p.decay;
      if (p.life > 0) {
        ctx.globalAlpha = Math.max(0, p.life);
        /* Scia luminosa */
        ctx.strokeStyle = p.c;
        ctx.lineWidth = Math.max(1.2, p.r * 0.75);
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        /* Testa brillante */
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.65 + p.life * 0.35), 0, Math.PI * 2);
        ctx.fillStyle = p.life > 0.75 ? '#ffffff' : p.c;
        ctx.fill();
        alive.push(p);
      }
    }
    ctx.globalAlpha = 1;
    particles = alive;
    if (particles.length > 0) {
      requestAnimationFrame(tick);
    } else {
      running = false;
    }
  }

  V.launchFireworks = function (bursts) {
    var total = bursts || 3;
    for (var b = 0; b < total; b++) {
      setTimeout(function () { spawnBurst({ perimeter: false }); }, b * 220);
    }
  };

  V.startContinuousFireworks = function () {
    V.stopContinuousFireworks();
    /* Salva iniziale imponente attorno alla scritta "Buon 2027" */
    for (var b = 0; b < 10; b++) {
      setTimeout(function () { spawnBurst({ perimeter: true, count: 68 }); }, b * 140);
    }
    continuousTimer = setInterval(function () {
      spawnBurst({ perimeter: true, count: 60 });
      spawnBurst({ perimeter: true, count: 52 });
    }, 340);
  };

  V.stopContinuousFireworks = function () {
    if (continuousTimer) {
      clearInterval(continuousTimer);
      continuousTimer = null;
    }
  };

  V.triggerFinishCelebration = function (subtitle) {
    V.sfx.fanfare();
    V.startContinuousFireworks();
    var subEl = document.getElementById('finish-subtitle');
    if (subEl) {
      if (subtitle) {
        subEl.textContent = subtitle;
        subEl.classList.remove('hidden');
      } else {
        subEl.textContent = '';
        subEl.classList.add('hidden');
      }
    }
    var ov = document.getElementById('finish-overlay');
    if (ov) {
      ov.classList.remove('hidden');
      ov.classList.add('flex');
    }
  };

  V.closeFinishCelebration = function () {
    V.stopContinuousFireworks();
    var ov = document.getElementById('finish-overlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
  };
})(window.Veglione = window.Veglione || {});

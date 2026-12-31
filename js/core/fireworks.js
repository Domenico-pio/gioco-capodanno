/* Canvas pirotecnico DPR-aware con sottotitolo vincitore opzionale */
(function (V) {
  'use strict';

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

  function spawnBurst() {
    if (!canvas || !ctx || document.hidden) return;
    var colors = ['#f5c869', '#fef08a', '#ffffff', '#fb7185', '#60a5fa', '#c084fc', '#34d399'];
    var cx = viewW * (0.1 + Math.random() * 0.8);
    var cy = viewH * (0.1 + Math.random() * 0.55);
    var count = 42;
    for (var i = 0; i < count; i++) {
      var ang = (Math.PI * 2 * i) / count;
      var spd = 2.4 + Math.random() * 5.8;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        r: 2 + Math.random() * 3,
        c: colors[Math.floor(Math.random() * colors.length)]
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
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.055;
      p.life -= 0.015;
      if (p.life > 0) {
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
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
      setTimeout(spawnBurst, b * 240);
    }
  };

  V.startContinuousFireworks = function () {
    V.stopContinuousFireworks();
    V.launchFireworks(6);
    continuousTimer = setInterval(spawnBurst, 650);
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

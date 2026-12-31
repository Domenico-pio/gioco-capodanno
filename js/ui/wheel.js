/* Motore Ruota Trivial SVG a 18 spicchi (fisica easeOutQuint, tick audio, flap puntatore) */
(function (V) {
  'use strict';

  var CX = 300;
  var CY = 300;
  var R_OUTER = 264;
  var R_NUM = 232;
  var R_ICON = 166;
  var spinRafId = null;

  function polar(cx, cy, r, deg) {
    var rad = ((deg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function slicePath(cx, cy, r, startDeg, endDeg) {
    var p1 = polar(cx, cy, r, startDeg);
    var p2 = polar(cx, cy, r, endDeg);
    var largeArc = endDeg - startDeg > 180 ? 1 : 0;
    return 'M ' + cx + ' ' + cy
      + ' L ' + p1.x.toFixed(2) + ' ' + p1.y.toFixed(2)
      + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' 1 ' + p2.x.toFixed(2) + ' ' + p2.y.toFixed(2)
      + ' Z';
  }

  /* Icona SVG posizionata dentro lo spicchio usando un <g> tradotto */
  function embeddedIconSVG(iconName, x, y, size, rotDeg) {
    var raw = V.ICONS[iconName];
    if (!raw) return '';
    var inner = raw
      .replace(/^<svg[^>]*>/i, '')
      .replace(/<\/svg>$/i, '');
    var scale = size / 24;
    return '<g transform="translate(' + x.toFixed(2) + ',' + y.toFixed(2) + ') rotate(' + rotDeg.toFixed(1) + ') scale(' + scale.toFixed(3) + ') translate(-12,-12)"'
      + ' fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.95">'
      + inner + '</g>';
  }

  function applyWheelTransform(deg) {
    var rotor = document.getElementById('wheel-rotor');
    if (rotor) rotor.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + CX + ' ' + CY + ')');
  }

  function flapPointer() {
    var ptr = document.getElementById('wheel-pointer');
    if (!ptr) return;
    ptr.classList.remove('wheel-pointer-flap');
    void ptr.offsetWidth;
    ptr.classList.add('wheel-pointer-flap');
  }

  V.renderWheel = function () {
    var wrap = document.getElementById('wheel-container');
    if (!wrap) return;
    var s = V.state;
    var ang = V.SLICE_ANGLE;
    var slicesHtml = '';
    var bulbsHtml = '';

    for (var i = 0; i < V.WHEEL_SLICES.length; i++) {
      var sl = V.WHEEL_SLICES[i];
      var cat = V.CATEGORIES[sl.category];
      var start = i * ang;
      var end = start + ang;
      var mid = start + ang / 2;
      var isSelected = s.selectedSliceId === sl.id;
      var fill = (i % 2 === 0) ? cat.sliceColor : cat.sliceAlt;

      var numPos = polar(CX, CY, R_NUM, mid);
      var icoPos = polar(CX, CY, R_ICON, mid);

      slicesHtml += '<g class="wheel-slice' + (isSelected ? ' wheel-slice-active' : '') + '" data-wheel-slice="' + sl.id + '">'
        + '<path d="' + slicePath(CX, CY, R_OUTER, start, end) + '" fill="' + fill + '"'
        + ' stroke="' + (isSelected ? '#ffffff' : '#f5c869') + '" stroke-width="' + (isSelected ? '4.5' : '2') + '"/>'
        + '<text x="' + numPos.x.toFixed(1) + '" y="' + numPos.y.toFixed(1) + '" fill="#fef08a"'
        + ' font-family="Segoe UI,system-ui,sans-serif" font-weight="900" font-size="16"'
        + ' text-anchor="middle" dominant-baseline="central"'
        + ' transform="rotate(' + mid.toFixed(1) + ' ' + numPos.x.toFixed(1) + ' ' + numPos.y.toFixed(1) + ')">'
        + sl.id + '</text>'
        + embeddedIconSVG(cat.icon, icoPos.x, icoPos.y, 24, mid)
        + '</g>';

      var bp = polar(CX, CY, R_OUTER + 14, start);
      bulbsHtml += '<circle cx="' + bp.x.toFixed(1) + '" cy="' + bp.y.toFixed(1) + '" r="4.8"'
        + ' fill="' + (i % 2 === 0 ? '#fef08a' : '#f5c869') + '"'
        + ' class="wheel-bulb" style="animation-delay:' + (i * 0.08).toFixed(2) + 's"/>';
    }

    var hubLabel = s.selectedSliceId !== null ? 'APRI' : (s.spinning ? '...' : 'GIRA');
    var svg = '<svg viewBox="0 0 600 600" class="wheel-svg" role="img" aria-label="Ruota Trivial a 18 spicchi">'
      + '<defs>'
      + '<radialGradient id="wheel-hub-grad" cx="50%" cy="35%" r="65%">'
      + '<stop offset="0%" stop-color="#fef08a"/><stop offset="65%" stop-color="#f5c869"/><stop offset="100%" stop-color="#b45309"/>'
      + '</radialGradient>'
      + '<filter id="wheel-shadow" x="-15%" y="-15%" width="130%" height="130%">'
      + '<feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="#000000" flood-opacity="0.65"/>'
      + '</filter></defs>'
      /* Cornice esterna con lampadine */
      + '<circle cx="300" cy="300" r="286" fill="#0b1128" stroke="#f5c869" stroke-width="6" filter="url(#wheel-shadow)"/>'
      + '<circle cx="300" cy="300" r="271" fill="none" stroke="#d4a63f" stroke-width="2" opacity="0.65"/>'
      + bulbsHtml
      /* Gruppo rotante */
      + '<g id="wheel-rotor" transform="rotate(' + s.wheelAngle.toFixed(2) + ' 300 300)">'
      + slicesHtml
      + '</g>'
      /* Mozzo centrale cliccabile */
      + '<g id="wheel-hub-btn" class="wheel-hub-btn" role="button" tabindex="0" aria-label="' + hubLabel + '">'
      + '<circle cx="300" cy="300" r="66" fill="#070b1a" stroke="#f5c869" stroke-width="5"/>'
      + '<circle cx="300" cy="300" r="56" fill="url(#wheel-hub-grad)" stroke="#ffffff" stroke-width="2"/>'
      + '<text x="300" y="302" text-anchor="middle" dominant-baseline="central" fill="#070b1a"'
      + ' font-family="Segoe UI,system-ui,sans-serif" font-weight="900" font-size="22" letter-spacing="0.06em">'
      + hubLabel + '</text></g>'
      /* Puntatore in cima (ore 12) */
      + '<g id="wheel-pointer" class="wheel-pointer">'
      + '<polygon points="282,6 318,6 300,48" fill="#fef08a" stroke="#78350f" stroke-width="3" stroke-linejoin="round"/>'
      + '<circle cx="300" cy="14" r="6" fill="#b45309" stroke="#fef08a" stroke-width="2"/>'
      + '</g>'
      + '</svg>';

    wrap.innerHTML = svg;
  };

  V.stopWheelSpin = function () {
    if (spinRafId) {
      cancelAnimationFrame(spinRafId);
      spinRafId = null;
    }
    V.state.spinning = false;
  };

  function runSpinAnimation(startAngle, endAngle, duration, targetSliceId, fromServer) {
    var s = V.state;
    var ang = V.SLICE_ANGLE;
    if (spinRafId) {
      cancelAnimationFrame(spinRafId);
      spinRafId = null;
    }

    s.spinning = true;
    s.selectedSliceId = null;
    s.statusMessage = 'La ruota gira... quale categoria uscirà?';
    V.renderTurnPanel();
    V.renderWheel();

    var startTime = performance.now();
    var lastTickBucket = Math.floor(startAngle / ang);

    function easeOutQuint(t) {
      return 1 - Math.pow(1 - t, 5);
    }

    function frame(now) {
      var t = Math.min(1, (now - startTime) / duration);
      var current = startAngle + (endAngle - startAngle) * easeOutQuint(t);
      s.wheelAngle = current;
      applyWheelTransform(current);

      var bucket = Math.floor(current / ang);
      if (bucket !== lastTickBucket) {
        lastTickBucket = bucket;
        V.sfx.tick();
        flapPointer();
      }

      if (t < 1) {
        spinRafId = requestAnimationFrame(frame);
      } else {
        spinRafId = null;
        if (!fromServer) {
          s.spinning = false;
          s.selectedSliceId = targetSliceId;
          V.sfx.pop();
          V.setDefaultStatusMessage();
          V.saveState();
          V.renderAll();
        }
      }
    }

    V.sfx.click();
    spinRafId = requestAnimationFrame(frame);
  }

  V.animateWheelTo = function (payload) {
    if (!payload) return;
    runSpinAnimation(payload.startAngle, payload.endAngle, payload.duration || 3400, payload.targetSliceId, true);
  };

  V.spinWheel = function () {
    var s = V.state;
    if (s.spinning) return;

    if (V.Net && V.Net.isConnected()) {
      if (!V.Net.canActLocally()) {
        V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!');
        return;
      }
      V.Net.send(s.selectedSliceId !== null ? 'open_selected_slice' : 'spin_wheel');
      return;
    }

    /* Modalità locale (file://) */
    if (s.selectedSliceId !== null) {
      V.openSelectedSliceChallenge();
      return;
    }

    var ang = V.SLICE_ANGLE;
    var count = V.WHEEL_SLICES.length;
    var targetIdx = Math.floor(Math.random() * count);
    var targetSlice = V.WHEEL_SLICES[targetIdx];
    var jitter = (Math.random() - 0.5) * 12;
    var desiredMod = (360 - ((targetIdx * ang) + ang / 2) + jitter + 360) % 360;
    var curMod = ((s.wheelAngle % 360) + 360) % 360;
    var delta = (desiredMod - curMod + 360) % 360;
    var fullTurns = (5 + Math.floor(Math.random() * 2)) * 360;
    runSpinAnimation(s.wheelAngle, s.wheelAngle + fullTurns + delta, 3400, targetSlice.id, false);
  };

  V.selectSliceManually = function (sliceId) {
    var s = V.state;
    if (s.spinning) return;
    var sl = V.WHEEL_SLICES[sliceId - 1];
    if (!sl) return;
    if (V.Net && V.Net.isConnected()) {
      if (!V.Net.canActLocally()) {
        V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!');
        return;
      }
      V.Net.send('select_slice', { sliceId: sl.id });
      return;
    }
    s.selectedSliceId = sl.id;
    s.jollyChooseCategory = false;
    V.sfx.click();
    V.openCategoryChallenge(sl.category);
  };
})(window.Veglione = window.Veglione || {});

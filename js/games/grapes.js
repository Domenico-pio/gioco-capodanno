/* Mini-Gioco: I 12 Chicchi d'Uva — Drag & Drop nella bocca (5 chicchi, almeno 2 buoni, marci -1) */
(function (V) {
  'use strict';

  var drag = null;
  var boundDocEvents = false;

  function renderGrapeSVG(isBad) {
    if (isBad) {
      /* Chicco secco / marcio ben riconoscibile */
      return '<svg viewBox="0 0 64 64" class="w-12 h-12 sm:w-14 sm:h-14 pointer-events-none" xmlns="http://www.w3.org/2000/svg">'
        + '<path d="M25 14c-3-4 1-8 5-7M39 14c3-4 0-8-4-7" stroke="#84cc16" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.65"/>'
        + '<path d="M32 16c-1-4 1-7 3-8" stroke="#78350f" stroke-width="2.5" stroke-linecap="round"/>'
        + '<path d="M20 26c-4 6-3 18 4 24 6 5 15 4 20-2 5-6 5-17 0-23-5-6-18-6-24 1Z" fill="#5b4d29" stroke="#3b2f13" stroke-width="2.6"/>'
        + '<path d="M22 33c4 2 8-1 11 2s6-1 9 1M24 41c5 1 9 3 14 0" stroke="#2d230d" stroke-width="2" fill="none" stroke-linecap="round"/>'
        + '<circle cx="26" cy="30" r="2.4" fill="#3f6212"/>'
        + '<circle cx="38" cy="40" r="3" fill="#292524" opacity="0.75"/>'
        + '<circle cx="36" cy="27" r="2" fill="#4d7c0f" opacity="0.8"/>'
        + '</svg>';
    }
    /* Chicco d'uva buono, succoso e brillante */
    return '<svg viewBox="0 0 64 64" class="w-12 h-12 sm:w-14 sm:h-14 pointer-events-none" xmlns="http://www.w3.org/2000/svg">'
      + '<defs><radialGradient id="good-g-rad" cx="35%" cy="30%" r="70%">'
      + '<stop offset="0%" stop-color="#f3e8ff"/><stop offset="40%" stop-color="#a855f7"/><stop offset="100%" stop-color="#581c87"/>'
      + '</radialGradient></defs>'
      + '<path d="M32 16c-1-4 1-7 4-9" stroke="#166534" stroke-width="2.8" stroke-linecap="round"/>'
      + '<path d="M33 13c5-3 10-1 10 3-5 2-9 0-10-3Z" fill="#34d399" stroke="#065f46" stroke-width="1.4"/>'
      + '<circle cx="32" cy="36" r="19" fill="url(#good-g-rad)" stroke="#e9d5ff" stroke-width="2.4"/>'
      + '<ellipse cx="25" cy="28" rx="6" ry="3.8" fill="#ffffff" opacity="0.58" transform="rotate(-28 25 28)"/>'
      + '</svg>';
  }

  function renderFaceSVG(faceState, done) {
    var mode = done ? 'win' : (faceState || 'idle');
    var skin = mode === 'gross' ? '#bef264' : '#fde68a';
    var skinStroke = mode === 'gross' ? '#4d7c0f' : '#d97706';
    var faceCls = mode === 'chew' ? 'face-chewing' : (mode === 'gross' ? 'face-gross' : '');

    var eyes = '<circle cx="122" cy="86" r="9" fill="#0f172a"/><circle cx="178" cy="86" r="9" fill="#0f172a"/>'
      + '<circle cx="125" cy="83" r="3" fill="#ffffff"/><circle cx="181" cy="83" r="3" fill="#ffffff"/>';
    if (mode === 'gross') {
      eyes = '<path d="M114 78l16 16M130 78l-16 16M170 78l16 16M186 78l-16 16" stroke="#365314" stroke-width="4.5" stroke-linecap="round"/>';
    } else if (mode === 'win') {
      eyes = '<path d="M112 88Q122 74 132 88M168 88Q178 74 188 88" stroke="#0f172a" stroke-width="4.5" fill="none" stroke-linecap="round"/>';
    }

    var mouth = '';
    if (mode === 'win') {
      mouth = '<path d="M108 124 Q150 172 192 124 Z" fill="#b91c1c" stroke="#7f1d1d" stroke-width="3.5"/>'
        + '<path d="M126 146 Q150 162 174 146" stroke="#fb7185" stroke-width="6" fill="none" stroke-linecap="round"/>';
    } else if (mode === 'gross') {
      mouth = '<path d="M116 142 Q132 126 150 142 Q168 126 184 142" stroke="#365314" stroke-width="5" fill="none" stroke-linecap="round"/>'
        + '<ellipse cx="150" cy="154" rx="14" ry="11" fill="#84cc16" stroke="#365314" stroke-width="2.5"/>';
    } else {
      mouth = '<g class="' + (mode === 'chew' ? 'mouth-chewing' : '') + '">'
        + '<ellipse cx="150" cy="138" rx="36" ry="24" fill="#991b1b" stroke="#fef08a" stroke-width="3.5"/>'
        + '<ellipse cx="150" cy="148" rx="20" ry="9" fill="#fb7185"/>'
        + '</g>';
    }

    return '<div id="grape-mouth-dropzone" data-mouth-drop="1" class="grape-dropzone mx-auto">'
      + '<svg viewBox="0 0 300 196" class="w-52 h-36 sm:w-60 sm:h-40 mx-auto block" xmlns="http://www.w3.org/2000/svg">'
      + '<g class="' + faceCls + '">'
      + '<circle cx="150" cy="106" r="72" fill="' + skin + '" stroke="' + skinStroke + '" stroke-width="5"/>'
      + '<ellipse cx="106" cy="114" rx="14" ry="8" fill="#fda4af" opacity="' + (mode === 'gross' ? '0.25' : '0.65') + '"/>'
      + '<ellipse cx="194" cy="114" rx="14" ry="8" fill="#fda4af" opacity="' + (mode === 'gross' ? '0.25' : '0.65') + '"/>'
      + eyes
      + mouth
      + '<path d="M98 54 L150 10 L202 54 Z" fill="#7c3aed" stroke="#f5c869" stroke-width="3"/>'
      + '<circle cx="150" cy="10" r="7" fill="#fef08a"/>'
      + '</g></svg>'
      + (done ? '' : '<div class="text-[11px] font-black uppercase tracking-wider text-amber-200/90 mt-0.5">Trascina qui nella bocca!</div>')
      + '</div>';
  }

  function isPointOverMouth(x, y) {
    var zone = document.getElementById('grape-mouth-dropzone');
    if (!zone) return false;
    var r = zone.getBoundingClientRect();
    var pad = 26;
    return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
  }

  function removeGhost() {
    if (drag && drag.ghost && drag.ghost.parentNode) {
      drag.ghost.parentNode.removeChild(drag.ghost);
    }
    var zone = document.getElementById('grape-mouth-dropzone');
    if (zone) zone.classList.remove('mouth-drop-hover');
  }

  function bindGlobalDragListeners() {
    if (boundDocEvents) return;
    boundDocEvents = true;

    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      e.preventDefault();
      if (drag.ghost) {
        drag.ghost.style.left = e.clientX + 'px';
        drag.ghost.style.top = e.clientY + 'px';
      }
      var zone = document.getElementById('grape-mouth-dropzone');
      if (zone) {
        zone.classList.toggle('mouth-drop-hover', isPointOverMouth(e.clientX, e.clientY));
      }
    }, { passive: false });

    function finish(e) {
      if (!drag || (e && e.pointerId !== drag.pointerId)) return;
      var slotIdx = drag.slotIdx;
      var over = e ? isPointOverMouth(e.clientX, e.clientY) : false;
      removeGhost();
      drag = null;
      if (over) {
        V.Games.minigame_grapes.dropIntoMouth(slotIdx);
      }
    }

    document.addEventListener('pointerup', finish);
    document.addEventListener('pointercancel', finish);
  }

  function rerender() {
    if (window.VEGLIONE_PAGE === 'mobile' && V.Mobile && V.Mobile.render) V.Mobile.render();
    else if (V.renderChallengeBody) V.renderChallengeBody();
  }

  V.Games = V.Games || {};
  V.Games.minigame_grapes = {
    init: function () {
      V.state.grapesScore = 0;
      V.state.grapesTray = V.generateGrapesTray();
      V.state.grapeFaceState = 'idle';
      V.state.grapesReplay = false;
      if (V.state.grapeFaceTimer) {
        clearTimeout(V.state.grapeFaceTimer);
        V.state.grapeFaceTimer = null;
      }
    },
    replay: function () {
      if (V.Net && V.Net.isConnected()) { V.Net.send('minigame_replay'); return; }
      this.init();
      V.state.grapesReplay = true;
      V.sfx.click();
      rerender();
    },
    triggerFaceState: function (face) {
      var s = V.state;
      s.grapeFaceState = face || 'chew';
      if (s.grapeFaceTimer) clearTimeout(s.grapeFaceTimer);
      s.grapeFaceTimer = setTimeout(function () {
        s.grapeFaceState = s.grapesScore >= (V.CONFIG.GRAPES_TARGET || 12) ? 'win' : 'idle';
        s.grapeFaceTimer = null;
        if (s.activeChallenge && s.activeChallenge.type === 'minigame_grapes') rerender();
      }, face === 'gross' ? 850 : 620);
    },
    dropIntoMouth: function (slotIdx) {
      var s = V.state;
      var ch = s.activeChallenge;
      var target = V.CONFIG.GRAPES_TARGET || 12;
      if (!ch || ch.type !== 'minigame_grapes' || s.grapesScore >= target) return;
      if (slotIdx < 0 || slotIdx >= s.grapesTray.length) return;

      if (V.Net && V.Net.isConnected()) {
        if (!V.Net.canActLocally()) { V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!'); return; }
        V.Net.send('grape_eat', { slotIdx: slotIdx });
        return;
      }

      var item = s.grapesTray[slotIdx];
      if (!item) return;

      if (item.bad) {
        s.grapesScore = Math.max(0, s.grapesScore - 1);
        s.grapesTray = V.generateGrapesTray();
        V.sfx.err();
        V.showToast('Bleah! Chicco secco/marcio! -1');
        this.triggerFaceState('gross');
      } else {
        s.grapesScore += 1;
        s.grapesTray = V.generateGrapesTray();
        V.sfx.chew();
        this.triggerFaceState('chew');
        if (s.grapesScore >= target) {
          s.grapeFaceState = 'win';
          V.completeActiveMinigame('12/12 chicchi d’uva! Buon 2027 fortunatissimo!');
        }
      }
      rerender();
    },
    afterRender: function () {
      bindGlobalDragListeners();
      var slots = document.querySelectorAll('[data-grape-slot]');
      for (var i = 0; i < slots.length; i++) {
        (function (el) {
          el.addEventListener('pointerdown', function (e) {
            if (e.button !== undefined && e.button !== 0) return;
            var s = V.state;
            if (s.grapesScore >= (V.CONFIG.GRAPES_TARGET || 12)) return;
            if (V.Net && V.Net.isConnected() && !V.Net.canActLocally()) {
              V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!');
              return;
            }
            var slotIdx = parseInt(el.getAttribute('data-grape-slot'), 10);
            var item = s.grapesTray[slotIdx];
            if (!item) return;
            e.preventDefault();

            removeGhost();
            var ghost = document.createElement('div');
            ghost.className = 'grape-drag-ghost';
            ghost.innerHTML = renderGrapeSVG(item.bad);
            ghost.style.left = e.clientX + 'px';
            ghost.style.top = e.clientY + 'px';
            document.body.appendChild(ghost);
            drag = { slotIdx: slotIdx, pointerId: e.pointerId, ghost: ghost };
          });
        })(slots[i]);
      }
    },
    render: function () {
      var s = V.state;
      var target = V.CONFIG.GRAPES_TARGET || 12;
      var done = s.grapesScore >= target;
      if (!Array.isArray(s.grapesTray) || s.grapesTray.length !== 5) {
        s.grapesTray = V.generateGrapesTray();
      }
      var canAct = !(V.Net && V.Net.isConnected() && !V.Net.canActLocally());

      var trayHtml = s.grapesTray.map(function (item, idx) {
        var cls = item.bad
          ? 'bg-stone-900 border-lime-800/80'
          : 'bg-purple-900/90 border-purple-300';
        var px = (typeof item.x === 'number') ? item.x : (16 + idx * 17);
        var py = (typeof item.y === 'number') ? item.y : (idx % 2 === 0 ? 30 : 70);
        var rot = (typeof item.rot === 'number') ? item.rot : 0;
        return '<div class="grape-scatter-item grape-pop-in" style="left:' + px + '%;top:' + py + '%;transform:translate(-50%,-50%) rotate(' + rot + 'deg);">'
          + '<button type="button" data-grape-slot="' + idx + '" ' + (done || !canAct ? 'disabled' : '')
          + ' aria-label="Chicco ' + (idx + 1) + (item.bad ? ' secco o marcio' : ' buono') + '"'
          + ' class="grape-item relative btn-tv w-16 h-16 sm:w-[70px] sm:h-[70px] rounded-2xl border-2 shadow-xl flex items-center justify-center touch-none select-none cursor-grab active:cursor-grabbing ' + cls + '">'
          + renderGrapeSVG(item.bad)
          + '<span class="absolute -bottom-2 -right-2 w-5 h-5 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] text-[10px] font-black flex items-center justify-center pointer-events-none">' + (idx + 1) + '</span>'
          + '</button>'
          + '</div>';
      }).join('');

      return '<div class="text-center space-y-2.5">'
        + '<div class="flex flex-wrap items-center justify-between gap-2">'
        + '<p class="text-sm sm:text-base font-bold text-amber-100 text-left">Trascina i <strong>chicchi buoni</strong> in bocca! Attento ai <strong>secchi/marci (-1)</strong></p>'
        + '<span class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#070b1a] border border-[#f5c869] text-[#fef08a] text-lg font-black shrink-0">'
        + s.grapesScore + ' / ' + target + '</span></div>'
        + renderFaceSVG(s.grapeFaceState, done)
        + '<div class="bg-[#070b1a]/65 border border-[#d4a63f]/40 rounded-2xl p-2.5 max-w-2xl mx-auto">'
        + '<div class="text-[11px] uppercase tracking-wider font-black text-amber-300/90 mb-1.5">Vassoio (5 chicchi sparsi • almeno 2 buoni • tasti 1–5)</div>'
        + '<div class="grapes-scatter-board">' + trayHtml + '</div>'
        + '</div>'
        + '<div class="flex items-center justify-center gap-4 text-xs font-bold">'
        + '<span class="inline-flex items-center gap-1.5 text-purple-200"><span class="w-3 h-3 rounded-full bg-purple-400"></span>Buono (+1)</span>'
        + '<span class="inline-flex items-center gap-1.5 text-lime-300/90"><span class="w-3 h-3 rounded-full bg-amber-900 border border-lime-700"></span>Secco/Marcio (-1)</span>'
        + '</div></div>';
    },
    onClick: function () { return false; },
    onKey: function (e) {
      if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        this.dropIntoMouth(parseInt(e.key, 10) - 1);
        return true;
      }
      return false;
    }
  };
})(window.Veglione = window.Veglione || {});

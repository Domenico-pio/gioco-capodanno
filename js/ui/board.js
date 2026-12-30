/* Tabellone serpentino 4x7 + frecce direzionali + Drag & Drop Pointer Events (mouse + touch) */
(function (V) {
  'use strict';

  function getTileDecoSVG(idx) {
    var icons = [
      '<path d="M126 18 L158 18 L148 56 L136 56 Z" fill="none" stroke="#f5c869" stroke-width="2.5"/><line x1="142" y1="56" x2="142" y2="92" stroke="#f5c869" stroke-width="2.5"/><line x1="128" y1="92" x2="156" y2="92" stroke="#f5c869" stroke-width="2.5"/>',
      '<path d="M140 12 L148 34 L172 34 L152 48 L160 70 L140 56 L120 70 L128 48 L108 34 L132 34 Z" fill="none" stroke="#fef08a" stroke-width="2.5"/>',
      '<circle cx="140" cy="48" r="10" fill="none" stroke="#f5c869" stroke-width="2.5"/><line x1="140" y1="16" x2="140" y2="80" stroke="#fef08a" stroke-width="2"/><line x1="108" y1="48" x2="172" y2="48" stroke="#fef08a" stroke-width="2"/>',
      '<path d="M140 18 C122 18 114 34 114 60 L166 60 C166 34 158 18 140 18 Z" fill="none" stroke="#f5c869" stroke-width="2.5"/><circle cx="140" cy="68" r="6" fill="#fef08a"/>',
      '<line x1="140" y1="48" x2="140" y2="12" stroke="#f5c869" stroke-width="2.2"/><line x1="140" y1="48" x2="168" y2="24" stroke="#fef08a" stroke-width="2.2"/><line x1="140" y1="48" x2="172" y2="54" stroke="#f5c869" stroke-width="2.2"/><line x1="140" y1="48" x2="112" y2="24" stroke="#fef08a" stroke-width="2.2"/><circle cx="140" cy="48" r="5" fill="#fef08a"/>',
      '<circle cx="132" cy="36" r="8" fill="none" stroke="#c4b5fd" stroke-width="2.2"/><circle cx="148" cy="36" r="8" fill="none" stroke="#c4b5fd" stroke-width="2.2"/><circle cx="140" cy="52" r="8" fill="none" stroke="#c4b5fd" stroke-width="2.2"/><circle cx="140" cy="68" r="8" fill="none" stroke="#c4b5fd" stroke-width="2.2"/>',
      '<circle cx="140" cy="48" r="28" fill="none" stroke="#f5c869" stroke-width="2.5"/><line x1="140" y1="48" x2="140" y2="28" stroke="#fef08a" stroke-width="2.5"/><line x1="140" y1="48" x2="156" y2="48" stroke="#fef08a" stroke-width="2.5"/>',
      '<rect x="122" y="24" width="36" height="32" rx="4" fill="none" stroke="#f5c869" stroke-width="2.5"/><line x1="110" y1="56" x2="170" y2="56" stroke="#fef08a" stroke-width="3"/>'
    ];
    return '<svg class="tile-deco-full" viewBox="0 0 180 120" xmlns="http://www.w3.org/2000/svg">'
      + icons[idx % icons.length]
      + '<circle cx="28" cy="96" r="3" fill="#fef08a"/>'
      + '<circle cx="48" cy="108" r="2.5" fill="#f5c869"/>'
      + '</svg>';
  }

  function dirArrowHTML(dir) {
    if (dir === 'right') return '<span class="tile-dir-arrow tile-dir-right">' + V.icon('chevron-right', 'w-4 h-4') + '</span>';
    if (dir === 'left') return '<span class="tile-dir-arrow tile-dir-left">' + V.icon('chevron-left', 'w-4 h-4') + '</span>';
    if (dir === 'down') return '<span class="tile-dir-arrow tile-dir-down">' + V.icon('chevron-down', 'w-4 h-4') + '</span>';
    return '';
  }

  V.renderBoard = function () {
    var board = document.getElementById('oca-board');
    if (!board) return;
    var s = V.state;
    var html = '';

    for (var i = 0; i < V.TILES.length; i++) {
      var tile = V.TILES[i];
      var status = s.tileStatus[tile.id];
      var isTarget = s.pendingTileId === tile.id;
      var cls = 'oca-tile';
      if (tile.type === 'start') cls += ' tile-start';
      else if (tile.type === 'finish') cls += ' tile-finish';
      if (status === 'ok') cls += ' tile-done';
      else if (status === 'wrong') cls += ' tile-wrong';
      if (isTarget) cls += ' tile-target';

      var pawnsHtml = '';
      if (s.mode === 'solo') {
        if (s.soloPos === tile.id) {
          pawnsHtml += '<span class="pawn-chip pawn-turn" data-drag-pawn="solo" title="Famiglia">'
            + V.pawnIcon(s.soloPawn, 'w-full h-full pointer-events-none') + '</span>';
        }
      } else {
        for (var p = 0; p < s.teamCount; p++) {
          var tm = s.teams[p];
          if (tm.pos === tile.id) {
            pawnsHtml += '<span class="pawn-chip' + (p === s.currentTurn ? ' pawn-turn' : '')
              + '" data-drag-pawn="' + p + '" title="' + V.esc(V.getTeamLabel(tm, p)) + '">'
              + V.pawnIcon(tm.icon, 'w-full h-full pointer-events-none') + '</span>';
          }
        }
      }

      var clickBadge = isTarget ? '<span class="click-badge">CLICCA!</span>' : '';
      var topBadge = '';
      if (status === 'ok') {
        topBadge = '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-emerald-600/90 text-white">' + V.icon('check', 'w-4 h-4') + '</span>';
      } else if (status === 'wrong') {
        topBadge = '<span class="inline-flex items-center justify-center w-6 h-6 rounded-full bg-rose-700/90 text-white">' + V.icon('x', 'w-4 h-4') + '</span>';
      } else if (tile.type === 'start') {
        topBadge = '<span class="tile-tag bg-blue-500/40 text-blue-100 border border-blue-300/60">Via</span>';
      } else if (tile.type === 'finish') {
        topBadge = '<span class="tile-tag bg-[#fef08a] text-[#070b1a]">2027</span>';
      }

      var ariaLabel = tile.type === 'start'
        ? 'Casella 0 Partenza'
        : (tile.type === 'finish' ? 'Casella 27 Arrivo 2027' : 'Casella ' + tile.id);

      html += '<div role="button" tabindex="0" data-tile="' + tile.id + '" aria-label="' + ariaLabel + '"'
        + ' class="' + cls + '" style="grid-row:' + tile.row + ';grid-column:' + tile.col + ';">'
        + getTileDecoSVG(tile.id)
        + dirArrowHTML(tile.dir)
        + clickBadge
        + '<div class="tile-inner">'
        + '<div class="flex items-start justify-between w-full gap-1">'
        + '<span class="tile-number-big">' + tile.id + '</span>'
        + topBadge
        + '</div>'
        + '<div class="tile-pawns-row">' + pawnsHtml + '</div>'
        + '</div></div>';
    }
    board.innerHTML = html;
  };

  V.movePawnTo = function (pawnKey, targetTileId) {
    var s = V.state;
    var pos = Math.max(0, Math.min(V.CONFIG.MAX_TILE, targetTileId));
    if (pawnKey === 'solo' || s.mode === 'solo') {
      s.soloPos = pos;
      s.pendingTileId = null;
    } else {
      var ti = parseInt(pawnKey, 10);
      if (!isNaN(ti) && ti >= 0 && ti < s.teamCount) {
        s.teams[ti].pos = pos;
        if (ti === s.currentTurn) s.pendingTileId = null;
      }
    }
    V.sfx.click();
    V.setDefaultDiceMessage();
    V.saveState();
    V.renderAll();
    V.showToast('Pedina spostata sulla casella #' + pos);
    if (pos === V.CONFIG.MAX_TILE) {
      if (s.mode === 'teams' && !V.allPlayersFinished()) {
        s.currentTurn = V.findNextActiveTeam(s.currentTurn);
        V.setDefaultDiceMessage();
        V.saveState();
        V.renderAll();
      }
      V.triggerFinishCelebration();
    }
  };

  /* Pointer Events Drag & Drop universale (mouse + touch) */
  var drag = null;

  function findTileUnderPoint(x, y) {
    var els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
    for (var i = 0; i < els.length; i++) {
      if (els[i] && els[i].hasAttribute && els[i].hasAttribute('data-tile')) {
        return els[i];
      }
    }
    return null;
  }

  function clearHover() {
    var hovered = document.querySelectorAll('.oca-tile.drop-hover');
    for (var i = 0; i < hovered.length; i++) hovered[i].classList.remove('drop-hover');
  }

  function removeGhost() {
    if (drag && drag.ghost && drag.ghost.parentNode) {
      drag.ghost.parentNode.removeChild(drag.ghost);
    }
  }

  V.initBoardDragAndDrop = function () {
    document.addEventListener('pointerdown', function (e) {
      if (e.button !== undefined && e.button !== 0) return;
      var chip = e.target && e.target.closest ? e.target.closest('[data-drag-pawn]') : null;
      if (!chip) return;
      drag = {
        pawnKey: chip.getAttribute('data-drag-pawn'),
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        ghost: null,
        hoverTile: null
      };
    });

    document.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.pointerId) return;
      var dx = e.clientX - drag.startX;
      var dy = e.clientY - drag.startY;
      if (!drag.active) {
        if (Math.hypot(dx, dy) < 6) return;
        drag.active = true;
        var s = V.state;
        var iconId = drag.pawnKey === 'solo'
          ? s.soloPawn
          : (s.teams[parseInt(drag.pawnKey, 10)] || {}).icon || 'calice';
        var ghost = document.createElement('div');
        ghost.className = 'pawn-drag-ghost';
        ghost.innerHTML = V.pawnIcon(iconId, 'w-full h-full');
        document.body.appendChild(ghost);
        drag.ghost = ghost;
      }
      e.preventDefault();
      drag.ghost.style.left = e.clientX + 'px';
      drag.ghost.style.top = e.clientY + 'px';
      var tile = findTileUnderPoint(e.clientX, e.clientY);
      if (tile !== drag.hoverTile) {
        clearHover();
        drag.hoverTile = tile;
        if (tile) tile.classList.add('drop-hover');
      }
    });

    function finishDrag(e) {
      if (!drag || (e && e.pointerId !== drag.pointerId)) return;
      var wasActive = drag.active;
      var target = drag.hoverTile;
      var pawnKey = drag.pawnKey;
      clearHover();
      removeGhost();
      drag = null;
      if (wasActive && target) {
        V.suppressNextTileClick = true;
        setTimeout(function () { V.suppressNextTileClick = false; }, 120);
        V.movePawnTo(pawnKey, parseInt(target.getAttribute('data-tile'), 10));
      }
    }

    document.addEventListener('pointerup', finishDrag);
    document.addEventListener('pointercancel', finishDrag);
  };
})(window.Veglione = window.Veglione || {});

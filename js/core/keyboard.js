/* Router tastiera gerarchico per il controllo dal divano (senza conflitti) */
(function (V) {
  'use strict';

  function isVisible(id) {
    var el = document.getElementById(id);
    return !!(el && !el.classList.contains('hidden'));
  }

  V.initKeyboard = function () {
    document.addEventListener('keydown', function (e) {
      /* 1. ESC gerarchico a livelli */
      if (e.key === 'Escape') {
        if (isVisible('lightbox')) { V.closeLightbox(); return; }
        if (isVisible('challenge-modal')) { V.closeChallenge(); return; }
        if (isVisible('teams-modal')) { V.closeTeamsModal(); return; }
        if (isVisible('confirm-modal')) {
          var cf = document.getElementById('confirm-modal');
          if (cf) { cf.classList.add('hidden'); cf.classList.remove('flex'); }
          return;
        }
        if (isVisible('finish-overlay')) { V.closeFinishCelebration(); return; }
        return;
      }

      /* 2. Ignora se l'utente sta scrivendo in un campo */
      var active = document.activeElement;
      var tag = active && active.tagName ? active.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea') return;

      /* 3. Blocca comandi di gioco quando un overlay modale superiore è aperto */
      if (isVisible('lightbox')) return;
      if (isVisible('confirm-modal')) return;
      if (isVisible('finish-overlay')) return;
      if (isVisible('teams-modal')) return;

      var s = V.state;
      var chOpen = isVisible('challenge-modal');

      /* 4. Tabellone attivo (nessun modale aperto) */
      if (!chOpen) {
        if (e.key === ' ' || e.key === 'Enter') {
          /* Anti-doppio-trigger: se un altro bottone o casella ha il focus, lascia agire lui */
          if (active && active.id !== 'btn-roll' && (tag === 'button' || active.hasAttribute('data-tile'))) {
            return;
          }
          e.preventDefault();
          V.rollDice();
        }
        return;
      }

      /* 5. Modale sfida aperto */
      var tile = V.TILES[s.activeTileId];
      if (!tile || tile.type === 'start') return;

      var game = V.getGameHandler(tile.type);
      if (game && game.onKey && game.onKey(e)) return;

      if (tile.type !== 'quiz' && tile.type !== 'foto_storica' && tile.type !== 'intruder') {
        return;
      }

      var locked = !!s.tileStatus[tile.id] || s.modalRevealed;

      if (e.key === 'r' || e.key === 'R') {
        V.revealChallengeSolution();
        return;
      }
      if (e.key === 'e' || e.key === 'E') {
        V.markChallengeResult(true);
        return;
      }
      if (e.key === 'x' || e.key === 'X') {
        V.markChallengeResult(false);
        return;
      }
      if (locked) return;

      if (e.key >= '1' && e.key <= '4') {
        V.selectChoiceOption(parseInt(e.key, 10) - 1);
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        s.focusedOptionIdx = (s.focusedOptionIdx + 1) % 4;
        V.sfx.click();
        V.renderChallengeBody();
        return;
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        s.focusedOptionIdx = (s.focusedOptionIdx + 3) % 4;
        V.sfx.click();
        V.renderChallengeBody();
        return;
      }
      if (e.key === 'Enter' && tag !== 'button') {
        e.preventDefault();
        V.selectChoiceOption(s.focusedOptionIdx);
      }
    });
  };
})(window.Veglione = window.Veglione || {});

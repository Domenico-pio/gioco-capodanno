/* Mini-Gioco: Impiccato (tastiera 2x13, gestione sconfitta 6/6, effetto cartolina finale) */
(function (V) {
  'use strict';

  function isWon(word, guessed) {
    return word.split('').every(function (ch) {
      return ch === ' ' || guessed.indexOf(ch) !== -1;
    });
  }

  V.Games = V.Games || {};
  V.Games.hangman = {
    isWon: isWon,
    init: function () {
      V.state.hmGuessed = [];
      V.state.hmWrong = 0;
    },
    guess: function (ch) {
      var s = V.state;
      var chObj = s.activeChallenge;
      if (!chObj || chObj.type !== 'hangman' || !chObj.word) return;
      if (s.activeChallengeResolved || s.modalRevealed) return;

      var word = chObj.word.toUpperCase();
      if (isWon(word, s.hmGuessed) || s.hmWrong >= V.CONFIG.MAX_HANGMAN_WRONG) return;
      if (s.hmGuessed.indexOf(ch) !== -1) return;

      if (V.Net && V.Net.isConnected()) {
        if (!V.Net.canActLocally()) { V.showToast('È il turno di ' + V.getCurrentActorLabel() + '!'); return; }
        V.Net.send('hangman_letter', { letter: ch });
        return;
      }

      s.hmGuessed.push(ch);
      if (word.indexOf(ch) !== -1) {
        V.sfx.ok();
        if (isWon(word, s.hmGuessed)) {
          s.activeChallengeResolved = 'ok';
          s.modalRevealed = true;
          var pts = V.awardPoints(1);
          V.launchFireworks(3);
          var winMsg = s.mode === 'teams'
            ? (pts > 1 ? 'Parola indovinata! +' + pts + ' punti BONUS ×2!' : 'Parola indovinata! +1 punto')
            : 'Parola indovinata!';
          V.showToast(winMsg);
          V.advanceTurn(false);
        }
      } else {
        s.hmWrong += 1;
        V.sfx.err();
        if (s.hmWrong >= V.CONFIG.MAX_HANGMAN_WRONG) {
          s.activeChallengeResolved = 'wrong';
          s.modalRevealed = true;
          s.bonusMultiplier = 1;
          var loseMsg = s.mode === 'teams'
            ? 'Tentativi esauriti (6/6)! Era "' + word + '" — passa il turno'
            : 'Tentativi esauriti (6/6)! Era "' + word + '"';
          V.showToast(loseMsg);
          V.advanceTurn(false);
        }
      }
      V.renderChallengeBody();
    },
    render: function (chObj) {
      var s = V.state;
      var word = chObj.word.toUpperCase();
      var won = s.activeChallengeResolved === 'ok' || isWon(word, s.hmGuessed);
      var lost = s.activeChallengeResolved === 'wrong' || (s.hmWrong >= V.CONFIG.MAX_HANGMAN_WRONG && !won);
      var finished = won || lost || s.modalRevealed;

      var boxes = word.split('').map(function (ch) {
        if (ch === ' ') return '<div class="w-4"></div>';
        var show = finished || s.hmGuessed.indexOf(ch) !== -1;
        var boxCls = 'bg-[#070b1a] border-[#d4a63f]/50';
        if (show) boxCls = lost ? 'bg-rose-800 border-rose-300' : 'bg-emerald-700 border-[#f5c869]';
        return '<div class="w-9 h-12 sm:w-10 sm:h-13 rounded-xl border-b-4 ' + boxCls
          + ' flex items-center justify-center text-xl sm:text-2xl font-black text-white">'
          + (show ? ch : '') + '</div>';
      }).join('');

      var kb = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(function (ch) {
        var used = s.hmGuessed.indexOf(ch) !== -1;
        var hit = word.indexOf(ch) !== -1;
        var cls = 'bg-[#070b1a] border-[#d4a63f]/35 text-white hover:border-[#fef08a]';
        if (used) {
          cls = hit
            ? 'bg-emerald-700 border-emerald-400 text-white'
            : 'bg-rose-950 border-rose-800 text-rose-200 opacity-40';
        }
        return '<button type="button" data-hm-key="' + ch + '" ' + (used || finished ? 'disabled' : '')
          + ' class="btn-tv border rounded-lg py-2 text-sm sm:text-base font-black ' + cls + '">' + ch + '</button>';
      }).join('');

      var statusBanner = '';
      if (lost) {
        statusBanner = '<div class="bg-rose-950/80 border border-rose-400 rounded-xl p-2 text-center text-rose-200 font-black text-sm">Tentativi esauriti (6/6) — La parola era: ' + V.esc(word) + '</div>';
      } else if (won) {
        statusBanner = '<div class="bg-emerald-950/80 border border-emerald-400 rounded-xl p-2 text-center text-emerald-200 font-black text-sm">Parola completata!</div>';
      }

      var mainArea = '<div class="space-y-3">'
        + '<div class="bg-[#070b1a]/80 border border-[#d4a63f]/35 rounded-xl p-3 text-center text-base sm:text-lg">'
        + '<span class="text-[#f5c869] font-black uppercase text-xs mr-2">Indizio:</span>' + V.esc(chObj.hint) + '</div>'
        + '<div class="text-center text-sm font-bold">Errori: <span class="text-rose-400 font-black">' + s.hmWrong + ' / ' + V.CONFIG.MAX_HANGMAN_WRONG + '</span></div>'
        + '<div class="flex flex-wrap justify-center gap-1.5 my-2">' + boxes + '</div>'
        + statusBanner
        + '<div class="grid grid-cols-7 sm:grid-cols-9 lg:grid-cols-13 gap-1.5">' + kb + '</div></div>';

      if (finished && chObj.key) {
        return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">'
          + '<div class="lg:col-span-5">' + V.renderPostcardThumb(chObj.key, { revealEffect: true }) + '</div>'
          + '<div class="lg:col-span-7">' + mainArea + '</div></div>';
      }
      return mainArea;
    },
    onClick: function (el) {
      if (el.hasAttribute('data-hm-key')) {
        this.guess(el.getAttribute('data-hm-key'));
        return true;
      }
      return false;
    },
    onKey: function (e) {
      if (/^[a-zA-Z]$/.test(e.key)) {
        this.guess(e.key.toUpperCase());
        return true;
      }
      return false;
    }
  };
})(window.Veglione = window.Veglione || {});

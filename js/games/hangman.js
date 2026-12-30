/* Mini-Gioco: Impiccato (tastiera reale 13 colonne, gestione sconfitta 6/6) */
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
    init: function (tile) {
      var st = V.state.tileStatus[tile.id];
      V.state.hmGuessed = [];
      V.state.hmWrong = st === 'wrong' ? V.CONFIG.MAX_HANGMAN_WRONG : 0;
    },
    guess: function (ch) {
      var s = V.state;
      var tile = V.TILES[s.activeTileId];
      if (!tile || tile.type !== 'hangman' || !tile.word) return;
      if (s.tileStatus[tile.id]) return;

      var word = tile.word.toUpperCase();
      if (s.modalRevealed || isWon(word, s.hmGuessed) || s.hmWrong >= V.CONFIG.MAX_HANGMAN_WRONG) return;
      if (s.hmGuessed.indexOf(ch) !== -1) return;

      s.hmGuessed.push(ch);
      if (word.indexOf(ch) !== -1) {
        V.sfx.ok();
        if (isWon(word, s.hmGuessed)) {
          s.tileStatus[tile.id] = 'ok';
          s.modalRevealed = true;
          if (s.mode === 'teams') s.teams[s.currentTurn].score += 1;
          V.launchFireworks(3);
          var winMsg = s.mode === 'teams'
            ? 'Parola indovinata! +1 punto'
            : 'Parola indovinata!';
          V.showToast(winMsg);
          V.advanceTurnAfterAnswer();
        }
      } else {
        s.hmWrong += 1;
        V.sfx.err();
        if (s.hmWrong >= V.CONFIG.MAX_HANGMAN_WRONG) {
          s.tileStatus[tile.id] = 'wrong';
          s.modalRevealed = true;
          var loseMsg = s.mode === 'teams'
            ? 'Tentativi esauriti (6/6)! Era "' + word + '" — passa il turno'
            : 'Tentativi esauriti (6/6)! Era "' + word + '"';
          V.showToast(loseMsg);
          V.advanceTurnAfterAnswer();
        }
      }
      V.renderChallengeBody();
    },
    render: function (tile) {
      var s = V.state;
      var word = tile.word.toUpperCase();
      var st = s.tileStatus[tile.id];
      var won = st === 'ok' || isWon(word, s.hmGuessed);
      var lost = st === 'wrong' || (s.hmWrong >= V.CONFIG.MAX_HANGMAN_WRONG && !won);
      var finished = won || lost || s.modalRevealed;

      var boxes = word.split('').map(function (ch) {
        if (ch === ' ') return '<div class="w-5"></div>';
        var show = finished || s.hmGuessed.indexOf(ch) !== -1;
        var boxCls = 'bg-[#070b1a] border-[#d4a63f]/50';
        if (show) {
          boxCls = lost
            ? 'bg-rose-800 border-rose-300'
            : 'bg-emerald-700 border-[#f5c869]';
        }
        return '<div class="w-10 h-12 sm:w-11 sm:h-14 rounded-xl border-b-4 ' + boxCls
          + ' flex items-center justify-center text-2xl sm:text-3xl font-black text-white">'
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
          + ' class="btn-tv border rounded-lg py-2 text-base font-black ' + cls + '">' + ch + '</button>';
      }).join('');

      var statusBanner = '';
      if (lost) {
        statusBanner = '<div class="bg-rose-950/80 border border-rose-400 rounded-xl p-2.5 text-center text-rose-200 font-black text-sm">Tentativi esauriti (6/6) — La soluzione era: ' + V.esc(word) + '</div>';
      } else if (won) {
        statusBanner = '<div class="bg-emerald-950/80 border border-emerald-400 rounded-xl p-2.5 text-center text-emerald-200 font-black text-sm">Parola completata!</div>';
      }

      var mainArea = '<div class="space-y-3">'
        + '<div class="bg-[#070b1a]/80 border border-[#d4a63f]/35 rounded-xl p-3 text-center text-base sm:text-lg">'
        + '<span class="text-[#f5c869] font-black uppercase text-xs mr-2">Indizio:</span>' + V.esc(tile.hint) + '</div>'
        + '<div class="text-center text-sm font-bold">Errori: <span class="text-rose-400 font-black">' + s.hmWrong + ' / ' + V.CONFIG.MAX_HANGMAN_WRONG + '</span></div>'
        + '<div class="flex flex-wrap justify-center gap-2 my-2">' + boxes + '</div>'
        + statusBanner
        + '<div class="grid grid-cols-7 sm:grid-cols-9 lg:grid-cols-13 gap-1.5">' + kb + '</div></div>';

      if (finished && tile.key) {
        return '<div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">'
          + '<div class="lg:col-span-5">' + V.renderPostcardThumb(tile.key, '') + '</div>'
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

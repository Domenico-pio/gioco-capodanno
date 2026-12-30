/* Configurazione centrale del gioco */
(function (V) {
  'use strict';

  V.CONFIG = {
    STORAGE_KEY: 'veglione_capodanno_2027_v2',
    LEGACY_STORAGE_KEY: 'veglione_capodanno_2027_28',
    MAX_TILE: 27,
    MAX_TEAMS: 6,
    MIN_TEAMS: 2,
    MAX_TEAM_NAME_LEN: 24,
    MAX_QUIZ_ATTEMPTS: 2,
    MAX_HANGMAN_WRONG: 6,
    MIDNIGHT_TARGET: '2027-01-01T00:00:00',
    DEFAULT_PAWNS: ['calice', 'fuochi', 'stella', 'campana', 'cilindro', 'orologio'],
    IMG_EXT_FALLBACKS: ['jpeg', 'png', 'webp'],
    PAWN_LEGACY_MAP: {
      '🥂': 'calice',
      '🎆': 'fuochi',
      '⭐': 'stella',
      '🔔': 'campana',
      '🎩': 'cilindro',
      '🕰️': 'orologio',
      '🍇': 'uva',
      '🎉': 'festa'
    }
  };

  V.esc = function (str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  };

  V.shuffleArray = function (arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  };
})(window.Veglione = window.Veglione || {});

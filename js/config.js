/* Configurazione centrale — Veglione in Famiglia: Ruota Trivial Capodanno 2027 */
(function (V) {
  'use strict';

  V.CONFIG = {
    STORAGE_KEY: 'veglione_trivial_2027_v3',
    LEGACY_STORAGE_KEYS: ['veglione_capodanno_2027_v2', 'veglione_capodanno_2027_28'],
    MAX_TEAMS: 6,
    MIN_TEAMS: 2,
    MAX_TEAM_NAME_LEN: 24,
    TARGET_SCORE_OPTIONS: [8, 10, 15, 0], /* 0 = Partita Libera */
    DEFAULT_TARGET_SCORE: 10,
    MAX_QUIZ_ATTEMPTS: 2,
    MAX_HANGMAN_WRONG: 6,
    LENTILS_TARGET: 10,
    GRAPES_TARGET: 12,
    GRAPES_TRAY_SIZE: 5,
    GRAPES_MIN_GOOD: 2,
    RACE_TOTAL_DIST: 1000,
    MIDNIGHT_TARGET: '2027-01-01T00:00:00',
    DEFAULT_PAWNS: ['calice', 'fuochi', 'stella', 'campana', 'cilindro', 'orologio'],
    IMG_EXT_FALLBACKS: ['jpeg', 'png', 'webp', 'jpg.jpeg', 'jpg.png', 'jpg.webp', 'jfif'],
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

  /* Categorie della Ruota Trivial (colori, icone ed etichette anti-spoiler) */
  V.CATEGORIES = {
    quiz_molise: {
      id: 'quiz_molise',
      label: 'Quiz Molise & Campobasso',
      shortLabel: 'Molise',
      icon: 'map-pin',
      sliceColor: '#15803d',
      sliceAlt: '#166534',
      accentHex: '#34d399',
      borderCls: 'border-emerald-400',
      badgeBgCls: 'bg-emerald-950/60',
      textCls: 'text-emerald-300'
    },
    quiz_porto: {
      id: 'quiz_porto',
      label: 'Quiz Porto & Portogallo',
      shortLabel: 'Porto',
      icon: 'compass',
      sliceColor: '#1d4ed8',
      sliceAlt: '#1e40af',
      accentHex: '#60a5fa',
      borderCls: 'border-blue-400',
      badgeBgCls: 'bg-blue-950/60',
      textCls: 'text-blue-300'
    },
    foto_storica: {
      id: 'foto_storica',
      label: 'Foto Storica d’Epoca',
      shortLabel: 'Foto Storica',
      icon: 'camera',
      sliceColor: '#b45309',
      sliceAlt: '#92400e',
      accentHex: '#fbbf24',
      borderCls: 'border-amber-400',
      badgeBgCls: 'bg-amber-950/60',
      textCls: 'text-amber-300'
    },
    intruder: {
      id: 'intruder',
      label: 'Cerca l’Intruso',
      shortLabel: 'Intruso',
      icon: 'search',
      sliceColor: '#0f766e',
      sliceAlt: '#115e59',
      accentHex: '#2dd4bf',
      borderCls: 'border-teal-400',
      badgeBgCls: 'bg-teal-950/60',
      textCls: 'text-teal-300'
    },
    hangman: {
      id: 'hangman',
      label: 'Impiccato',
      shortLabel: 'Impiccato',
      icon: 'type',
      sliceColor: '#9f1239',
      sliceAlt: '#881337',
      accentHex: '#fb7185',
      borderCls: 'border-rose-400',
      badgeBgCls: 'bg-rose-950/60',
      textCls: 'text-rose-300'
    },
    minigame: {
      id: 'minigame',
      label: 'Mini-Gioco Capodanno',
      shortLabel: 'Mini-Gioco',
      icon: 'gamepad-2',
      sliceColor: '#6d28d9',
      sliceAlt: '#5b21b6',
      accentHex: '#c084fc',
      borderCls: 'border-violet-400',
      badgeBgCls: 'bg-violet-950/60',
      textCls: 'text-violet-300'
    },
    surprise: {
      id: 'surprise',
      label: 'Sorpresa Capodanno',
      shortLabel: 'Sorpresa',
      icon: 'gift',
      sliceColor: '#be185d',
      sliceAlt: '#9d174d',
      accentHex: '#f472b6',
      borderCls: 'border-pink-400',
      badgeBgCls: 'bg-pink-950/60',
      textCls: 'text-pink-300'
    }
  };

  V.CATEGORY_ORDER = ['quiz_molise', 'quiz_porto', 'foto_storica', 'intruder', 'hangman', 'minigame', 'surprise'];
  V.JOLLY_CATEGORIES = ['quiz_molise', 'quiz_porto', 'foto_storica', 'intruder', 'hangman', 'minigame'];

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

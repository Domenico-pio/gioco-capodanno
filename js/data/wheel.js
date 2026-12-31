/* Ruota Trivial a 18 spicchi (20° ciascuno) — zero categorie identiche adiacenti */
(function (V) {
  'use strict';

  var PATTERN = [
    'quiz_molise',
    'foto_storica',
    'quiz_porto',
    'minigame',
    'quiz_molise',
    'intruder',
    'quiz_porto',
    'surprise',
    'hangman',
    'quiz_molise',
    'foto_storica',
    'quiz_porto',
    'minigame',
    'quiz_molise',
    'intruder',
    'quiz_porto',
    'surprise',
    'hangman'
  ];

  V.WHEEL_SLICES = PATTERN.map(function (catId, idx) {
    return {
      id: idx + 1,
      category: catId
    };
  });

  V.SLICE_ANGLE = 360 / V.WHEEL_SLICES.length; /* 20° */
})(window.Veglione = window.Veglione || {});

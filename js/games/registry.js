/* Registry unico per i mini-giochi (estendibile aggiungendo nuovi moduli in js/games/) */
(function (V) {
  'use strict';

  V.getGameHandler = function (tileType) {
    return V.Games && V.Games[tileType] ? V.Games[tileType] : null;
  };

  V.isInteractiveMinigame = function (tileType) {
    return tileType === 'larino_game'
      || tileType === 'minigame_grapes'
      || tileType === 'minigame_lentils'
      || tileType === 'minigame_race';
  };
})(window.Veglione = window.Veglione || {});

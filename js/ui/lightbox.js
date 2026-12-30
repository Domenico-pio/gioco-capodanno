/* Lightbox foto/cartoline a schermo intero */
(function (V) {
  'use strict';

  V.openLightbox = function (key, labelOverride) {
    var meta = V.POSTCARDS[key];
    if (!meta) return;
    V.sfx.click();
    var lbMedia = document.getElementById('lightbox-media');
    var lbTitle = document.getElementById('lightbox-title');
    var lbCap = document.getElementById('lightbox-caption');
    var lb = document.getElementById('lightbox');
    if (lbMedia) lbMedia.innerHTML = V.renderPostcardMediaHTML(key, 'lb', labelOverride);
    if (lbTitle) lbTitle.textContent = labelOverride || meta.title;
    if (lbCap) lbCap.textContent = labelOverride ? 'Risolvi la sfida per scoprire il nome!' : meta.caption;
    if (lb) {
      lb.classList.remove('hidden');
      lb.classList.add('flex');
    }
  };

  V.closeLightbox = function () {
    var lb = document.getElementById('lightbox');
    if (lb) {
      lb.classList.add('hidden');
      lb.classList.remove('flex');
    }
  };
})(window.Veglione = window.Veglione || {});

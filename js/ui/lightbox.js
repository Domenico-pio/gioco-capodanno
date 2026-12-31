/* Lightbox foto/cartoline a schermo intero — rispetta anti-spoiler se hideIdentity */
(function (V) {
  'use strict';

  V.openLightbox = function (key, opts) {
    opts = opts || {};
    var meta = V.POSTCARDS[key];
    if (!meta) return;
    var hideIdentity = !!opts.hideIdentity;
    V.sfx.click();
    var lbMedia = document.getElementById('lightbox-media');
    var lbTitle = document.getElementById('lightbox-title');
    var lbCap = document.getElementById('lightbox-caption');
    var lb = document.getElementById('lightbox');
    if (lbMedia) lbMedia.innerHTML = V.renderPostcardMediaHTML(key, 'lb', { hideIdentity: hideIdentity, label: opts.label });
    if (lbTitle) lbTitle.textContent = hideIdentity ? 'Fotografia Storica d’Archivio' : (opts.label || meta.title);
    if (lbCap) lbCap.textContent = hideIdentity ? 'Osserva bene i dettagli e scopri di quale luogo si tratta!' : meta.caption;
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

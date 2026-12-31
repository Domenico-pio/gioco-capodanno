/* Modale Connetti Telefoni (QR Code SVG offline + IP LAN) & Bolle Reazioni Live sulla TV */
(function (V) {
  'use strict';

  var cachedInfo = null;

  V.updateConnectBadge = function () {
    var btn = document.getElementById('btn-connect');
    if (!btn) return;
    if (!V.Net || !V.Net.isServerMode() || V.Net.isFullFromMobile()) {
      btn.classList.add('hidden');
      return;
    }
    btn.classList.remove('hidden');
    var meta = V.Net.getMeta();
    var count = meta ? (meta.totalPhones || 0) : 0;
    var online = V.Net.isConnected();
    btn.innerHTML = V.icon(online ? 'qr-code' : 'wifi-off', 'w-4 h-4 shrink-0')
      + '<span>Telefoni (' + count + ')</span>';
  };

  V.renderConnectModalTeams = function () {
    var box = document.getElementById('connect-teams-status');
    if (!box) return;
    var s = V.state;
    var meta = V.Net ? V.Net.getMeta() : { teamCounts: {} };
    var counts = meta.teamCounts || {};

    if (s.mode === 'solo') {
      box.innerHTML = '<div class="text-sm text-amber-100 font-bold text-center py-2">Modalità Senza Squadre — Telefoni collegati: ' + (meta.totalPhones || 0) + '</div>';
      return;
    }

    var html = '';
    for (var i = 0; i < s.teamCount; i++) {
      var t = s.teams[i];
      var n = counts[i] || 0;
      html += '<div class="flex items-center justify-between gap-2 bg-[#070b1a] border '
        + (n > 0 ? 'border-emerald-400/70' : 'border-[#d4a63f]/30') + ' rounded-xl px-3 py-2">'
        + '<div class="flex items-center gap-2 min-w-0">'
        + '<span class="w-7 h-7 rounded-full bg-[#111834] border border-[#f5c869]/60 p-1 flex items-center justify-center shrink-0">'
        + V.pawnIcon(t.icon, 'w-full h-full') + '</span>'
        + '<span class="text-sm font-bold text-white ellipsis-text">' + V.esc(V.getTeamLabel(t, i)) + '</span>'
        + '</div>'
        + '<span class="inline-flex items-center gap-1 text-xs font-black px-2 py-0.5 rounded-full '
        + (n > 0 ? 'bg-emerald-600/30 text-emerald-200 border border-emerald-400/50' : 'bg-white/5 text-slate-400') + '">'
        + V.icon('smartphone', 'w-3.5 h-3.5') + n + '</span></div>';
    }
    box.innerHTML = html;
  };

  V.openConnectModal = function () {
    var m = document.getElementById('connect-modal');
    if (!m) return;
    m.classList.remove('hidden');
    m.classList.add('flex');
    V.renderConnectModalTeams();

    var qrBox = document.getElementById('connect-qr-box');
    var urlEl = document.getElementById('connect-url-text');

    if (cachedInfo) {
      if (qrBox) qrBox.innerHTML = cachedInfo.qrSvg;
      if (urlEl) urlEl.textContent = cachedInfo.playUrl;
      return;
    }

    if (urlEl) urlEl.textContent = 'Caricamento indirizzo LAN...';
    fetch('/api/server-info')
      .then(function (r) { return r.json(); })
      .then(function (info) {
        cachedInfo = info;
        if (qrBox) qrBox.innerHTML = info.qrSvg;
        if (urlEl) urlEl.textContent = info.playUrl;
      })
      .catch(function () {
        if (urlEl) urlEl.textContent = 'Server locale non raggiungibile';
      });
  };

  V.closeConnectModal = function () {
    var m = document.getElementById('connect-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('flex');
    }
  };

  var CHEER_LABEL = {
    applause: { text: 'Applauso!', color: '#f5c869', icon: 'thumbs-up' },
    toast: { text: 'Cin cin!', color: '#fef08a', icon: 'sparkles' },
    fire: { text: 'Fuochi!', color: '#fb7185', icon: 'flame' },
    heart: { text: 'Tifo!', color: '#f472b6', icon: 'heart' }
  };

  V.spawnCheerBubble = function (payload) {
    var stage = document.getElementById('cheer-stage');
    if (!stage) return;
    var cfg = CHEER_LABEL[payload.kind] || CHEER_LABEL.applause;
    var el = document.createElement('div');
    el.className = 'cheer-bubble';
    el.style.left = (14 + Math.random() * 72).toFixed(1) + '%';
    el.style.borderColor = cfg.color;
    el.innerHTML = '<span class="w-6 h-6 rounded-full bg-[#070b1a] p-1 flex items-center justify-center shrink-0">'
      + V.pawnIcon(payload.icon || 'calice', 'w-full h-full') + '</span>'
      + '<span style="color:' + cfg.color + ';" class="flex items-center gap-1 font-black text-sm">'
      + V.icon(cfg.icon, 'w-4 h-4') + ' ' + V.esc(cfg.text) + '</span>'
      + '<span class="text-xs text-slate-200 font-bold">· ' + V.esc(payload.teamName || '') + '</span>';
    stage.appendChild(el);
    if (V.sfx && V.sfx.click) V.sfx.click();
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 2600);
  };
})(window.Veglione = window.Veglione || {});

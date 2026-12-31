/* Registro delle 23 cartoline fotografiche in img/
 * - Anti-spoiler rigoroso prima della soluzione (alt, didascalia e fallback SVG neutri)
 * - Effetto Rivelazione Cartolina (flip + Ken Burns + timbro + "Lo sapevi che...?") dopo la soluzione
 */
(function (V) {
  'use strict';

  V.POSTCARDS = {
    monforte: {
      slug: 'monforte',
      title: 'Castello Monforte · Campobasso',
      caption: 'Il castello quattrocentesco che domina la città dalla collina.',
      curiosity: 'Prende il nome da Nicola di Monforte, che lo ricostruì nel Quattrocento dopo il terremoto del 1456.',
      bg1: '#1e3a8a',
      bg2: '#0f172a'
    },
    misteri: {
      slug: 'misteri',
      title: 'I Misteri di Campobasso',
      caption: 'Gli ingegni viventi del Settecento ideati da Paolo Saverio Di Zinno.',
      curiosity: 'Ogni ingegno ha un’anima in ferro forgiato elastico che fa sembrare gli angeli sospesi a mezz’aria!',
      bg1: '#581c87',
      bg2: '#1e1b4b'
    },
    luminarie: {
      slug: 'luminarie',
      title: 'Luminarie di Larino',
      caption: 'Archi di luce scintillanti che illuminano il centro storico d’inverno.',
      curiosity: 'La rassegna natalizia di Larino accende centinaia di migliaia di luci LED lungo tutto il borgo antico.',
      bg1: '#6d28d9',
      bg2: '#1e1b4b'
    },
    foto_cb_prefettura: {
      slug: 'foto-cb-prefettura',
      title: 'Archivio Storico · Piazza Prefettura',
      caption: 'Campobasso d’epoca — veduta storica di Piazza Prefettura e Palazzo San Giorgio.',
      curiosity: 'Intorno a questa piazza si concentrano alcuni degli edifici ottocenteschi più importanti del capoluogo.',
      vintage: true,
      scene: 'cb_prefettura',
      bg1: '#6b5b47',
      bg2: '#3a3024'
    },
    francesinha: {
      slug: 'francesinha',
      title: 'Francesinha · Porto',
      caption: 'Il celebre piatto di Porto con formaggio fuso, salsa speziata e uovo.',
      curiosity: 'Nata negli anni ’50 grazie a Daniel David da Silva, è un’evoluzione ricca del croque-monsieur francese.',
      bg1: '#c2410c',
      bg2: '#431407'
    },
    trabocchi: {
      slug: 'trabocchi',
      title: 'Trabocchi di Termoli',
      caption: 'Antiche palafitte in legno sul mare Adriatico per pescare senza barca.',
      curiosity: 'I loro lunghi bracci in legno chiamati “antenne” calano una grande rete quadrata direttamente in acqua.',
      bg1: '#0369a1',
      bg2: '#082f49'
    },
    ndocciata: {
      slug: 'ndocciata',
      title: "'Ndocciata di Agnone",
      caption: 'La grande sfilata di torce infuocate di abete bianco.',
      curiosity: 'Le “ndocce” più grandi sono formate da oltre venti torce legate insieme e pesano decine di chili!',
      bg1: '#b91c1c',
      bg2: '#450a0a'
    },
    foto_po_saobento: {
      slug: 'foto-po-saobento',
      title: 'Archivio Storico · Stazione di São Bento',
      caption: 'Porto d’epoca — la celebre stazione rivestita di oltre 20.000 azulejos.',
      curiosity: 'L’artista Jorge Colaço impiegò circa undici anni per dipingere tutti i pannelli di piastrelle bianche e blu.',
      vintage: true,
      scene: 'po_saobento',
      bg1: '#5e564a',
      bg2: '#302b24'
    },
    domluis: {
      slug: 'domluis',
      title: 'Ponte Dom Luís I · Porto',
      caption: 'L’iconico ponte ad arco metallico sul fiume Douro tra Porto e Vila Nova de Gaia.',
      curiosity: 'Fu progettato da Théophile Seyrig, allievo e socio di Gustave Eiffel: all’inaugurazione nel 1886 era l’arco in ferro più lungo al mondo!',
      bg1: '#1d4ed8',
      bg2: '#0f172a'
    },
    pasteis: {
      slug: 'pasteis',
      title: 'Pastéis de Nata',
      caption: 'Le celebri crostatine portoghesi di pasta sfoglia e crema calda.',
      curiosity: 'La ricetta originale fu creata dai monaci del Monastero dos Jerónimos nell’Ottocento ed è ancora custodita segretamente!',
      bg1: '#b45309',
      bg2: '#451a03'
    },
    marinelli: {
      slug: 'marinelli',
      title: 'Fonderia Marinelli · Agnone',
      caption: 'Oltre mille anni di tradizione nella fusione delle campane in bronzo.',
      curiosity: 'Nel 1924 papa Pio XI concesse alla fonderia il raro titolo di “Pontificia”: ancora oggi usa la tecnica a cera persa!',
      bg1: '#b45309',
      bg2: '#3f2207'
    },
    foto_cb_corso: {
      slug: 'foto-cb-corso',
      title: 'Archivio Storico · Corso Vittorio Emanuele & Villa de Capoa',
      caption: 'Campobasso d’epoca — la passeggiata storica nel cuore cittadino.',
      curiosity: 'Villa de Capoa custodisce statue classiche, siepi geometriche e un piccolo tempio ottocentesco nel verde.',
      vintage: true,
      scene: 'cb_corso',
      bg1: '#685947',
      bg2: '#342c22'
    },
    altilia: {
      slug: 'altilia',
      title: 'Saepinum / Altilia · Sepino',
      caption: 'Città romana e teatro antico immersi nel verde molisano.',
      curiosity: 'È una delle poche aree archeologiche d’Italia attraversate ancora oggi dall’antico tratturo della transumanza!',
      bg1: '#92400e',
      bg2: '#451a03'
    },
    pineta: {
      slug: 'pineta',
      title: 'Isernia · LA PINETA',
      caption: 'Il sito paleolitico di LA PINETA, celebre per il ritrovamento del “dentino”.',
      curiosity: 'Il celebre dente da latte umano scoperto qui ha circa 600.000 anni ed è tra i resti umani più antichi d’Europa!',
      bg1: '#15803d',
      bg2: '#052e16'
    },
    tripas: {
      slug: 'tripas',
      title: 'Tripas à Moda do Porto',
      caption: 'Il piatto tradizionale che ha dato il soprannome “tripeiros” agli abitanti di Porto.',
      curiosity: 'La leggenda narra che nel 1415 gli abitanti cedettero tutta la carne alla flotta di Enrico il Navigatore, tenendo solo le interiora!',
      bg1: '#9a3412',
      bg2: '#431407'
    },
    lello: {
      slug: 'lello',
      title: 'Livraria Lello · Porto',
      caption: 'Una delle librerie più celebri al mondo, con la maestosa scalinata rossa.',
      curiosity: 'Inaugurata nel 1906, vanta un soffitto a vetrata colorata con il motto latino “Decus in Labore” (Dignità nel lavoro).',
      bg1: '#7f1d1d',
      bg2: '#3f0e0e'
    },
    caciocavallo: {
      slug: 'caciocavallo',
      title: 'Caciocavallo & Cavatelli',
      caption: 'I grandi sapori della domenica molisana.',
      curiosity: 'Il nome “caciocavallo” viene dall’antica abitudine di appendere le forme legate a coppie “a cavallo” di una trave!',
      bg1: '#a16207',
      bg2: '#422006'
    },
    foto_po_ribeira: {
      slug: 'foto-po-ribeira',
      title: 'Archivio Storico · Ribeira & Barche Rabelo',
      caption: 'Porto d’epoca — il lungofiume Douro con le tradizionali barche rabelo.',
      curiosity: 'Ogni anno, il 24 giugno per São João, le barche rabelo tornano a sfidarsi in una vivace regata lungo il Douro!',
      vintage: true,
      scene: 'po_ribeira',
      bg1: '#5e5447',
      bg2: '#2e271f'
    },
    bacalhau: {
      slug: 'bacalhau',
      title: 'Bacalhau à Gomes de Sá',
      caption: 'Piatto tipico di Porto con baccalà, patate, cipolla, olive e uovo sodo.',
      curiosity: 'In Portogallo si dice che esistano 365 ricette di baccalà: una diversa per ogni giorno dell’anno!',
      bg1: '#0e7490',
      bg2: '#082f49'
    },
    torre_belem: {
      slug: 'torre-belem',
      title: 'Torre de Belém · Lisbona',
      caption: 'La celebre torre manuelina affacciata sul fiume Tago a Lisbona.',
      curiosity: 'Su una delle sue torrette è scolpito il celebre rinoceronte di pietra arrivato in Europa nel 1515!',
      bg1: '#0f766e',
      bg2: '#042f2e'
    },
    clerigos: {
      slug: 'clerigos',
      title: 'Torre dos Clérigos · Porto',
      caption: 'La storica torre barocca in granito che domina il centro di Porto.',
      curiosity: 'Per salire fino in cima ai suoi 75 metri di altezza bisogna affrontare ben 225 gradini in granito!',
      bg1: '#3730a3',
      bg2: '#1e1b4b'
    },
    liscione: {
      slug: 'liscione',
      title: 'Diga del Liscione · Biferno',
      caption: 'Il grande specchio d’acqua della valle del Biferno attraversato dal ponte.',
      curiosity: 'Il lago di Guardialfiera regala tramonti spettacolari e ospita numerose specie di uccelli acquatici.',
      bg1: '#0e7490',
      bg2: '#0c4a6e'
    },
    meluccio: {
      slug: 'meluccio',
      title: 'Oasi MAB Colle Meluccio',
      caption: 'Riserva naturale UNESCO e foresta protetta di abete bianco.',
      curiosity: 'Insieme a Montedimezzo fa parte della rete mondiale UNESCO “Man and the Biosphere” dell’Alto Molise.',
      bg1: '#166534',
      bg2: '#052e16'
    }
  };

  /* Fallback SVG vintage generico — NON mostra mai il nome del luogo se hideIdentity === true */
  function buildVintageSVG(scene, labelText, hideIdentity) {
    var art = '';
    if (scene === 'cb_prefettura') {
      art = '<rect x="0" y="196" width="500" height="104" fill="#574a3a"/>'
        + '<rect x="75" y="96" width="350" height="104" fill="#cfc1a8" stroke="#2f251b" stroke-width="2.5"/>'
        + '<rect x="110" y="72" width="280" height="24" fill="#b4a386" stroke="#2f251b" stroke-width="2"/>'
        + '<rect x="225" y="138" width="50" height="62" rx="22" fill="#4f4335"/>'
        + '<rect x="112" y="122" width="26" height="34" fill="#5c4e3e"/>'
        + '<rect x="158" y="122" width="26" height="34" fill="#5c4e3e"/>'
        + '<rect x="316" y="122" width="26" height="34" fill="#5c4e3e"/>'
        + '<rect x="362" y="122" width="26" height="34" fill="#5c4e3e"/>'
        + '<circle cx="250" cy="212" r="24" fill="#8b7a63" stroke="#2f251b" stroke-width="2"/>'
        + '<circle cx="250" cy="212" r="10" fill="#dfd4bf"/>';
    } else if (scene === 'cb_corso') {
      art = '<rect x="0" y="195" width="500" height="105" fill="#574a3a"/>'
        + '<path d="M160 300 L225 195 L275 195 L340 300 Z" fill="#9c8a72" opacity="0.7"/>'
        + '<rect x="20" y="88" width="155" height="115" fill="#70604c" stroke="#2e241b" stroke-width="2"/>'
        + '<rect x="325" y="95" width="155" height="108" fill="#695946" stroke="#2e241b" stroke-width="2"/>'
        + '<circle cx="205" cy="175" r="24" fill="#4f4433"/>'
        + '<circle cx="295" cy="172" r="28" fill="#453b2c"/>'
        + '<line x1="120" y1="150" x2="120" y2="210" stroke="#2b2117" stroke-width="3"/>'
        + '<circle cx="120" cy="146" r="6" fill="#d9cbb3"/>';
    } else if (scene === 'po_saobento') {
      art = '<rect x="45" y="70" width="410" height="145" fill="#d1c7b2" stroke="#362e23" stroke-width="2"/>'
        + '<path d="M85 215 L85 130 Q145 78 205 130 L205 215 Z" fill="#827765" stroke="#2f271e" stroke-width="2"/>'
        + '<path d="M295 215 L295 130 Q355 78 415 130 L415 215 Z" fill="#827765" stroke="#2f271e" stroke-width="2"/>'
        + '<path d="M210 215 L210 120 Q250 95 290 120 L290 215 Z" fill="#4a4033"/>'
        + '<rect x="105" y="145" width="80" height="45" fill="#b9ae98" stroke="#473d30" stroke-dasharray="4 4"/>'
        + '<rect x="315" y="145" width="80" height="45" fill="#b9ae98" stroke="#473d30" stroke-dasharray="4 4"/>';
    } else {
      art = '<rect x="0" y="175" width="500" height="125" fill="#5e5447"/>'
        + '<path d="M0 198 Q120 190 250 198 T500 198" stroke="#a69882" stroke-width="2" fill="none"/>'
        + '<rect x="30" y="92" width="60" height="86" fill="#756856" stroke="#2e271f"/>'
        + '<rect x="92" y="74" width="68" height="104" fill="#857763" stroke="#2e271f"/>'
        + '<rect x="162" y="88" width="55" height="90" fill="#6b5e4d" stroke="#2e271f"/>'
        + '<rect x="285" y="82" width="70" height="96" fill="#7a6d5a" stroke="#2e271f"/>'
        + '<rect x="357" y="96" width="62" height="82" fill="#8c7e6a" stroke="#2e271f"/>'
        + '<path d="M115 225 Q165 250 225 225 L210 218 L130 218 Z" fill="#2e271f"/>'
        + '<line x1="170" y1="218" x2="170" y2="172" stroke="#2e271f" stroke-width="2.5"/>'
        + '<path d="M170 174 L205 206 L170 206 Z" fill="#dfd5c2" opacity="0.85"/>'
        + '<path d="M295 236 Q345 258 405 236 L392 229 L308 229 Z" fill="#2e271f"/>';
    }
    var safeCaption = hideIdentity ? 'Archivio Storico · Foto d’Epoca' : (labelText || 'Archivio Storico');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300" width="100%" height="100%">'
      + '<rect width="500" height="300" fill="#c9bca4"/>'
      + '<rect x="14" y="14" width="472" height="272" fill="#dfd4bf" stroke="#5e4c36" stroke-width="6"/>'
      + art
      + '<rect x="24" y="232" width="452" height="46" rx="6" fill="#2c2218" opacity="0.88"/>'
      + '<text x="250" y="261" text-anchor="middle" fill="#efe4ce" font-family="Georgia,serif" font-weight="700" font-size="16">' + V.esc(safeCaption) + '</text>'
      + '<rect x="14" y="14" width="472" height="272" fill="none" stroke="#8a7456" stroke-width="2" stroke-dasharray="10 6"/>'
      + '</svg>';
  }

  V.buildPostcardFallbackSVG = function (key, uidPrefix, labelOverride, hideIdentity) {
    var meta = V.POSTCARDS[key] || { title: 'Molise & Porto', bg1: '#1e293b', bg2: '#0f172a', slug: key };
    if (meta.vintage) {
      return buildVintageSVG(meta.scene, hideIdentity ? '' : (labelOverride || meta.title), !!hideIdentity);
    }
    var title = hideIdentity ? 'Cartolina Misteriosa' : (labelOverride || meta.title);
    var sub = hideIdentity
      ? 'Risolvi la sfida per svelare la cartolina!'
      : ('Carica img/' + (meta.slug || key) + '.jpg per la foto reale');
    var gid = 'pg_' + (uidPrefix || 'th') + '_' + key;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300" width="100%" height="100%">'
      + '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="' + meta.bg1 + '"/><stop offset="100%" stop-color="' + meta.bg2 + '"/>'
      + '</linearGradient></defs>'
      + '<rect width="500" height="300" fill="url(#' + gid + ')"/>'
      + '<circle cx="84" cy="60" r="3" fill="#fef08a" opacity="0.8"/>'
      + '<circle cx="420" cy="54" r="3.5" fill="#f5c869" opacity="0.85"/>'
      + '<circle cx="250" cy="116" r="56" fill="rgba(7,11,26,0.45)" stroke="#f5c869" stroke-width="2.5" stroke-dasharray="6 5"/>'
      + '<path d="M226 126l16-18 14 14 10-10 12 14H226Z" fill="#f5c869" opacity="0.9"/>'
      + '<circle cx="242" cy="96" r="6" fill="#fef08a"/>'
      + '<rect x="24" y="198" width="452" height="78" rx="14" fill="#070b1a" opacity="0.92" stroke="#f5c869" stroke-width="2"/>'
      + '<text x="250" y="232" text-anchor="middle" fill="#fef08a" font-family="Segoe UI,sans-serif" font-weight="800" font-size="18">' + V.esc(title) + '</text>'
      + '<text x="250" y="256" text-anchor="middle" fill="#cbd5e1" font-family="Segoe UI,sans-serif" font-weight="600" font-size="12">' + V.esc(sub) + '</text>'
      + '<rect x="6" y="6" width="488" height="288" rx="18" fill="none" stroke="#f5c869" stroke-width="4"/>'
      + '</svg>';
  };

  var resolvedImgCache = {};

  V.renderPostcardMediaHTML = function (key, uidPrefix, opts) {
    opts = opts || {};
    var hideIdentity = !!opts.hideIdentity;
    var kenBurns = !!opts.kenBurns;
    var meta = V.POSTCARDS[key];
    if (!meta) return V.buildPostcardFallbackSVG(key, uidPrefix, opts.label, hideIdentity);

    var slug = String(meta.slug || key);
    var mappedUrl = (V.Net && V.Net.getImageUrl) ? V.Net.getImageUrl(slug) : null;
    var src = '';
    var fallbacks = '';

    if (mappedUrl) {
      src = mappedUrl;
      fallbacks = '';
    } else if (resolvedImgCache[slug]) {
      src = resolvedImgCache[slug];
      fallbacks = '';
    } else {
      var prefix = (V.Net && V.Net.isServerMode()) ? '/img/' : 'img/';
      src = prefix + slug + '.jpg';
      fallbacks = V.CONFIG.IMG_EXT_FALLBACKS.map(function (ext) {
        return prefix + slug + '.' + ext;
      }).join('|');
    }

    var safeAlt = hideIdentity ? 'Fotografia storica d’archivio' : (opts.label || meta.title);
    var safeLbl = hideIdentity ? 'Archivio Storico · Foto d’Epoca' : (opts.label || '');

    return '<img class="postcard-img' + (kenBurns ? ' ken-burns-img' : '') + '" src="' + V.esc(src) + '"'
      + ' alt="' + V.esc(safeAlt) + '"'
      + ' data-postcard-img="' + V.esc(key) + '"'
      + ' data-slug="' + V.esc(slug) + '"'
      + ' data-uid="' + V.esc(uidPrefix || 'th') + '"'
      + ' data-label="' + V.esc(safeLbl) + '"'
      + ' data-hide-id="' + (hideIdentity ? '1' : '0') + '"'
      + ' data-fallbacks="' + V.esc(fallbacks) + '"'
      + ' loading="eager" decoding="async" />';
  };

  V.initPostcardFallbacks = function () {
    document.addEventListener('load', function (e) {
      var img = e.target;
      if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-postcard-img')) return;
      var slug = img.getAttribute('data-slug');
      var src = img.getAttribute('src');
      if (slug && src) resolvedImgCache[slug] = src;
    }, true);

    document.addEventListener('error', function (e) {
      var img = e.target;
      if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-postcard-img')) return;
      var fbRaw = img.getAttribute('data-fallbacks') || '';
      var list = fbRaw ? fbRaw.split('|').filter(Boolean) : [];
      if (list.length > 0) {
        var nextSrc = list.shift();
        img.setAttribute('data-fallbacks', list.join('|'));
        img.src = nextSrc;
        return;
      }
      var key = img.getAttribute('data-postcard-img');
      var uid = img.getAttribute('data-uid') || 'th';
      var lbl = img.getAttribute('data-label') || '';
      var hideId = img.getAttribute('data-hide-id') === '1';
      var wrap = img.parentElement;
      if (wrap) {
        wrap.innerHTML = V.buildPostcardFallbackSVG(key, uid, lbl || undefined, hideId);
      }
    }, true);
  };

  /* Thumb cartolina: se revealed === true aggiunge animazione flip + Ken Burns + timbro + curiosità */
  V.renderPostcardThumb = function (key, opts) {
    opts = opts || {};
    var hideIdentity = !!opts.hideIdentity;
    var revealEffect = !!opts.revealEffect;
    var meta = V.POSTCARDS[key] || { title: key, curiosity: '' };
    var label = hideIdentity ? 'Fotografia d’Archivio · Osserva bene!' : (opts.label || meta.title);
    var stampHtml = revealEffect
      ? '<span class="postcard-stamp">Molise ⇄ Porto · 2027</span>'
      : '';
    var curiosityHtml = (revealEffect && meta.curiosity)
      ? '<div class="mt-2 bg-[#070b1a]/85 border border-[#f5c869]/40 rounded-xl px-3 py-2 text-xs sm:text-sm text-amber-100/95 leading-snug">'
        + '<span class="font-black text-[#fef08a] uppercase tracking-wide text-[11px] mr-1.5">Lo sapevi che...?</span>'
        + V.esc(meta.curiosity) + '</div>'
      : '';

    return '<div class="' + (revealEffect ? 'postcard-reveal-anim' : '') + '">'
      + '<button type="button" class="postcard-box relative w-full text-left" data-lightbox="' + V.esc(key) + '"'
      + ' data-lightbox-hide="' + (hideIdentity ? '1' : '0') + '"'
      + (hideIdentity ? ' data-lightbox-label="Fotografia d’Archivio · Osserva bene!"' : '') + '>'
      + stampHtml
      + '<div class="w-full aspect-[5/3] bg-[#070b1a] flex items-center justify-center overflow-hidden">'
      + V.renderPostcardMediaHTML(key, 'thumb', { hideIdentity: hideIdentity, kenBurns: revealEffect })
      + '</div>'
      + '<div class="px-3 py-2 flex items-center justify-between gap-2 bg-[#070b1a]">'
      + '<span class="text-xs sm:text-sm font-bold text-amber-200 ellipsis-text">' + V.esc(label) + '</span>'
      + '<span class="inline-flex items-center gap-1 text-[11px] font-bold bg-[#f5c869]/20 text-amber-200 px-2 py-0.5 rounded-lg border border-[#f5c869]/45 shrink-0">'
      + V.icon('zoom-in', 'w-3.5 h-3.5') + ' Ingrandisci</span>'
      + '</div></button>'
      + curiosityHtml
      + '</div>';
  };
})(window.Veglione = window.Veglione || {});

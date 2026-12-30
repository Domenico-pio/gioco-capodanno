/* Definizione dichiarativa delle 28 caselle (0..27) + validatore di integrità */
(function (V) {
  'use strict';

  V.TILES = [
    { id: 0, row: 1, col: 1, dir: 'right', type: 'start' },

    { id: 1, row: 1, col: 2, dir: 'right', type: 'quiz', key: 'monforte',
      revealedTitle: 'Castello Monforte',
      question: 'Quale fortezza quattrocentesca domina dall’alto il centro storico del capoluogo molisano?',
      options: [
        { text: 'Castello Monforte', ok: true },
        { text: 'Castello Aragonese', ok: false },
        { text: 'Castelo dos Mouros', ok: false },
        { text: 'Castello Svevo', ok: false }
      ],
      explain: 'Castello Monforte sorveglia dall’alto Campobasso fin dal XV secolo.' },

    { id: 2, row: 1, col: 3, dir: 'right', type: 'quiz', key: 'misteri',
      revealedTitle: 'I Misteri di Campobasso',
      question: 'Come si chiamano le celebri “macchine” viventi ideate da Paolo Saverio Di Zinno nel Settecento?',
      options: [
        { text: 'I Misteri', ok: true },
        { text: 'La Festa dei Gigli', ok: false },
        { text: 'La Festa de São João', ok: false },
        { text: 'I Carri di Larino', ok: false }
      ],
      explain: 'Gli ingegni dei Misteri sfilano per Campobasso in occasione del Corpus Domini.' },

    { id: 3, row: 1, col: 4, dir: 'right', type: 'larino_game', key: 'luminarie',
      revealedTitle: 'Le Luminarie di Larino' },

    { id: 4, row: 1, col: 5, dir: 'right', type: 'foto_storica', key: 'foto_cb_prefettura',
      revealedTitle: 'Foto Storica: Piazza Prefettura · Campobasso',
      question: 'Osserva questa fotografia d’epoca: quale celebre piazza storica riconosci?',
      options: [
        { text: 'Piazza Prefettura', ok: true },
        { text: 'Praça da Liberdade', ok: false },
        { text: 'Piazza Municipio di Isernia', ok: false },
        { text: 'Piazza Duomo di Termoli', ok: false }
      ],
      explain: 'È Piazza Prefettura, uno dei salotti storici più eleganti di Campobasso.' },

    { id: 5, row: 1, col: 6, dir: 'right', type: 'quiz', key: 'francesinha',
      revealedTitle: 'Francesinha · Porto',
      question: 'Qual è il celebre panino caldo ricoperto di formaggio fuso, salsa speziata e spesso un uovo in cima?',
      options: [
        { text: 'Francesinha', ok: true },
        { text: 'Pampanella', ok: false },
        { text: 'Caciocavallo impiccato', ok: false },
        { text: 'Bifana', ok: false }
      ],
      explain: 'La Francesinha è il piatto più iconico e goloso di Porto!' },

    { id: 6, row: 1, col: 7, dir: 'down', type: 'minigame_grapes',
      revealedTitle: 'I 12 Chicchi d’Uva' },

    { id: 7, row: 2, col: 7, dir: 'left', type: 'hangman', key: 'trabocchi',
      revealedTitle: 'Trabocchi di Termoli',
      word: 'TRABOCCHI',
      hint: 'Le antiche palafitte in legno sull’Adriatico usate per pescare senza barca.' },

    { id: 8, row: 2, col: 6, dir: 'left', type: 'quiz', key: 'ndocciata',
      revealedTitle: "'Ndocciata di Agnone",
      question: 'Quale suggestiva sfilata di grandi torce infuocate di abete bianco illumina la notte molisana?',
      options: [
        { text: "La 'Ndocciata", ok: true },
        { text: 'Il Palio del Fuoco', ok: false },
        { text: 'Le Fogueiras di São João', ok: false },
        { text: 'La Processione delle Campane', ok: false }
      ],
      explain: "La 'Ndocciata di Agnone è uno dei riti del fuoco più spettacolari d’Europa!" },

    { id: 9, row: 2, col: 5, dir: 'left', type: 'foto_storica', key: 'foto_po_saobento',
      revealedTitle: 'Foto Storica: Stazione di São Bento',
      question: 'Questa fotografia d’epoca mostra un celebre atrio decorato con oltre 20.000 azulejos. Di quale luogo si tratta?',
      options: [
        { text: 'Stazione di São Bento', ok: true },
        { text: 'Palácio da Bolsa', ok: false },
        { text: 'Stazione Centrale di Napoli', ok: false },
        { text: 'Livraria Lello', ok: false }
      ],
      explain: 'La Stazione di São Bento a Porto custodisce spettacolari pannelli di azulejos storici!' },

    { id: 10, row: 2, col: 4, dir: 'left', type: 'intruder', key: 'domluis',
      revealedTitle: 'Intruso: Ponte Dom Luís I',
      items: ['Castello Monforte', 'Saepinum', 'Fonderia Marinelli', 'Ponte Dom Luís I'],
      intruder: 'Ponte Dom Luís I',
      why: 'Il Ponte Dom Luís I si trova a Porto sul fiume Douro; gli altri sono luoghi storici del Molise.' },

    { id: 11, row: 2, col: 3, dir: 'left', type: 'quiz', key: 'pasteis',
      revealedTitle: 'Pastéis de Nata',
      question: 'Come si chiamano le celebri crostatine di pasta sfoglia ripiene di crema calda spolverata di cannella?',
      options: [
        { text: 'Pastéis de Nata', ok: true },
        { text: 'Mostaccioli', ok: false },
        { text: 'Bola de Berlim', ok: false },
        { text: 'Ostie di Agnone', ok: false }
      ],
      explain: 'I Pastéis de Nata sono tra i dolci più amati del Portogallo!' },

    { id: 12, row: 2, col: 2, dir: 'left', type: 'minigame_lentils',
      revealedTitle: 'Raccogli le Lenticchie' },

    { id: 13, row: 2, col: 1, dir: 'down', type: 'quiz', key: 'marinelli',
      revealedTitle: 'Fonderia Marinelli',
      question: 'Quale antica officina artigiana fonde campane in bronzo per tutto il mondo da oltre mille anni?',
      options: [
        { text: 'Fonderia Marinelli', ok: true },
        { text: 'Fonderia Capodimonte', ok: false },
        { text: 'Fábrica de Azulejos', ok: false },
        { text: 'Fucina dell’Adriatico', ok: false }
      ],
      explain: 'La Pontificia Fonderia Marinelli di Agnone è una delle più antiche d’Europa.' },

    { id: 14, row: 3, col: 1, dir: 'right', type: 'foto_storica', key: 'foto_cb_corso',
      revealedTitle: 'Foto Storica: Corso Vittorio Emanuele & Villa de Capoa',
      question: 'Osserva questa foto vintage: quale storica passeggiata cittadina riconosci?',
      options: [
        { text: 'Corso Vittorio Emanuele e Villa de Capoa', ok: true },
        { text: 'Piazza Sant’Antonio', ok: false },
        { text: 'Avenida dos Aliados', ok: false },
        { text: 'Teatro Romano di Sepino', ok: false }
      ],
      explain: 'Corso Vittorio Emanuele e Villa de Capoa sono il cuore della passeggiata campobassana.' },

    { id: 15, row: 3, col: 2, dir: 'right', type: 'quiz', key: 'altilia',
      revealedTitle: 'Saepinum / Altilia · Sepino',
      question: 'Quale antica città romana molisana conserva ancora porte monumentali e un suggestivo Teatro Romano?',
      options: [
        { text: 'Saepinum', ok: true },
        { text: 'Pompei', ok: false },
        { text: 'Conímbriga', ok: false },
        { text: 'Larino Antica', ok: false }
      ],
      explain: 'Saepinum (Altilia), vicino a Sepino, è uno dei gioielli archeologici più belli del Molise.' },

    { id: 16, row: 3, col: 3, dir: 'right', type: 'hangman', key: 'pineta',
      revealedTitle: 'Isernia · LA PINETA',
      word: 'LA PINETA',
      hint: 'Il celebre sito paleolitico di Isernia famoso per il ritrovamento del “dentino”.' },

    { id: 17, row: 3, col: 4, dir: 'right', type: 'quiz', key: 'tripas',
      revealedTitle: 'Tripas à Moda do Porto',
      question: 'Quale piatto tradizionale con trippa e fagioli bianchi ha dato il soprannome di “tripeiros” agli abitanti di una grande città lusitana?',
      options: [
        { text: 'Tripas à Moda do Porto', ok: true },
        { text: 'Caldo Verde', ok: false },
        { text: 'Cavatelli al ragù', ok: false },
        { text: 'Pezzata', ok: false }
      ],
      explain: 'Le Tripas à Moda do Porto sono uno dei pilastri della storia culinaria di Porto!' },

    { id: 18, row: 3, col: 5, dir: 'right', type: 'minigame_race',
      revealedTitle: 'Corsa al Traguardo 2027' },

    { id: 19, row: 3, col: 6, dir: 'right', type: 'quiz', key: 'lello',
      revealedTitle: 'Livraria Lello · Porto',
      question: 'Come si chiama la storica libreria celebre per la sua maestosa scalinata rossa neogotica?',
      options: [
        { text: 'Livraria Lello', ok: true },
        { text: 'Biblioteca Albino', ok: false },
        { text: 'Casa da Música', ok: false },
        { text: 'Livraria Bertrand', ok: false }
      ],
      explain: 'La Livraria Lello di Porto è una delle librerie più visitate e fotografate al mondo.' },

    { id: 20, row: 3, col: 7, dir: 'down', type: 'quiz', key: 'caciocavallo',
      revealedTitle: 'Caciocavallo & Cavatelli',
      question: 'Quale formaggio stagionato ha la tipica forma a pera legata e si abbina perfettamente ai cavatelli?',
      options: [
        { text: 'Caciocavallo', ok: true },
        { text: 'Gorgonzola', ok: false },
        { text: 'Queijo da Serra', ok: false },
        { text: 'Scamorza di bufala', ok: false }
      ],
      explain: 'Il caciocavallo è un simbolo indiscusso della tavola molisana insieme ai cavatelli!' },

    { id: 21, row: 4, col: 7, dir: 'left', type: 'foto_storica', key: 'foto_po_ribeira',
      revealedTitle: 'Foto Storica: Ribeira & Barche Rabelo',
      question: 'Guarda questa immagine d’epoca sul lungofiume: quale quartiere storico e quali imbarcazioni riconosci?',
      options: [
        { text: 'Ribeira con le barche rabelo', ok: true },
        { text: 'Lungomare di Termoli', ok: false },
        { text: 'Canal Grande di Venezia', ok: false },
        { text: 'Foz do Douro', ok: false }
      ],
      explain: 'Le barche rabelo trasportavano le botti di vino fino alle cantine sulla Ribeira di Porto.' },

    { id: 22, row: 4, col: 6, dir: 'left', type: 'quiz', key: 'bacalhau',
      revealedTitle: 'Bacalhau à Gomes de Sá',
      question: 'Qual è la ricetta tradizionale con baccalà sfogliato, patate, cipolle, olive nere e uova sode?',
      options: [
        { text: 'Bacalhau à Gomes de Sá', ok: true },
        { text: 'Brodetto termolese', ok: false },
        { text: 'Polvo à Lagareiro', ok: false },
        { text: 'Baccalà arracanato', ok: false }
      ],
      explain: 'Inventato a Porto nel XIX secolo, è uno dei grandi classici della cucina portoghese!' },

    { id: 23, row: 4, col: 5, dir: 'left', type: 'intruder', key: 'torre_belem',
      revealedTitle: 'Intruso: Torre de Belém',
      items: ['Campitello Matese', 'Colle Meluccio', 'Altilia', 'Torre de Belém'],
      intruder: 'Torre de Belém',
      why: 'La Torre de Belém si trova a Lisbona sul fiume Tago; gli altri sono luoghi del Molise.' },

    { id: 24, row: 4, col: 4, dir: 'left', type: 'quiz', key: 'clerigos',
      revealedTitle: 'Torre dos Clérigos',
      question: 'Qual è l’alta torre barocca in granito che offre una vista panoramica a 360° su tutta la città?',
      options: [
        { text: 'Torre dos Clérigos', ok: true },
        { text: 'Torre Terzano', ok: false },
        { text: 'Torre di Belém', ok: false },
        { text: 'Sé do Porto', ok: false }
      ],
      explain: 'Dalla cima della Torre dos Clérigos si ammira tutta Porto dall’alto.' },

    { id: 25, row: 4, col: 3, dir: 'left', type: 'quiz', key: 'liscione',
      revealedTitle: 'Diga del Liscione',
      question: 'Quale grande bacino artificiale attraversato da un lungo ponte panoramico sorge nella valle del Biferno?',
      options: [
        { text: 'Diga del Liscione', ok: true },
        { text: 'Lago di Garda', ok: false },
        { text: 'Barragem do Alqueva', ok: false },
        { text: 'Lago di Castel San Vincenzo', ok: false }
      ],
      explain: 'Il lago di Guardialfiera, formato dalla Diga del Liscione, è uno scorcio inconfondibile del Molise.' },

    { id: 26, row: 4, col: 2, dir: 'left', type: 'quiz', key: 'meluccio',
      revealedTitle: 'Oasi MAB Colle Meluccio',
      question: 'Quale riserva naturale protegge i boschi di abete bianco e fa parte della rete UNESCO?',
      options: [
        { text: 'Oasi MAB di Colle Meluccio', ok: true },
        { text: 'Parco del Gran Sasso', ok: false },
        { text: 'Parque Nacional da Peneda-Gerês', ok: false },
        { text: 'Bosco di Campitello', ok: false }
      ],
      explain: 'L’Oasi MAB di Colle Meluccio è un tesoro di biodiversità dell’Alto Molise!' },

    { id: 27, row: 4, col: 1, dir: 'finish', type: 'finish' }
  ];

  /* Validatore integrità dati (eseguito all'avvio e da scripts/validate.js) */
  V.validateBoardData = function () {
    var errors = [];
    if (V.TILES.length !== 28) {
      errors.push('Numero caselle errato: attese 28, trovate ' + V.TILES.length);
    }
    var seenCoords = {};
    for (var i = 0; i < V.TILES.length; i++) {
      var t = V.TILES[i];
      if (t.id !== i) errors.push('Indice casella non contiguo: ' + t.id + ' (atteso ' + i + ')');
      var coord = t.row + ':' + t.col;
      if (seenCoords[coord]) errors.push('Coordinate duplicate: ' + coord);
      seenCoords[coord] = true;

      if (t.key && !V.POSTCARDS[t.key]) {
        errors.push('Casella #' + t.id + ' punta a cartolina inesistente: ' + t.key);
      }
      if (t.type === 'quiz' || t.type === 'foto_storica') {
        if (!Array.isArray(t.options) || t.options.length !== 4) {
          errors.push('Casella #' + t.id + ' deve avere esattamente 4 opzioni');
        } else {
          var okCount = t.options.filter(function (o) { return o && o.ok === true; }).length;
          if (okCount !== 1) errors.push('Casella #' + t.id + ' deve avere 1 sola opzione corretta (trovate ' + okCount + ')');
        }
      }
      if (t.type === 'intruder') {
        if (!Array.isArray(t.items) || t.items.length !== 4) {
          errors.push('Casella #' + t.id + ' (intruder) deve avere esattamente 4 items');
        } else if (t.items.indexOf(t.intruder) === -1) {
          errors.push('Casella #' + t.id + ' intruder non presente in items');
        }
      }
      if (t.type === 'hangman' && (!t.word || !t.hint)) {
        errors.push('Casella #' + t.id + ' (hangman) priva di word o hint');
      }
    }
    return errors;
  };
})(window.Veglione = window.Veglione || {});

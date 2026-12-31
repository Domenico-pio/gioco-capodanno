/* Archivio randomico rigiocabile (51 sfide/eventi) + pescatore anti-ripetizione + validatore anti-spoiler */
(function (V) {
  'use strict';

  V.CHALLENGE_POOL = {
    quiz_molise: [
      { id: 'qm_01', category: 'quiz_molise', type: 'quiz', key: 'monforte',
        revealedTitle: 'Castello Monforte',
        question: 'Quale fortezza quattrocentesca domina dall’alto il centro storico del capoluogo molisano?',
        options: [
          { text: 'Castello Monforte', ok: true },
          { text: 'Castello Aragonese', ok: false },
          { text: 'Castelo dos Mouros', ok: false },
          { text: 'Castello Svevo', ok: false }
        ],
        explain: 'Castello Monforte sorveglia dall’alto Campobasso fin dal XV secolo.' },

      { id: 'qm_02', category: 'quiz_molise', type: 'quiz', key: 'misteri',
        revealedTitle: 'I Misteri di Campobasso',
        question: 'Come si chiamano le celebri “macchine” viventi ideate da Paolo Saverio Di Zinno nel Settecento?',
        options: [
          { text: 'I Misteri', ok: true },
          { text: 'La Festa dei Gigli', ok: false },
          { text: 'La Festa de São João', ok: false },
          { text: 'I Carri di Larino', ok: false }
        ],
        explain: 'Gli ingegni dei Misteri sfilano per Campobasso in occasione del Corpus Domini.' },

      { id: 'qm_03', category: 'quiz_molise', type: 'quiz', key: 'ndocciata',
        revealedTitle: "'Ndocciata di Agnone",
        question: 'Quale suggestiva sfilata di grandi torce infuocate di abete bianco illumina la notte dell’Alto Molise?',
        options: [
          { text: "La 'Ndocciata", ok: true },
          { text: 'Il Palio del Fuoco', ok: false },
          { text: 'Le Fogueiras di São João', ok: false },
          { text: 'La Processione delle Campane', ok: false }
        ],
        explain: "La 'Ndocciata di Agnone è uno dei riti del fuoco più spettacolari d’Europa!" },

      { id: 'qm_04', category: 'quiz_molise', type: 'quiz', key: 'marinelli',
        revealedTitle: 'Fonderia Marinelli',
        question: 'Quale antica officina artigiana dell’Alto Molise fonde campane in bronzo per tutto il mondo da oltre mille anni?',
        options: [
          { text: 'Fonderia Marinelli', ok: true },
          { text: 'Fonderia Capodimonte', ok: false },
          { text: 'Fábrica de Azulejos', ok: false },
          { text: 'Fucina dell’Adriatico', ok: false }
        ],
        explain: 'La Pontificia Fonderia Marinelli di Agnone è una delle più antiche d’Europa.' },

      { id: 'qm_05', category: 'quiz_molise', type: 'quiz', key: 'altilia',
        revealedTitle: 'Saepinum / Altilia · Sepino',
        question: 'Quale antica città romana molisana conserva ancora porte monumentali e un suggestivo Teatro Romano?',
        options: [
          { text: 'Saepinum', ok: true },
          { text: 'Pompei', ok: false },
          { text: 'Conímbriga', ok: false },
          { text: 'Larino Antica', ok: false }
        ],
        explain: 'Saepinum (Altilia), vicino a Sepino, è uno dei gioielli archeologici più belli del Molise.' },

      { id: 'qm_06', category: 'quiz_molise', type: 'quiz', key: 'caciocavallo',
        revealedTitle: 'Caciocavallo & Cavatelli',
        question: 'Quale formaggio stagionato ha la tipica forma a pera legata e si abbina perfettamente ai cavatelli?',
        options: [
          { text: 'Caciocavallo', ok: true },
          { text: 'Gorgonzola', ok: false },
          { text: 'Queijo da Serra', ok: false },
          { text: 'Scamorza di bufala', ok: false }
        ],
        explain: 'Il caciocavallo è un simbolo indiscusso della tavola molisana insieme ai cavatelli!' },

      { id: 'qm_07', category: 'quiz_molise', type: 'quiz', key: 'liscione',
        revealedTitle: 'Diga del Liscione',
        question: 'Quale grande bacino artificiale attraversato da un lungo ponte panoramico sorge nella valle del Biferno?',
        options: [
          { text: 'Diga del Liscione', ok: true },
          { text: 'Lago di Garda', ok: false },
          { text: 'Barragem do Alqueva', ok: false },
          { text: 'Lago di Castel San Vincenzo', ok: false }
        ],
        explain: 'Il lago di Guardialfiera, formato dalla Diga del Liscione, è uno scorcio inconfondibile del Molise.' },

      { id: 'qm_08', category: 'quiz_molise', type: 'quiz', key: 'meluccio',
        revealedTitle: 'Oasi MAB Colle Meluccio',
        question: 'Quale riserva naturale protegge i boschi di abete bianco e fa parte della rete UNESCO?',
        options: [
          { text: 'Oasi MAB di Colle Meluccio', ok: true },
          { text: 'Parco del Gran Sasso', ok: false },
          { text: 'Parque Nacional da Peneda-Gerês', ok: false },
          { text: 'Bosco di Campitello', ok: false }
        ],
        explain: 'L’Oasi MAB di Colle Meluccio è un tesoro di biodiversità dell’Alto Molise!' },

      { id: 'qm_09', category: 'quiz_molise', type: 'quiz', key: 'pineta',
        revealedTitle: 'Isernia · LA PINETA',
        question: 'Quale eccezionale reperto umano è stato ritrovato nel celebre sito paleolitico di Isernia?',
        options: [
          { text: 'Un dente da latte di circa 600.000 anni', ok: true },
          { text: 'Un elmo romano in bronzo', ok: false },
          { text: 'Una mappa nautica medievale', ok: false },
          { text: 'Un mosaico con delfini', ok: false }
        ],
        explain: 'Il famoso “dentino” scoperto nel sito paleolitico di LA PINETA è tra i reperti umani più antichi d’Europa.' },

      { id: 'qm_10', category: 'quiz_molise', type: 'quiz', key: 'misteri',
        revealedTitle: 'I Misteri · Corpus Domini',
        question: 'In quale ricorrenza del mese di giugno sfilano tradizionalmente gli ingegni settecenteschi nel capoluogo molisano?',
        options: [
          { text: 'Corpus Domini', ok: true },
          { text: 'Ferragosto', ok: false },
          { text: 'Notte di São João', ok: false },
          { text: 'San Silvestro', ok: false }
        ],
        explain: 'La processione dei Misteri è l’evento più sentito della festa del Corpus Domini a Campobasso.' },

      { id: 'qm_11', category: 'quiz_molise', type: 'quiz', key: 'luminarie',
        revealedTitle: 'Luminarie di Larino',
        question: 'Quale cittadina frentana si trasforma d’inverno in un borgo fatato grazie alle sue famose gallerie di luci?',
        options: [
          { text: 'Larino', ok: true },
          { text: 'Aveiro', ok: false },
          { text: 'Vasto', ok: false },
          { text: 'Bojano', ok: false }
        ],
        explain: 'Larino attira migliaia di famiglie ogni inverno con le sue spettacolari luminarie artistiche.' },

      { id: 'qm_12', category: 'quiz_molise', type: 'quiz', key: 'trabocchi',
        revealedTitle: 'Coste & Trabocchi',
        question: 'Su quale mare si affaccia la costa molisana con le sue storiche palafitte da pesca in legno?',
        options: [
          { text: 'Mare Adriatico', ok: true },
          { text: 'Oceano Atlantico', ok: false },
          { text: 'Mar Tirreno', ok: false },
          { text: 'Mar Ionio', ok: false }
        ],
        explain: 'Termoli e la costa molisana si affacciano sull’Adriatico, punteggiato da antichi trabocchi.' },

      { id: 'qm_13', category: 'quiz_molise', type: 'quiz', key: 'caciocavallo',
        revealedTitle: 'Cavatelli della Domenica',
        question: 'Come si chiama il formato di pasta fresca scavato a mano tipico della tradizione domenicale molisana?',
        options: [
          { text: 'Cavatelli', ok: true },
          { text: 'Francesinha', ok: false },
          { text: 'Orecchiette al pesto', ok: false },
          { text: 'Tagliolini allo zafferano', ok: false }
        ],
        explain: 'I cavatelli, tirati a mano con le dita sulla spianatoia, sono un classico della cucina molisana!' },

      { id: 'qm_14', category: 'quiz_molise', type: 'quiz', key: 'altilia',
        revealedTitle: 'Antico Tratturo · Altilia',
        question: 'Quale antica via erbosa della transumanza attraversa ancora oggi le porte romane dell’area archeologica di Sepino?',
        options: [
          { text: 'Il Tratturo Pescasseroli-Candela', ok: true },
          { text: 'La Via Appia Antica', ok: false },
          { text: 'Il Cammino di Santiago', ok: false },
          { text: 'Il Sentiero degli Dei', ok: false }
        ],
        explain: 'Le antiche greggi passavano proprio attraverso Porta Bojano e il cardo romano di Saepinum!' }
    ],

    quiz_porto: [
      { id: 'qp_01', category: 'quiz_porto', type: 'quiz', key: 'francesinha',
        revealedTitle: 'Francesinha · Porto',
        question: 'Qual è il celebre panino caldo ricoperto di formaggio fuso, salsa speziata e spesso un uovo in cima?',
        options: [
          { text: 'Francesinha', ok: true },
          { text: 'Pampanella', ok: false },
          { text: 'Caciocavallo impiccato', ok: false },
          { text: 'Bifana', ok: false }
        ],
        explain: 'La Francesinha è il piatto più iconico e goloso di Porto!' },

      { id: 'qp_02', category: 'quiz_porto', type: 'quiz', key: 'pasteis',
        revealedTitle: 'Pastéis de Nata',
        question: 'Come si chiamano le celebri crostatine di pasta sfoglia ripiene di crema calda spolverata di cannella?',
        options: [
          { text: 'Pastéis de Nata', ok: true },
          { text: 'Mostaccioli', ok: false },
          { text: 'Bola de Berlim', ok: false },
          { text: 'Ostie di Agnone', ok: false }
        ],
        explain: 'I Pastéis de Nata sono tra i dolci più amati del Portogallo!' },

      { id: 'qp_03', category: 'quiz_porto', type: 'quiz', key: 'tripas',
        revealedTitle: 'Tripas à Moda do Porto',
        question: 'Quale piatto tradizionale con trippa e fagioli bianchi ha dato il soprannome di “tripeiros” agli abitanti di una grande città lusitana?',
        options: [
          { text: 'Tripas à Moda do Porto', ok: true },
          { text: 'Caldo Verde', ok: false },
          { text: 'Cavatelli al ragù', ok: false },
          { text: 'Pezzata', ok: false }
        ],
        explain: 'Le Tripas à Moda do Porto sono uno dei pilastri della storia culinaria di Porto!' },

      { id: 'qp_04', category: 'quiz_porto', type: 'quiz', key: 'lello',
        revealedTitle: 'Livraria Lello · Porto',
        question: 'Come si chiama la storica libreria celebre per la sua maestosa scalinata rossa neogotica?',
        options: [
          { text: 'Livraria Lello', ok: true },
          { text: 'Biblioteca Albino', ok: false },
          { text: 'Casa da Música', ok: false },
          { text: 'Livraria Bertrand', ok: false }
        ],
        explain: 'La Livraria Lello di Porto è una delle librerie più visitate e fotografate al mondo.' },

      { id: 'qp_05', category: 'quiz_porto', type: 'quiz', key: 'bacalhau',
        revealedTitle: 'Bacalhau à Gomes de Sá',
        question: 'Qual è la ricetta tradizionale con baccalà sfogliato, patate, cipolle, olive nere e uova sode?',
        options: [
          { text: 'Bacalhau à Gomes de Sá', ok: true },
          { text: 'Brodetto termolese', ok: false },
          { text: 'Polvo à Lagareiro', ok: false },
          { text: 'Baccalà arracanato', ok: false }
        ],
        explain: 'Inventato a Porto nel XIX secolo, è uno dei grandi classici della cucina portoghese!' },

      { id: 'qp_06', category: 'quiz_porto', type: 'quiz', key: 'clerigos',
        revealedTitle: 'Torre dos Clérigos',
        question: 'Qual è l’alta torre barocca in granito che offre una vista panoramica a 360° sulla città sul Douro?',
        options: [
          { text: 'Torre dos Clérigos', ok: true },
          { text: 'Torre Terzano', ok: false },
          { text: 'Torre di Belém', ok: false },
          { text: 'Sé do Porto', ok: false }
        ],
        explain: 'Dalla cima della Torre dos Clérigos si ammira tutta Porto dall’alto.' },

      { id: 'qp_07', category: 'quiz_porto', type: 'quiz', key: 'domluis',
        revealedTitle: 'Ponte Dom Luís I',
        question: 'Quale famoso ponte ad arco metallico a due piani collega Porto a Vila Nova de Gaia sopra il fiume Douro?',
        options: [
          { text: 'Ponte Dom Luís I', ok: true },
          { text: 'Ponte Vasco da Gama', ok: false },
          { text: 'Viadotto del Liscione', ok: false },
          { text: 'Ponte Vecchio', ok: false }
        ],
        explain: 'Il Ponte Dom Luís I è il simbolo più fotografato dello skyline di Porto!' },

      { id: 'qp_08', category: 'quiz_porto', type: 'quiz', key: 'foto_po_ribeira',
        revealedTitle: 'Barche Rabelo · Douro',
        question: 'Che cosa trasportavano storicamente le tradizionali barche in legno dal fondo piatto lungo il fiume Douro?',
        options: [
          { text: 'Botti di vino fino alle cantine', ok: true },
          { text: 'Blocchi di granito dal mare', ok: false },
          { text: 'Campane in bronzo fuso', ok: false },
          { text: 'Caciocavallo stagionato', ok: false }
        ],
        explain: 'Le barche rabelo navigavano tra i vigneti della valle del Douro e le cantine di Vila Nova de Gaia.' },

      { id: 'qp_09', category: 'quiz_porto', type: 'quiz', key: 'foto_po_saobento',
        revealedTitle: 'Azulejos di São Bento',
        question: 'Come si chiamano le celebri piastrelle in ceramica smaltata bianca e blu che rivestono palazzi e stazioni portoghesi?',
        options: [
          { text: 'Azulejos', ok: true },
          { text: 'Maioliche di Capodimonte', ok: false },
          { text: 'Ardesie del Matese', ok: false },
          { text: 'Mosaici bizantini', ok: false }
        ],
        explain: 'Gli azulejos sono uno degli emblemi artistici più riconoscibili di tutto il Portogallo.' },

      { id: 'qp_10', category: 'quiz_porto', type: 'quiz', key: 'clerigos',
        revealedTitle: 'Festa di São João',
        question: 'Quale grande festa popolare di fine giugno riempie le strade sul Douro di lanterne, musica e simpatici martelletti di plastica?',
        options: [
          { text: 'Festa di São João', ok: true },
          { text: 'Corpus Domini', ok: false },
          { text: 'Carnevale di Larino', ok: false },
          { text: 'Notte di San Lorenzo', ok: false }
        ],
        explain: 'La notte tra il 23 e il 24 giugno a Porto si festeggia São João tra fuochi sul fiume e grigliate!' },

      { id: 'qp_11', category: 'quiz_porto', type: 'quiz', key: 'foto_po_ribeira',
        revealedTitle: 'Quartiere della Ribeira',
        question: 'Qual è il vivace quartiere di casette colorate affacciato direttamente sulla riva del fiume Douro, patrimonio UNESCO?',
        options: [
          { text: 'La Ribeira', ok: true },
          { text: 'Alfama', ok: false },
          { text: 'Borgo Vecchio di Termoli', ok: false },
          { text: 'Barrio Alto', ok: false }
        ],
        explain: 'La Ribeira è il cuore più pittoresco e fotografato di Porto.' }
    ],

    foto_storica: [
      { id: 'fs_01', category: 'foto_storica', type: 'foto_storica', key: 'foto_cb_prefettura',
        revealedTitle: 'Foto Storica: Piazza Prefettura · Campobasso',
        question: 'Osserva questa fotografia d’epoca: quale celebre piazza storica riconosci?',
        options: [
          { text: 'Piazza Prefettura', ok: true },
          { text: 'Praça da Liberdade', ok: false },
          { text: 'Piazza Municipio di Isernia', ok: false },
          { text: 'Piazza Duomo di Termoli', ok: false }
        ],
        explain: 'È Piazza Prefettura, uno dei salotti storici più eleganti di Campobasso.' },

      { id: 'fs_02', category: 'foto_storica', type: 'foto_storica', key: 'foto_po_saobento',
        revealedTitle: 'Foto Storica: Stazione di São Bento · Porto',
        question: 'Osserva questa fotografia d’epoca: quale celebre edificio decorato con piastrelle bianche e blu riconosci?',
        options: [
          { text: 'Stazione di São Bento', ok: true },
          { text: 'Palácio da Bolsa', ok: false },
          { text: 'Stazione Centrale di Napoli', ok: false },
          { text: 'Livraria Lello', ok: false }
        ],
        explain: 'La Stazione di São Bento a Porto custodisce spettacolari pannelli di azulejos storici!' },

      { id: 'fs_03', category: 'foto_storica', type: 'foto_storica', key: 'foto_cb_corso',
        revealedTitle: 'Foto Storica: Corso Vittorio Emanuele & Villa de Capoa',
        question: 'Osserva questa foto vintage: quale storica passeggiata cittadina rappresenta?',
        options: [
          { text: 'Corso Vittorio Emanuele e Villa de Capoa', ok: true },
          { text: 'Piazza Sant’Antonio', ok: false },
          { text: 'Avenida dos Aliados', ok: false },
          { text: 'Teatro Romano di Sepino', ok: false }
        ],
        explain: 'Corso Vittorio Emanuele e Villa de Capoa sono il cuore della passeggiata campobassana.' },

      { id: 'fs_04', category: 'foto_storica', type: 'foto_storica', key: 'foto_po_ribeira',
        revealedTitle: 'Foto Storica: Ribeira & Barche Rabelo · Porto',
        question: 'Guarda questa immagine d’epoca sul lungofiume: quale quartiere storico e quali imbarcazioni riconosci?',
        options: [
          { text: 'Ribeira con le barche rabelo', ok: true },
          { text: 'Lungomare di Termoli', ok: false },
          { text: 'Canal Grande di Venezia', ok: false },
          { text: 'Foz do Douro', ok: false }
        ],
        explain: 'Le barche rabelo trasportavano le botti di vino fino alle cantine sulla Ribeira di Porto.' }
    ],

    intruder: [
      { id: 'in_01', category: 'intruder', type: 'intruder', key: 'domluis',
        revealedTitle: 'Intruso: Ponte Dom Luís I',
        items: ['Castello Monforte', 'Saepinum', 'Fonderia Marinelli', 'Ponte Dom Luís I'],
        intruder: 'Ponte Dom Luís I',
        why: 'Il Ponte Dom Luís I si trova a Porto sul fiume Douro; gli altri sono luoghi storici del Molise.' },

      { id: 'in_02', category: 'intruder', type: 'intruder', key: 'torre_belem',
        revealedTitle: 'Intruso: Torre de Belém',
        items: ['Campitello Matese', 'Colle Meluccio', 'Altilia', 'Torre de Belém'],
        intruder: 'Torre de Belém',
        why: 'La Torre de Belém si trova a Lisbona sul fiume Tago; gli altri sono luoghi del Molise.' },

      { id: 'in_03', category: 'intruder', type: 'intruder', key: 'francesinha',
        revealedTitle: 'Intruso: Francesinha',
        items: ['Cavatelli', 'Caciocavallo', 'Pampanella', 'Francesinha'],
        intruder: 'Francesinha',
        why: 'La Francesinha è il tipico piatto di Porto; gli altri sono sapori tradizionali molisani.' },

      { id: 'in_04', category: 'intruder', type: 'intruder', key: 'pasteis',
        revealedTitle: 'Intruso: Pastéis de Nata',
        items: ['Mostaccioli', 'Ostie di Agnone', 'Cicirchiata', 'Pastéis de Nata'],
        intruder: 'Pastéis de Nata',
        why: 'I Pastéis de Nata sono dolci tipici portoghesi; gli altri appartengono alla tradizione molisana.' },

      { id: 'in_05', category: 'intruder', type: 'intruder', key: 'trabocchi',
        revealedTitle: 'Intruso: Trabocchi di Termoli',
        items: ['Livraria Lello', 'Torre dos Clérigos', 'Stazione di São Bento', 'Trabocchi di Termoli'],
        intruder: 'Trabocchi di Termoli',
        why: 'I trabocchi sorgono sulla costa adriatica in Molise; gli altri sono monumenti di Porto.' },

      { id: 'in_06', category: 'intruder', type: 'intruder', key: 'ndocciata',
        revealedTitle: "Intruso: 'Ndocciata",
        items: ['Bacalhau à Gomes de Sá', 'Tripas à Moda do Porto', 'Caldo Verde', "La 'Ndocciata"],
        intruder: "La 'Ndocciata",
        why: "La 'Ndocciata è la celebre festa del fuoco di Agnone; gli altri sono piatti tipici portoghesi." }
    ],

    hangman: [
      { id: 'hm_01', category: 'hangman', type: 'hangman', key: 'trabocchi',
        revealedTitle: 'Trabocchi di Termoli',
        word: 'TRABOCCHI',
        hint: 'Antiche palafitte in legno sull’Adriatico usate per pescare senza barca.' },

      { id: 'hm_02', category: 'hangman', type: 'hangman', key: 'pineta',
        revealedTitle: 'Isernia · LA PINETA',
        word: 'LA PINETA',
        hint: 'Il celebre sito paleolitico di Isernia famoso per il ritrovamento del “dentino”.' },

      { id: 'hm_03', category: 'hangman', type: 'hangman', key: 'francesinha',
        revealedTitle: 'Francesinha · Porto',
        word: 'FRANCESINHA',
        hint: 'Celebre panino caldo lusitano con formaggio fuso, salsa speziata e uovo.' },

      { id: 'hm_04', category: 'hangman', type: 'hangman', key: 'ndocciata',
        revealedTitle: "'Ndocciata di Agnone",
        word: 'NDOCCIATA',
        hint: 'Spettacolare sfilata invernale di grandi torce infuocate di abete bianco.' },

      { id: 'hm_05', category: 'hangman', type: 'hangman', key: 'monforte',
        revealedTitle: 'Campobasso',
        word: 'CAMPOBASSO',
        hint: 'Il capoluogo molisano famoso per i Misteri e il castello in cima al colle.' },

      { id: 'hm_06', category: 'hangman', type: 'hangman', key: 'foto_po_saobento',
        revealedTitle: 'Azulejos · Portogallo',
        word: 'AZULEJOS',
        hint: 'Piastrelle in ceramica bianca e blu tipiche delle stazioni e chiese portoghesi.' }
    ],

    minigame: [
      { id: 'mg_larino', category: 'minigame', type: 'larino_game', key: 'luminarie',
        revealedTitle: 'Le Luminarie di Larino' },
      { id: 'mg_grapes', category: 'minigame', type: 'minigame_grapes',
        revealedTitle: 'I 12 Chicchi d’Uva' },
      { id: 'mg_lentils', category: 'minigame', type: 'minigame_lentils',
        revealedTitle: 'Acchiappa le Lenticchie' },
      { id: 'mg_race', category: 'minigame', type: 'minigame_race',
        revealedTitle: 'Corsa al Traguardo 2027' }
    ],

    surprise: [
      { id: 'sp_toast', category: 'surprise', type: 'surprise', effect: 'bonus_point', keepTurn: false,
        title: 'Brindisi di Famiglia!',
        revealedTitle: 'Brindisi di Famiglia!',
        body: 'Alzate tutti i calici e fate un grande brindisi al 2027! Incassate un punto bonus per la squadra.',
        actionLabel: 'Cin cin! Incassa il bonus' },

      { id: 'sp_double', category: 'surprise', type: 'surprise', effect: 'double_next', keepTurn: true,
        title: 'Spicchio d’Oro (×2)!',
        revealedTitle: 'Spicchio d’Oro (×2)!',
        body: 'La prossima sfida superata in questo turno vale DOPPIO! Tenete il turno e girate subito di nuovo la ruota.',
        actionLabel: 'Attiva Bonus ×2 e Gira ancora!' },

      { id: 'sp_gift', category: 'surprise', type: 'surprise', effect: 'bonus_point', keepTurn: false,
        title: 'Regalo di Mezzanotte!',
        revealedTitle: 'Regalo di Mezzanotte!',
        body: 'La fortuna bussa alla porta prima del 2027: un bel punto omaggio direttamente nel vostro bottino!',
        actionLabel: 'Scarta il Regalo!' },

      { id: 'sp_jolly', category: 'surprise', type: 'surprise', effect: 'choose_category', keepTurn: true,
        title: 'Jolly di Capodanno!',
        revealedTitle: 'Jolly di Capodanno!',
        body: 'Scegliete liberamente la categoria della prossima sfida! Potete cliccare subito qui sotto:',
        actionLabel: 'Scegli una Categoria' },

      { id: 'sp_extra', category: 'surprise', type: 'surprise', effect: 'extra_spin', keepTurn: true,
        title: 'Applauso & Giro Extra!',
        revealedTitle: 'Applauso & Giro Extra!',
        body: 'Fate fare un grande applauso a tutto il tavolo: guadagnate subito un turno extra alla ruota!',
        actionLabel: 'Gira di nuovo la Ruota!' },

      { id: 'sp_lightning', category: 'surprise', type: 'surprise', effect: 'bonus_point', keepTurn: false,
        title: 'Sfida Lampo: Saluto Lusitano!',
        revealedTitle: 'Feliz Ano Novo!',
        body: 'Gridate tutti insieme “Feliz Ano Novo!” a voce alta per conquistare subito il punto del buon augurio!',
        actionLabel: 'Fatto! Incassa il punto' }
    ]
  };

  /* Pesca randomica senza ripetizioni; rimescola il mazzo della categoria a esaurimento */
  V.drawChallengeFromCategory = function (catId) {
    var pool = V.CHALLENGE_POOL[catId];
    if (!pool || pool.length === 0) return null;

    var s = V.state;
    if (!s.usedPoolIds) s.usedPoolIds = {};
    if (!Array.isArray(s.usedPoolIds[catId])) s.usedPoolIds[catId] = [];

    var used = s.usedPoolIds[catId];
    var available = pool.filter(function (item) {
      return used.indexOf(item.id) === -1;
    });

    if (available.length === 0) {
      s.usedPoolIds[catId] = [];
      available = pool.slice();
      if (V.showToast && V.CATEGORIES[catId]) {
        V.showToast('Mazzo "' + V.CATEGORIES[catId].shortLabel + '" rimescolato!');
      }
    }

    var pick = available[Math.floor(Math.random() * available.length)];
    s.usedPoolIds[catId].push(pick.id);
    return Object.assign({}, pick, { instanceId: pick.id + '_' + Date.now() + '_' + Math.floor(Math.random() * 9999) });
  };

  V.getCategoryPoolStats = function (catId) {
    var pool = V.CHALLENGE_POOL[catId] || [];
    var used = (V.state && V.state.usedPoolIds && Array.isArray(V.state.usedPoolIds[catId]))
      ? V.state.usedPoolIds[catId].length
      : 0;
    return { total: pool.length, remaining: Math.max(0, pool.length - used) };
  };

  /* Validatore integrità + controllo anti-spoiler automatico */
  V.validateGameData = function () {
    var errors = [];
    if (!Array.isArray(V.WHEEL_SLICES) || V.WHEEL_SLICES.length !== 18) {
      errors.push('WHEEL_SLICES deve contenere 18 spicchi.');
    } else {
      for (var s = 0; s < V.WHEEL_SLICES.length; s++) {
        var cur = V.WHEEL_SLICES[s];
        var next = V.WHEEL_SLICES[(s + 1) % V.WHEEL_SLICES.length];
        if (!V.CATEGORIES[cur.category]) errors.push('Spicchio ' + cur.id + ' categoria invalida: ' + cur.category);
        if (cur.category === next.category) errors.push('Spicchi adiacenti con stessa categoria: ' + cur.id + ' e ' + next.id);
      }
    }

    Object.keys(V.POSTCARDS).forEach(function (pk) {
      if (!V.POSTCARDS[pk].curiosity) {
        errors.push('Cartolina priva di curiosity: ' + pk);
      }
    });

    var seenIds = {};
    Object.keys(V.CHALLENGE_POOL).forEach(function (catId) {
      var list = V.CHALLENGE_POOL[catId];
      if (!Array.isArray(list) || list.length === 0) {
        errors.push('Archivio vuoto per categoria: ' + catId);
        return;
      }
      list.forEach(function (ch) {
        if (!ch.id || seenIds[ch.id]) errors.push('ID sfida mancante o duplicato: ' + ch.id);
        seenIds[ch.id] = true;
        if (ch.key && !V.POSTCARDS[ch.key]) {
          errors.push('Sfida ' + ch.id + ' punta a cartolina inesistente: ' + ch.key);
        }
        if (ch.type === 'quiz' || ch.type === 'foto_storica') {
          if (!Array.isArray(ch.options) || ch.options.length !== 4) {
            errors.push('Sfida ' + ch.id + ' deve avere 4 opzioni');
          } else {
            var oks = ch.options.filter(function (o) { return o && o.ok === true; });
            if (oks.length !== 1) errors.push('Sfida ' + ch.id + ' deve avere 1 sola risposta corretta');
            else {
              var ans = String(oks[0].text || '').trim().toLowerCase();
              var q = String(ch.question || '').toLowerCase();
              if (ans.length >= 4 && q.indexOf(ans) !== -1) {
                errors.push('SPOILER in domanda ' + ch.id + ': contiene la risposta "' + oks[0].text + '"');
              }
            }
          }
        }
        if (ch.type === 'intruder') {
          if (!Array.isArray(ch.items) || ch.items.length !== 4 || ch.items.indexOf(ch.intruder) === -1) {
            errors.push('Sfida intruder invalida: ' + ch.id);
          }
        }
        if (ch.type === 'hangman') {
          if (!ch.word || !ch.hint) errors.push('Sfida hangman invalida: ' + ch.id);
          else {
            var w = ch.word.toLowerCase();
            if (w.length >= 4 && ch.hint.toLowerCase().indexOf(w) !== -1) {
              errors.push('SPOILER in indizio hangman ' + ch.id + ': contiene la parola "' + ch.word + '"');
            }
          }
        }
      });
    });

    return errors;
  };
})(window.Veglione = window.Veglione || {});

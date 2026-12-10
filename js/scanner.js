/* NordicCrypto — scanner.js v1
   "Scanner": one blockchain scanner used in three places — the client app (Explorer page), the admin panel (Scanner tab)
   and the agent desk (Scanner button). Search any address, transaction or block; the network is detected from the text.
   Full in-app view: Bitcoin, Litecoin (Esplora API), Ethereum + ERC-20 tokens (Blockscout), TRON + TRC-20 (Tronscan).
   Solana, BNB, XRP, Dogecoin, Bitcoin Cash, Cardano, TON are recognised and open in their official scanner.
   Read-only public data, fetched straight from the browser. Replaces btc-explorer.js. */
(function () {
  'use strict';
  if (window.NCScanner) return; window.__ncBx = 1;
  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var K = {
    title: ['Explorer', 'Udforsker', 'Selain', 'Explorador', 'Utforsker', 'Utforskare', 'Explorateur', 'Explorer'],
    sub: ['Follow Bitcoin transfers live: blocks, fees and every deposit.', 'Følg Bitcoin-overførsler live: blokke, gebyrer og alle indbetalinger.', 'Seuraa Bitcoin-siirtoja livenä: lohkot, kulut ja kaikki talletukset.', 'Sigue las transferencias de Bitcoin en vivo: bloques, comisiones y cada depósito.', 'Følg Bitcoin-overføringer live: blokker, gebyrer og alle innskudd.', 'Följ Bitcoin-överföringar live: block, avgifter och alla insättningar.', 'Suivez les transferts Bitcoin en direct : blocs, frais et chaque dépôt.', 'Bitcoin-Überweisungen live verfolgen: Blöcke, Gebühren und jede Einzahlung.'],
    ph: ['Search address, transaction, block…', 'Søg adresse, transaktion, blok…', 'Hae osoite, siirto, lohko…', 'Buscar dirección, transacción, bloque…', 'Søk adresse, transaksjon, blokk…', 'Sök adress, transaktion, block…', 'Rechercher adresse, transaction, bloc…', 'Adresse, Transaktion, Block suchen…'],
    search: ['Search', 'Søg', 'Hae', 'Buscar', 'Søk', 'Sök', 'Rechercher', 'Suchen'],
    height: ['Block height', 'Blokhøjde', 'Lohkokorkeus', 'Altura de bloque', 'Blokkhøyde', 'Blockhöjd', 'Hauteur de bloc', 'Blockhöhe'],
    fees: ['Fees (sat/vB)', 'Gebyrer (sat/vB)', 'Kulut (sat/vB)', 'Comisiones (sat/vB)', 'Gebyrer (sat/vB)', 'Avgifter (sat/vB)', 'Frais (sat/vB)', 'Gebühren (sat/vB)'],
    fast: ['Fast', 'Hurtig', 'Nopea', 'Rápida', 'Rask', 'Snabb', 'Rapide', 'Schnell'],
    med: ['Medium', 'Mellem', 'Keski', 'Media', 'Middels', 'Medel', 'Moyenne', 'Mittel'],
    low: ['Low', 'Lav', 'Matala', 'Baja', 'Lav', 'Låg', 'Faible', 'Niedrig'],
    mem: ['Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool'],
    unconf: ['unconfirmed', 'ubekræftede', 'vahvistamatonta', 'sin confirmar', 'ubekreftede', 'obekräftade', 'non confirmées', 'unbestätigt'],
    price: ['Bitcoin price', 'Bitcoin-kurs', 'Bitcoinin hinta', 'Precio de Bitcoin', 'Bitcoin-kurs', 'Bitcoin-kurs', 'Cours du Bitcoin', 'Bitcoin-Kurs'],
    blocks: ['Latest blocks', 'Seneste blokke', 'Uusimmat lohkot', 'Últimos bloques', 'Siste blokker', 'Senaste blocken', 'Derniers blocs', 'Neueste Blöcke'],
    recent: ['Recent transactions', 'Seneste transaktioner', 'Viimeisimmät siirrot', 'Transacciones recientes', 'Siste transaksjoner', 'Senaste transaktioner', 'Transactions récentes', 'Neueste Transaktionen'],
    mine: ['Your Bitcoin deposit address', 'Din Bitcoin-indbetalingsadresse', 'Bitcoin-talletusosoitteesi', 'Tu dirección de depósito Bitcoin', 'Din Bitcoin-innskuddsadresse', 'Din Bitcoin-insättningsadress', 'Votre adresse de dépôt Bitcoin', 'Ihre Bitcoin-Einzahlungsadresse'],
    nomine: ['No transfers to your address yet. They appear here within seconds of being sent.', 'Ingen overførsler til din adresse endnu. De vises her få sekunder efter afsendelse.', 'Osoitteeseesi ei ole vielä siirtoja. Ne näkyvät tässä sekunneissa lähetyksestä.', 'Aún no hay transferencias a tu dirección. Aparecen aquí a los pocos segundos de enviarse.', 'Ingen overføringer til adressen din ennå. De vises her sekunder etter at de er sendt.', 'Inga överföringar till din adress ännu. De visas här inom några sekunder efter att de skickats.', "Aucun transfert vers votre adresse pour l'instant. Ils apparaissent ici quelques secondes après l'envoi.", 'Noch keine Überweisungen an Ihre Adresse. Sie erscheinen hier wenige Sekunden nach dem Senden.'],
    viewall: ['View all', 'Vis alle', 'Näytä kaikki', 'Ver todo', 'Vis alle', 'Visa alla', 'Tout voir', 'Alle anzeigen'],
    addr: ['Address', 'Adresse', 'Osoite', 'Dirección', 'Adresse', 'Adress', 'Adresse', 'Adresse'],
    balance: ['Balance', 'Saldo', 'Saldo', 'Saldo', 'Saldo', 'Saldo', 'Solde', 'Guthaben'],
    recv: ['Total received', 'Modtaget i alt', 'Vastaanotettu yhteensä', 'Total recibido', 'Mottatt totalt', 'Totalt mottaget', 'Total reçu', 'Insgesamt erhalten'],
    sent: ['Total sent', 'Sendt i alt', 'Lähetetty yhteensä', 'Total enviado', 'Sendt totalt', 'Totalt skickat', 'Total envoyé', 'Insgesamt gesendet'],
    txs: ['Transactions', 'Transaktioner', 'Siirrot', 'Transacciones', 'Transaksjoner', 'Transaktioner', 'Transactions', 'Transaktionen'],
    more: ['Load more', 'Indlæs flere', 'Lataa lisää', 'Cargar más', 'Last inn flere', 'Ladda fler', 'Charger plus', 'Mehr laden'],
    pending: ['Unconfirmed', 'Ubekræftet', 'Vahvistamaton', 'Sin confirmar', 'Ubekreftet', 'Obekräftad', 'Non confirmée', 'Unbestätigt'],
    conf: ['Confirmed', 'Bekræftet', 'Vahvistettu', 'Confirmada', 'Bekreftet', 'Bekräftad', 'Confirmée', 'Bestätigt'],
    confs: ['confirmations', 'bekræftelser', 'vahvistusta', 'confirmaciones', 'bekreftelser', 'bekräftelser', 'confirmations', 'Bestätigungen'],
    waiting: ['Waiting for the next block. This usually takes about 10 minutes.', 'Venter på næste blok. Det tager normalt omkring 10 minutter.', 'Odotetaan seuraavaa lohkoa. Tämä kestää yleensä noin 10 minuuttia.', 'Esperando el siguiente bloque. Suele tardar unos 10 minutos.', 'Venter på neste blokk. Det tar vanligvis rundt 10 minutter.', 'Väntar på nästa block. Det tar vanligtvis cirka 10 minuter.', 'En attente du prochain bloc. Cela prend en général environ 10 minutes.', 'Warte auf den nächsten Block. Das dauert meist etwa 10 Minuten.'],
    safe: ['Fully confirmed. Your funds are final.', 'Fuldt bekræftet. Dine penge er endelige.', 'Täysin vahvistettu. Varasi ovat lopullisia.', 'Totalmente confirmada. Tus fondos son definitivos.', 'Fullt bekreftet. Pengene dine er endelige.', 'Helt bekräftad. Dina pengar är slutgiltiga.', 'Entièrement confirmée. Vos fonds sont définitifs.', 'Vollständig bestätigt. Ihr Guthaben ist endgültig.'],
    inn: ['Received', 'Modtaget', 'Vastaanotettu', 'Recibido', 'Mottatt', 'Mottaget', 'Reçu', 'Erhalten'],
    out: ['Sent', 'Sendt', 'Lähetetty', 'Enviado', 'Sendt', 'Skickat', 'Envoyé', 'Gesendet'],
    tx: ['Transaction', 'Transaktion', 'Siirto', 'Transacción', 'Transaksjon', 'Transaktion', 'Transaction', 'Transaktion'],
    status: ['Status', 'Status', 'Tila', 'Estado', 'Status', 'Status', 'Statut', 'Status'],
    time: ['Time', 'Tidspunkt', 'Aika', 'Hora', 'Tidspunkt', 'Tid', 'Heure', 'Zeit'],
    fee: ['Fee', 'Gebyr', 'Kulu', 'Comisión', 'Gebyr', 'Avgift', 'Frais', 'Gebühr'],
    rate: ['Fee rate', 'Gebyrsats', 'Kulutaso', 'Tasa', 'Gebyrsats', 'Avgiftssats', 'Taux de frais', 'Gebührensatz'],
    size: ['Size', 'Størrelse', 'Koko', 'Tamaño', 'Størrelse', 'Storlek', 'Taille', 'Größe'],
    inputs: ['Inputs', 'Inputs', 'Sisääntulot', 'Entradas', 'Inputs', 'Inputs', 'Entrées', 'Eingänge'],
    outputs: ['Outputs', 'Outputs', 'Ulostulot', 'Salidas', 'Outputs', 'Outputs', 'Sorties', 'Ausgänge'],
    coinbase: ['Coinbase (new coins)', 'Coinbase (nye mønter)', 'Coinbase (uudet kolikot)', 'Coinbase (monedas nuevas)', 'Coinbase (nye mynter)', 'Coinbase (nya mynt)', 'Coinbase (nouveaux bitcoins)', 'Coinbase (neue Coins)'],
    block: ['Block', 'Blok', 'Lohko', 'Bloque', 'Blokk', 'Block', 'Bloc', 'Block'],
    hash: ['Hash', 'Hash', 'Tiiviste', 'Hash', 'Hash', 'Hash', 'Hash', 'Hash'],
    miner: ['Miner', 'Miner', 'Kaivaja', 'Minero', 'Miner', 'Miner', 'Mineur', 'Miner'],
    totfees: ['Total fees', 'Gebyrer i alt', 'Kulut yhteensä', 'Comisiones totales', 'Gebyrer totalt', 'Avgifter totalt', 'Frais totaux', 'Gebühren gesamt'],
    back: ['Back', 'Tilbage', 'Takaisin', 'Atrás', 'Tilbake', 'Tillbaka', 'Retour', 'Zurück'],
    qr: ['QR code', 'QR-kode', 'QR-koodi', 'Código QR', 'QR-kode', 'QR-kod', 'QR code', 'QR-Code'],
    qrsave: ['Save image', 'Gem billede', 'Tallenna kuva', 'Guardar imagen', 'Lagre bilde', 'Spara bild', 'Enregistrer', 'Bild speichern'],
    qrhint: ['Scan with a wallet app to copy this address', 'Scan med en wallet-app for at kopiere adressen', 'Skannaa lompakkosovelluksella kopioidaksesi osoitteen', 'Escanea con una app de wallet para copiar la dirección', 'Skann med en lommebokapp for å kopiere adressen', 'Skanna med en plånboksapp för att kopiera adressen', "Scannez avec une app de wallet pour copier l'adresse", 'Mit einer Wallet-App scannen, um die Adresse zu kopieren'],
    copy: ['Copy', 'Kopiér', 'Kopioi', 'Copiar', 'Kopier', 'Kopiera', 'Copier', 'Kopieren'],
    copied: ['Copied', 'Kopieret', 'Kopioitu', 'Copiado', 'Kopiert', 'Kopierat', 'Copié', 'Kopiert'],
    none: ['Nothing found. Check the address, transaction id or block number.', 'Intet fundet. Tjek adressen, transaktions-id eller blokummer.', 'Ei löytynyt. Tarkista osoite, siirron tunnus tai lohkon numero.', 'No se encontró nada. Revisa la dirección, el id de transacción o el número de bloque.', 'Ingenting funnet. Sjekk adressen, transaksjons-ID eller blokknummer.', 'Inget hittades. Kontrollera adressen, transaktions-id eller blocknummer.', "Rien trouvé. Vérifiez l'adresse, l'identifiant de transaction ou le numéro de bloc.", 'Nichts gefunden. Prüfen Sie Adresse, Transaktions-ID oder Blocknummer.'],
    err: ['The block explorer is busy right now. Please try again in a moment.', 'Udforskeren er optaget lige nu. Prøv igen om et øjeblik.', 'Selain on juuri nyt kiireinen. Yritä hetken kuluttua uudelleen.', 'El explorador está ocupado ahora mismo. Inténtalo de nuevo en un momento.', 'Utforskeren er opptatt akkurat nå. Prøv igjen om et øyeblikk.', 'Utforskaren är upptagen just nu. Försök igen om en stund.', "L'explorateur est occupé pour le moment. Réessayez dans un instant.", 'Der Explorer ist gerade ausgelastet. Bitte gleich noch einmal versuchen.'],
    retry: ['Try again', 'Prøv igen', 'Yritä uudelleen', 'Reintentar', 'Prøv igjen', 'Försök igen', 'Réessayer', 'Erneut versuchen'],
    live: ['Live', 'Live', 'Live', 'En vivo', 'Live', 'Live', 'En direct', 'Live'],
    ext: ['Open on mempool.space', 'Åbn på mempool.space', 'Avaa mempool.spacessa', 'Abrir en mempool.space', 'Åpne på mempool.space', 'Öppna på mempool.space', 'Ouvrir sur mempool.space', 'Auf mempool.space öffnen'],
    onchain: ['Bitcoin network only. Ethereum and USDT transfers are shown in your transaction history.', 'Kun Bitcoin-netværket. Ethereum- og USDT-overførsler vises i din transaktionshistorik.', 'Vain Bitcoin-verkko. Ethereum- ja USDT-siirrot näkyvät tapahtumahistoriassasi.', 'Solo la red Bitcoin. Las transferencias de Ethereum y USDT aparecen en tu historial.', 'Bare Bitcoin-nettverket. Ethereum- og USDT-overføringer vises i transaksjonshistorikken din.', 'Endast Bitcoin-nätverket. Ethereum- och USDT-överföringar visas i din transaktionshistorik.', "Réseau Bitcoin uniquement. Les transferts Ethereum et USDT apparaissent dans votre historique.", 'Nur das Bitcoin-Netzwerk. Ethereum- und USDT-Überweisungen sehen Sie in Ihrem Verlauf.'],
    ago: ['ago', '', '', '', '', '', '', '']
  };

  /* ---- extra / overriding texts (title, subtitle, chains, EVM / TRON fields) ---- */
  var N = {
    title: ['Scanner', 'Scanner', 'Skanneri', 'Escáner', 'Skanner', 'Skanner', 'Scanner', 'Scanner'],
    sub: ['Blockchain scanner: look up any address, transaction or block.', 'Blockchain-scanner: slå en adresse, transaktion eller blok op.', 'Lohkoketjuskanneri: hae osoite, siirto tai lohko.', 'Escáner de blockchain: consulta cualquier dirección, transacción o bloque.', 'Blockchain-skanner: slå opp en adresse, transaksjon eller blokk.', 'Blockchain-skanner: slå upp en adress, transaktion eller block.', 'Scanner blockchain : consultez une adresse, une transaction ou un bloc.', 'Blockchain-Scanner: Adresse, Transaktion oder Block nachschlagen.'],
    ph: ['Address, transaction or block number…', 'Adresse, transaktion eller bloknummer…', 'Osoite, siirto tai lohkon numero…', 'Dirección, transacción o número de bloque…', 'Adresse, transaksjon eller blokknummer…', 'Adress, transaktion eller blocknummer…', 'Adresse, transaction ou numéro de bloc…', 'Adresse, Transaktion oder Blocknummer…'],
    auto: ['Auto', 'Auto', 'Auto', 'Auto', 'Auto', 'Auto', 'Auto', 'Auto'],
    autoh: ['The network is detected automatically from what you paste.', 'Netværket registreres automatisk ud fra det, du indsætter.', 'Verkko tunnistetaan automaattisesti liitetystä tekstistä.', 'La red se detecta automáticamente según lo que pegues.', 'Nettverket oppdages automatisk ut fra det du limer inn.', 'Nätverket identifieras automatiskt utifrån det du klistrar in.', 'Le réseau est détecté automatiquement selon ce que vous collez.', 'Das Netzwerk wird automatisch aus Ihrer Eingabe erkannt.'],
    paste: ['Paste', 'Indsæt', 'Liitä', 'Pegar', 'Lim inn', 'Klistra in', 'Coller', 'Einfügen'],
    clear: ['Clear', 'Ryd', 'Tyhjennä', 'Borrar', 'Tøm', 'Rensa', 'Effacer', 'Leeren'],
    pub: ['Public blockchain data · read only', 'Offentlige blockchain-data · kun læsning', 'Julkista lohkoketjudataa · vain luku', 'Datos públicos de blockchain · solo lectura', 'Offentlige blockchain-data · skrivebeskyttet', 'Offentlig blockchain-data · skrivskyddad', 'Données blockchain publiques · lecture seule', 'Öffentliche Blockchain-Daten · nur lesen'],
    mine2: ['Your deposit addresses', 'Dine indbetalingsadresser', 'Talletusosoitteesi', 'Tus direcciones de depósito', 'Dine innskuddsadresser', 'Dina insättningsadresser', 'Vos adresses de dépôt', 'Ihre Einzahlungsadressen'],
    mine2h: ['Tap an address to see every incoming transfer.', 'Tryk på en adresse for at se alle indgående overførsler.', 'Napauta osoitetta nähdäksesi kaikki saapuvat siirrot.', 'Toca una dirección para ver todas las transferencias entrantes.', 'Trykk på en adresse for å se alle innkommende overføringer.', 'Tryck på en adress för att se alla inkommande överföringar.', 'Touchez une adresse pour voir tous les transferts entrants.', 'Tippen Sie auf eine Adresse, um alle eingehenden Überweisungen zu sehen.'],
    gas: ['Gas price (Gwei)', 'Gaspris (Gwei)', 'Gas-hinta (Gwei)', 'Precio del gas (Gwei)', 'Gaspris (Gwei)', 'Gaspris (Gwei)', 'Prix du gas (Gwei)', 'Gaspreis (Gwei)'],
    ftime: ['Block time', 'Bloktid', 'Lohkon aika', 'Tiempo de bloque', 'Blokktid', 'Blocktid', 'Temps de bloc', 'Blockzeit'],
    totaltx: ['Total transactions', 'Transaktioner i alt', 'Siirrot yhteensä', 'Transacciones totales', 'Transaksjoner totalt', 'Transaktioner totalt', 'Transactions totales', 'Transaktionen gesamt'],
    from: ['From', 'Fra', 'Lähettäjä', 'De', 'Fra', 'Från', 'De', 'Von'],
    to: ['To', 'Til', 'Vastaanottaja', 'Para', 'Til', 'Till', 'À', 'An'],
    value: ['Value', 'Værdi', 'Arvo', 'Valor', 'Verdi', 'Värde', 'Valeur', 'Wert'],
    tokens: ['Tokens', 'Tokens', 'Tokenit', 'Tokens', 'Tokens', 'Tokens', 'Jetons', 'Token'],
    failed: ['Failed', 'Mislykket', 'Epäonnistui', 'Fallida', 'Mislyktes', 'Misslyckad', 'Échouée', 'Fehlgeschlagen'],
    success: ['Success', 'Gennemført', 'Onnistui', 'Correcta', 'Fullført', 'Genomförd', 'Réussie', 'Erfolgreich'],
    call: ['Contract call', 'Kontraktkald', 'Sopimuskutsu', 'Llamada a contrato', 'Kontraktkall', 'Kontraktsanrop', 'Appel de contrat', 'Vertragsaufruf'],
    network: ['Network', 'Netværk', 'Verkko', 'Red', 'Nettverk', 'Nätverk', 'Réseau', 'Netzwerk'],
    extn: ['Open in {x}', 'Åbn i {x}', 'Avaa: {x}', 'Abrir en {x}', 'Åpne i {x}', 'Öppna i {x}', 'Ouvrir dans {x}', 'In {x} öffnen'],
    link: ['This network opens in its official scanner. Full details are there.', 'Dette netværk åbnes i dets officielle scanner. Alle detaljer findes dér.', 'Tämä verkko avautuu sen virallisessa skannerissa. Kaikki tiedot ovat siellä.', 'Esta red se abre en su escáner oficial. Allí encontrarás todos los detalles.', 'Dette nettverket åpnes i sin offisielle skanner. Alle detaljer finnes der.', 'Det här nätverket öppnas i sin officiella skanner. Alla detaljer finns där.', 'Ce réseau s’ouvre dans son scanner officiel. Tous les détails s’y trouvent.', 'Dieses Netzwerk öffnet sich im offiziellen Scanner. Dort finden Sie alle Details.'],
    token: ['Token', 'Token', 'Token', 'Token', 'Token', 'Token', 'Jeton', 'Token'],
    selfx: ['Self', 'Egen', 'Oma', 'Propia', 'Egen', 'Egen', 'Propre', 'Eigen'],
    nodata: ['No transfers yet.', 'Ingen overførsler endnu.', 'Ei vielä siirtoja.', 'Aún no hay transferencias.', 'Ingen overføringer ennå.', 'Inga överföringar ännu.', 'Aucun transfert pour l’instant.', 'Noch keine Überweisungen.'],
    fin: ['Final', 'Endelig', 'Lopullinen', 'Definitiva', 'Endelig', 'Slutgiltig', 'Définitive', 'Endgültig'],
    mp: ['Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool', 'Mempool']
  };
  Object.keys(N).forEach(function (k) { K[k] = N[k]; });

  /* ---- networks ---- */
  var CH = {
    btc: { id: 'btc', n: 'Bitcoin', s: 'BTC', g: '₿', c: '#f7931a', c2: '#ffcf7a', k: 'esplora', api: ['https://mempool.space/api', 'https://blockstream.info/api'], web: 'https://mempool.space', wn: 'mempool.space', dec: 8, need: 6 },
    eth: { id: 'eth', n: 'Ethereum', s: 'ETH', g: 'Ξ', c: '#627eea', c2: '#b4c3ff', k: 'evm', api: ['https://eth.blockscout.com/api/v2'], web: 'https://eth.blockscout.com', wn: 'Blockscout', dec: 18, need: 12 },
    ltc: { id: 'ltc', n: 'Litecoin', s: 'LTC', g: 'Ł', c: '#5b8bd6', c2: '#c3d8ff', k: 'esplora', api: ['https://litecoinspace.org/api'], web: 'https://litecoinspace.org', wn: 'litecoinspace.org', dec: 8, need: 6 },
    trx: { id: 'trx', n: 'TRON', s: 'TRX', g: 'T', c: '#ef2f41', c2: '#ff9aa3', k: 'tron', api: ['https://apilist.tronscanapi.com/api'], web: 'https://tronscan.org/#', wn: 'Tronscan', dec: 6, need: 19 }
  };
  var LINK = {
    sol: { n: 'Solana', s: 'SOL', g: '◎', c: '#9945ff', web: 'https://solscan.io', wn: 'Solscan', a: '/account/', t: '/tx/' },
    bnb: { n: 'BNB Chain', s: 'BNB', g: 'B', c: '#f3ba2f', web: 'https://bscscan.com', wn: 'BscScan', a: '/address/', t: '/tx/' },
    xrp: { n: 'XRP Ledger', s: 'XRP', g: '✕', c: '#8a9bb5', web: 'https://xrpscan.com', wn: 'XRPSCAN', a: '/account/', t: '/tx/' },
    doge: { n: 'Dogecoin', s: 'DOGE', g: 'Ð', c: '#c2a633', web: 'https://blockchair.com/dogecoin', wn: 'Blockchair', a: '/address/', t: '/transaction/' },
    bch: { n: 'Bitcoin Cash', s: 'BCH', g: 'Ƀ', c: '#0ac18e', web: 'https://blockchair.com/bitcoin-cash', wn: 'Blockchair', a: '/address/', t: '/transaction/' },
    ada: { n: 'Cardano', s: 'ADA', g: '₳', c: '#3468d1', web: 'https://cardanoscan.io', wn: 'Cardanoscan', a: '/address/', t: '/transaction/' },
    ton: { n: 'TON', s: 'TON', g: '◇', c: '#0098ea', web: 'https://tonviewer.com', wn: 'Tonviewer', a: '/', t: '/transaction/' }
  };
  var CHIPS = ['btc', 'eth', 'ltc', 'trx'];
  var GOLD = '#d9b36c';

  /* ---- helpers ---- */
  function lang() { try { var l = window.NCI18N && window.NCI18N.lang; if (LG.indexOf(l) > -1) return l; var h = document.documentElement.getAttribute('lang'); return LG.indexOf(h) > -1 ? h : 'en'; } catch (e) { return 'en'; } }
  function T(k, x) { var a = K[k], s = a ? (a[LG.indexOf(lang())] || a[0]) : k; return x == null ? s : s.replace('{x}', x); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nf(n, d) { try { return Number(n).toLocaleString(lang(), { maximumFractionDigits: d == null ? 0 : d, minimumFractionDigits: 0 }); } catch (e) { return String(n); } }
  function short(s, a, b) { s = String(s || ''); a = a || 8; b = b || 6; return s.length > a + b + 3 ? s.slice(0, a) + '…' + s.slice(-b) : s; }
  function ago(ts) {
    var sec = Math.max(0, Math.round(Date.now() / 1000 - ts));
    try {
      var r = new Intl.RelativeTimeFormat(lang(), { numeric: 'auto', style: 'short' });
      if (sec < 60) return r.format(-sec, 'second'); if (sec < 3600) return r.format(-Math.round(sec / 60), 'minute');
      if (sec < 86400) return r.format(-Math.round(sec / 3600), 'hour'); return r.format(-Math.round(sec / 86400), 'day');
    } catch (e) { return Math.round(sec / 60) + ' min'; }
  }
  function when(ts) { try { return new Date(ts * 1000).toLocaleString(lang(), { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  /* integer string of smallest units -> decimal string (no float rounding) */
  function fu(v, dec, max) {
    var s = String(v == null ? '0' : v), neg = false;
    if (s.charAt(0) === '-') { neg = true; s = s.slice(1); }
    if (/e/i.test(s)) { s = String(Math.round(Number(s))); }
    s = s.replace(/[^0-9]/g, '') || '0';
    while (s.length <= dec) s = '0' + s;
    var i = s.slice(0, s.length - dec).replace(/^0+(?=\d)/, ''), f = s.slice(s.length - dec);
    if (max != null && f.length > max) f = f.slice(0, max);
    f = f.replace(/0+$/, '');
    return (neg ? '-' : '') + i + (f ? '.' + f : '');
  }
  function num(v, dec) { return parseFloat(fu(v, dec)) || 0; }
  /* ---- rates: ONE source, the same live feed as the rest of the site (worker multiPrices + rates).
     Never reads window.st (that holds a stale 68000 default in the admin panel).
     Falls back to the chain's own price feed. Display currency: USD or EUR, remembered. ---- */
  var PR = {}, RT = { usd: {}, eur: 0, ts: 0, ok: false, p: null };
  var CUR = (function () { try { return localStorage.getItem('nc_scan_cur') === 'EUR' ? 'EUR' : 'USD'; } catch (e) { return 'USD'; } })();
  function wurl() { return window.WORKER_URL || window.WORKER_LOGIN_URL || 'https://nordic-deposit-checker.otis-790.workers.dev'; }
  function jf(u, ms) { return Promise.race([fetch(u, { cache: 'no-store' }).then(function (r) { return r.json(); }), new Promise(function (_, rj) { setTimeout(function () { rj(new Error('t')); }, ms || 6000); })]).catch(function () { return null; }); }
  function loadRates(force) {
    if (RT.p && !force && Date.now() - RT.ts < 30000) return RT.p;
    RT.ts = Date.now();
    RT.p = Promise.all([jf(wurl() + '?action=multiPrices'), jf(wurl() + '?action=rates')]).then(function (r) {
      var m = r[0], f = r[1];
      if (m && m.ok && m.coins) m.coins.forEach(function (c) { var v = Number(c.usd); if (v > 0) RT.usd[String(c.symbol).toLowerCase()] = v; });
      if (f && f.rates && Number(f.rates.EUR) > 0) RT.eur = Number(f.rates.EUR);
      RT.ok = true; return RT;
    });
    return RT.p;
  }
  function money(x, d) { var e = CUR === 'EUR' && RT.eur > 0, v = e ? x * RT.eur : x; return (e ? '€' : '$') + nf(v, d != null ? d : (Math.abs(v) < 100 ? 2 : 0)); }
  function usd(x) { return (x && isFinite(x)) ? '≈ ' + money(x) : ''; }
  function px(p) { var e = CUR === 'EUR' && RT.eur > 0; return money(p, (e ? p * RT.eur : p) < 10 ? 3 : 0); }
  function price(c) { return RT.usd[c] || PR[c] || 0; }
  function clsErr(e) { return e && e.nf ? 'nf' : 'err'; }

  /* ---- network layer: parallel, cached, de-duplicated ---- */
  var memo = {}, inflight = {};
  function J(url, ttl) {
    var now = Date.now(), m = memo[url];
    if (m && now - m.t < (ttl == null ? 8000 : ttl)) return Promise.resolve(m.v);
    if (inflight[url]) return inflight[url];
    var p = fetch(url, { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) { var e = new Error('404'); e.nf = true; throw e; }
      if (!r.ok) throw new Error('http ' + r.status);
      return r.text();
    }).then(function (t) { try { return JSON.parse(t); } catch (e) { return t; } }).then(function (v) { memo[url] = { t: Date.now(), v: v }; delete inflight[url]; return v; }, function (e) { delete inflight[url]; throw e; });
    inflight[url] = p; return p;
  }
  function G(c, path, fb, ttl) {
    var hosts = CH[c].api.slice(0, fb ? 9 : 1), i = 0;
    function next(last) {
      if (i >= hosts.length) return Promise.reject(last || new Error('x'));
      return J(hosts[i++] + path, ttl).catch(function (e) { if (e && e.nf) throw e; return next(e); });
    }
    return next();
  }
  function qs(o) { var a = []; Object.keys(o || {}).forEach(function (k) { if (o[k] != null) a.push(encodeURIComponent(k) + '=' + encodeURIComponent(o[k])); }); return a.length ? '?' + a.join('&') : ''; }
  function loose(p) { return p.catch(function () { return null; }); }

  /* ---- query detection ---- */
  function detect(q, sel) {
    q = String(q || '').trim().replace(/^(bitcoin|litecoin|ethereum|tron|bitcoincash):(?=\S)/i, '').replace(/[?#].*$/, '').replace(/\s+/g, '');
    if (!q) return null;
    var m;
    if (/^\d{1,9}$/.test(q)) { var bc = (sel === 'eth' || sel === 'ltc') ? sel : 'btc'; return { t: 'blk', c: [bc], v: q }; }
    if (/^0x[0-9a-f]{64}$/i.test(q)) return { t: 'tx', c: ['eth'], v: q.toLowerCase() };
    if (/^0x[0-9a-f]{40}$/i.test(q)) return { t: 'addr', c: ['eth'], v: q };
    if (/^[0-9a-f]{64}$/i.test(q)) {
      var o = ['btc', 'ltc', 'trx'], low = q.toLowerCase();
      if (/^0{8}/.test(low)) return { t: 'blk', c: ['btc', 'ltc'], v: low };
      if (sel && o.indexOf(sel) > 0) { o.splice(o.indexOf(sel), 1); o.unshift(sel); }
      return { t: 'tx', c: o, v: low };
    }
    if (/^(bc1|tb1)[a-z0-9]{20,90}$/i.test(q) || /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(q)) return { t: 'addr', c: ['btc'], v: q };
    if (/^ltc1[a-z0-9]{20,90}$/i.test(q) || /^[LM][a-km-zA-HJ-NP-Z1-9]{26,33}$/.test(q)) return { t: 'addr', c: ['ltc'], v: q };
    if (/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(q)) return { t: 'addr', c: ['trx'], v: q };
    if (/^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(q)) return { t: 'addr', l: 'xrp', v: q };
    if (/^D[5-9A-HJ-NP-U][1-9A-HJ-NP-Za-km-z]{32}$/.test(q)) return { t: 'addr', l: 'doge', v: q };
    if ((m = /^(?:bitcoincash:)?([qp][a-z0-9]{41})$/i.exec(q))) return { t: 'addr', l: 'bch', v: m[1] };
    if (/^addr1[a-z0-9]{50,110}$/i.test(q)) return { t: 'addr', l: 'ada', v: q };
    if (/^(EQ|UQ)[A-Za-z0-9_-]{46}$/.test(q)) return { t: 'addr', l: 'ton', v: q };
    if (/^[1-9A-HJ-NP-Za-km-z]{86,90}$/.test(q)) return { t: 'tx', l: 'sol', v: q };
    if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(q)) return { t: 'addr', l: 'sol', v: q };
    return { t: 'none' };
  }

  var ICO = {
    back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>', qr: '<svg viewBox="0 0 24 24"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"/></svg>', copy: '<svg viewBox="0 0 24 24"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>',
    search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>', ext: '<svg viewBox="0 0 24 24"><path d="M14 3h7v7M10 14L21 3M21 14v5a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h5"/></svg>',
    in: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12l7 7 7-7"/></svg>', out: '<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>', self: '<svg viewBox="0 0 24 24"><path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>', cube: '<svg viewBox="0 0 24 24"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
    scan: '<svg viewBox="0 0 24 24"><path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2"/><path d="M7 12h10"/></svg>',
    paste: '<svg viewBox="0 0 24 24"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>',
    chk: '<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>', clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', warn: '<svg viewBox="0 0 24 24"><path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>'
  };

  /* ---- adapters: every network returns the same normalised shapes ----
     addr: { c, a, bal, balUsd, stats:[[label,value]], rows:[row], more, tokens:[{s,v}] }
     row : { id, c, dir:'in'|'out'|'self'|'call', amt, sym, ts, conf, need, st:'ok'|'pend'|'fail', usd }
     tx  : { c, id, st, ts, blk, conf, need, fee, feeUsd, from:[{a,v}], to:[{a,v}], kv:[[label,value]], tok:[...] }  */
  var AD = {};

  /* ===== Esplora (Bitcoin, Litecoin) ===== */
  AD.esplora = {
    tip: function (c) { return loose(G(c, '/blocks/tip/height', true, 15000)).then(function (h) { return Number(h) || 0; }); },
    rowOf: function (c, t, a, tip) {
      var o = 0, i = 0, X = CH[c];
      (t.vout || []).forEach(function (v) { if (v.scriptpubkey_address === a) o += v.value; });
      (t.vin || []).forEach(function (v) { if (v.prevout && v.prevout.scriptpubkey_address === a) i += v.prevout.value; });
      var d = o - i, ok = t.status && t.status.confirmed;
      return { id: t.txid, c: c, dir: d > 0 ? 'in' : d < 0 ? 'out' : 'self', amt: fu(Math.abs(d), X.dec), sym: X.s, usd: usd(Math.abs(d) / 1e8 * price(c)), ts: ok ? t.status.block_time : 0, conf: ok ? Math.max(1, tip - t.status.block_height + 1) : 0, need: X.need, st: ok ? 'ok' : 'pend' };
    },
    addr: function (c, a) {
      var X = CH[c], p = encodeURIComponent(a), me = this;
      return Promise.all([G(c, '/address/' + p, true, 6000), G(c, '/address/' + p + '/txs', true, 6000), me.tip(c), me.price(c)]).then(function (r) {
        var info = r[0], txs = r[1] || [], tip = r[2], cs = info.chain_stats || {}, ms = info.mempool_stats || {};
        var bal = (cs.funded_txo_sum - cs.spent_txo_sum) + ((ms.funded_txo_sum || 0) - (ms.spent_txo_sum || 0));
        var conf = txs.filter(function (t) { return t.status && t.status.confirmed; });
        return { c: c, a: a, bal: fu(bal, X.dec), sym: X.s, balUsd: usd(bal / 1e8 * price(c)),
          stats: [[T('recv'), fu(cs.funded_txo_sum, X.dec) + ' ' + X.s], [T('sent'), fu(cs.spent_txo_sum, X.dec) + ' ' + X.s], [T('txs'), nf((cs.tx_count || 0) + (ms.tx_count || 0))]],
          rows: txs.map(function (t) { return me.rowOf(c, t, a, tip); }), more: conf.length >= 25 ? { last: conf[conf.length - 1].txid } : null, tip: tip };
      });
    },
    moreAddr: function (c, a, cur) {
      var me = this;
      return Promise.all([G(c, '/address/' + encodeURIComponent(a) + '/txs/chain/' + cur.last, true, 6000), me.tip(c)]).then(function (r) {
        var t = r[0] || []; return { rows: t.map(function (x) { return me.rowOf(c, x, a, r[1]); }), more: t.length >= 25 ? { last: t[t.length - 1].txid } : null };
      });
    },
    price: function (c) { return loadRates().then(function () { if (price(c) && RT.eur) return; return loose(G(c, '/v1/prices', false, 60000)).then(function (p) { if (p && p.USD) { if (!price(c)) PR[c] = Number(p.USD); if (!RT.eur && p.EUR) RT.eur = Number(p.EUR) / Number(p.USD); } }); }); },
    tx: function (c, id) {
      var X = CH[c], me = this;
      return Promise.all([G(c, '/tx/' + id, true, 6000), me.tip(c), me.price(c)]).then(function (r) {
        var t = r[0], tip = r[1], ok = t.status && t.status.confirmed, vin = t.vin || [], vout = t.vout || [], pr = price(c);
        var tot = vout.reduce(function (s, v) { return s + (v.value || 0); }, 0);
        return { c: c, id: t.txid, st: ok ? 'ok' : 'pend', ts: ok ? t.status.block_time : 0, blk: ok ? t.status.block_height : null, blkHash: ok ? t.status.block_hash : null, conf: ok ? Math.max(1, tip - t.status.block_height + 1) : 0, need: X.need,
          fee: fu(t.fee || 0, X.dec) + ' ' + X.s, feeUsd: usd((t.fee || 0) / 1e8 * pr), total: fu(tot, X.dec) + ' ' + X.s, totalUsd: usd(tot / 1e8 * pr),
          from: vin.map(function (v) { return v.is_coinbase ? { a: '', v: T('coinbase') } : { a: v.prevout ? v.prevout.scriptpubkey_address || '' : '', v: v.prevout ? fu(v.prevout.value, X.dec) + ' ' + X.s : '' }; }),
          to: vout.map(function (v) { return { a: v.scriptpubkey_address || '', v: fu(v.value, X.dec) + ' ' + X.s, raw: !v.scriptpubkey_address }; }),
          kv: [[T('size'), nf(t.size || 0) + ' B'], [T('rate'), t.weight ? nf((t.fee || 0) / (t.weight / 4), 1) + ' sat/vB' : '—']] };
      });
    },
    blk: function (c, q) {
      var X = CH[c], p = /^\d+$/.test(q) ? G(c, '/block-height/' + q, true, 30000).then(function (h) { return String(h).trim(); }) : Promise.resolve(q);
      return p.then(function (h) { return Promise.all([G(c, '/block/' + h, true, 30000), G(c, '/block/' + h + '/txs', true, 30000), this.tip(c)]); }.bind(this)).then(function (r) {
        var b = r[0], tx = r[1] || [], tip = r[2];
        return { c: c, id: b.id, h: b.height, ts: b.timestamp, conf: Math.max(1, tip - b.height + 1),
          kv: [[T('height'), nf(b.height)], [T('time'), when(b.timestamp)], [T('txs'), nf(b.tx_count)], [T('size'), nf(b.size / 1000, 1) + ' kB'], [T('hash'), b.id, 'copy']].concat(b.extras && b.extras.pool ? [[T('miner'), b.extras.pool.name]] : []),
          rows: tx.map(function (t) { var tot = (t.vout || []).reduce(function (s, v) { return s + (v.value || 0); }, 0); return { id: t.txid, c: c, dir: 'blk', amt: fu(tot, X.dec), sym: X.s, ts: b.timestamp, conf: 1, need: 1, st: 'ok', usd: '' }; }) };
      }, function (e) { throw e; });
    },
    home: function (c) {
      var me = this, X = CH[c];
      return Promise.all([me.tip(c), loose(G(c, '/v1/blocks', false, 10000)), loose(G(c, '/v1/fees/recommended', false, 10000)), loose(G(c, '/mempool', false, 10000)), me.price(c)]).then(function (r) {
        var bl = (r[1] || []).slice(0, 10).map(function (b) { return { h: b.height, id: b.id, ts: b.timestamp, n: b.tx_count, kv: b.extras && b.extras.pool ? b.extras.pool.name : '', fee: b.extras && b.extras.medianFee != null ? Math.round(b.extras.medianFee) + ' sat/vB' : '', fill: b.weight ? Math.min(100, Math.round(b.weight / 40000)) : 0 }; });
        var f = r[2], m = r[3], pr = price(c);
        return { c: c, tip: r[0], blocks: bl, price: pr ? px(pr) : '',
          stats: [[T('height'), r[0] ? nf(r[0]) : '—'], [T('mem'), m ? nf(m.count) : '—', m ? T('unconf') : '']],
          fees: f ? [[T('fast'), f.fastestFee, 'f1'], [T('med'), f.halfHourFee, 'f2'], [T('low'), f.economyFee || f.hourFee, 'f3']] : null, feeUnit: 'sat/vB' };
      });
    }
  };

  /* ===== EVM (Ethereum + ERC-20 via Blockscout v2) ===== */
  function evmHash(o) { return o ? (typeof o === 'string' ? o : o.hash || '') : ''; }
  function evmTs(s) { var t = Date.parse(s); return t ? Math.round(t / 1000) : 0; }
  AD.evm = {
    price: function (a) { var v = Number(a && a.exchange_rate); if (v) PR.eth = v; },
    rows: function (a, d, tt, np) {
      var X = CH.eth, lo = a.toLowerCase(), out = [], tokH = {};
      (tt && tt.items || []).forEach(function (t) {
        var h = t.transaction_hash || t.tx_hash || '', tk = t.token || {}, dec = Number(tk.decimals || (t.total && t.total.decimals) || 0), v = t.total && t.total.value != null ? t.total.value : '0';
        var f = evmHash(t.from).toLowerCase(), to = evmHash(t.to).toLowerCase(); tokH[h] = 1;
        var amt = tk.type === 'ERC-721' || tk.type === 'ERC-1155' ? '#' + (t.total && t.total.token_id || '') : fu(v, dec, 8);
        var xr = Number(tk.exchange_rate) || 0;
        out.push({ id: h, c: 'eth', dir: f === lo && to === lo ? 'self' : to === lo ? 'in' : 'out', amt: amt, sym: tk.symbol || tk.name || 'Token', ts: evmTs(t.timestamp), conf: 0, need: 0, st: 'ok', usd: xr ? usd(num(v, dec) * xr) : '', tok: 1 });
      });
      (d && d.items || []).forEach(function (t) {
        var v = t.value || '0', f = evmHash(t.from).toLowerCase(), to = evmHash(t.to).toLowerCase();
        if (v === '0' && tokH[t.hash]) return;
        var st = t.status === 'error' || t.result && t.result !== 'success' && t.status !== 'ok' && t.status ? 'fail' : (t.block_number == null && t.block == null ? 'pend' : 'ok');
        var call = v === '0';
        out.push({ id: t.hash, c: 'eth', dir: call ? 'call' : f === lo && to === lo ? 'self' : to === lo ? 'in' : 'out', amt: call ? (t.method || T('call')) : fu(v, 18, 8), sym: call ? '' : 'ETH', ts: evmTs(t.timestamp), conf: Number(t.confirmations) || 0, need: X.need, st: st, usd: call ? '' : usd(num(v, 18) * (price('eth') || 0)) });
      });
      out.sort(function (a, b) { return b.ts - a.ts; });
      return out;
    },
    addr: function (c, a) {
      var me = this, p = '/addresses/' + a;
      return Promise.all([G(c, p, false, 6000), loose(G(c, p + '/counters', false, 10000)), G(c, p + '/transactions', false, 6000), loose(G(c, p + '/token-transfers', false, 6000)), loose(G(c, p + '/token-balances', false, 10000))]).then(function (r) {
        var info = r[0] || {}; me.price(info);
        var rows = me.rows(a, r[2], r[3]), np1 = r[2] && r[2].next_page_params, np2 = r[3] && r[3].next_page_params, ct = r[1] || {}, pr = price('eth');
        var toks = (r[4] || []).filter(function (t) { return t.token && (!t.token.type || t.token.type === 'ERC-20') && t.value && t.value !== '0'; }).map(function (t) { var dec = Number(t.token.decimals || 0), xr = Number(t.token.exchange_rate) || 0; return { s: t.token.symbol || t.token.name || '?', v: fu(t.value, dec, 6), usd: xr ? num(t.value, dec) * xr : 0 }; }).sort(function (a, b) { return b.usd - a.usd; });
        return { c: c, a: a, bal: fu(info.coin_balance || '0', 18, 8), sym: 'ETH', balUsd: usd(num(info.coin_balance || '0', 18) * pr), contract: !!info.is_contract,
          stats: [[T('txs'), ct.transactions_count != null ? nf(ct.transactions_count) : '—'], [T('tokens'), ct.token_transfers_count != null ? nf(ct.token_transfers_count) : '—']],
          tokens: toks.slice(0, 8), rows: rows, more: (np1 || np2) ? { a: np1, b: np2 } : null };
      });
    },
    moreAddr: function (c, a, cur) {
      var me = this, p = '/addresses/' + a;
      return Promise.all([cur.a ? G(c, p + '/transactions' + qs(cur.a), false, 6000) : Promise.resolve(null), cur.b ? loose(G(c, p + '/token-transfers' + qs(cur.b), false, 6000)) : Promise.resolve(null)]).then(function (r) {
        var np1 = r[0] && r[0].next_page_params, np2 = r[1] && r[1].next_page_params;
        return { rows: me.rows(a, r[0], r[1]), more: (np1 || np2) ? { a: np1, b: np2 } : null };
      });
    },
    tx: function (c, id) {
      var X = CH.eth;
      return Promise.all([G(c, '/transactions/' + id, false, 6000), loose(G(c, '/transactions/' + id + '/token-transfers', false, 6000))]).then(function (r) {
        var t = r[0], tt = (r[1] && r[1].items) || [], pr = price('eth') || Number(t.exchange_rate) || 0, blk = t.block_number != null ? t.block_number : t.block;
        var st = t.status === 'error' || (t.result && t.result !== 'success' && t.status !== 'ok') ? 'fail' : (blk == null ? 'pend' : 'ok');
        var fee = t.fee && t.fee.value != null ? t.fee.value : '0';
        return { c: c, id: t.hash, st: st, ts: evmTs(t.timestamp), blk: blk, conf: Number(t.confirmations) || 0, need: X.need, fee: fu(fee, 18, 8) + ' ETH', feeUsd: usd(num(fee, 18) * pr),
          total: fu(t.value || '0', 18, 10) + ' ETH', totalUsd: usd(num(t.value || '0', 18) * pr),
          from: [{ a: evmHash(t.from), v: '' }], to: [{ a: evmHash(t.to) || evmHash(t.created_contract), v: fu(t.value || '0', 18, 10) + ' ETH' }],
          kv: [[T('rate'), t.gas_price ? fu(t.gas_price, 9, 2) + ' Gwei' : '—'], ['Gas', t.gas_used ? nf(t.gas_used) + (t.gas_limit ? ' / ' + nf(t.gas_limit) : '') : '—']].concat(t.method ? [[T('call'), t.method]] : []),
          tok: tt.map(function (x) { var tk = x.token || {}, dec = Number(tk.decimals || (x.total && x.total.decimals) || 0); return { f: evmHash(x.from), t: evmHash(x.to), v: fu(x.total && x.total.value || '0', dec, 8), s: tk.symbol || tk.name || 'Token' }; }) };
      });
    },
    blk: function (c, q) {
      return Promise.all([G(c, '/blocks/' + q, false, 30000), loose(G(c, '/blocks/' + q + '/transactions', false, 30000))]).then(function (r) {
        var b = r[0], tx = (r[1] && r[1].items) || [], n = b.transactions_count != null ? b.transactions_count : b.tx_count;
        return { c: c, id: b.hash, h: b.height, ts: evmTs(b.timestamp), conf: 0,
          kv: [[T('height'), nf(b.height)], [T('time'), when(evmTs(b.timestamp))], [T('txs'), n != null ? nf(n) : '—'], ['Gas', b.gas_used ? nf(b.gas_used) : '—'], [T('hash'), b.hash, 'copy']].concat(b.miner ? [[T('miner'), evmHash(b.miner), 'addr']] : []),
          rows: tx.map(function (t) { var v = t.value || '0'; return { id: t.hash, c: c, dir: 'blk', amt: fu(v, 18, 8), sym: 'ETH', ts: evmTs(t.timestamp), conf: 1, need: 1, st: t.status === 'error' ? 'fail' : 'ok', usd: '' }; }) };
      });
    },
    home: function (c) {
      var me = this;
      return Promise.all([loose(G(c, '/stats', false, 10000)), loose(G(c, '/blocks?type=block', false, 10000))]).then(function (r) {
        var s = r[0] || {}, bl = ((r[1] && r[1].items) || []).slice(0, 10), gp = s.gas_prices || {}; if (s.coin_price) PR.eth = Number(s.coin_price);
        var pr = price('eth');
        return { c: c, tip: bl[0] ? bl[0].height : 0, price: pr ? px(pr) : '',
          blocks: bl.map(function (b) { var n = b.transactions_count != null ? b.transactions_count : b.tx_count; return { h: b.height, id: b.hash, ts: evmTs(b.timestamp), n: n, kv: b.miner ? short(evmHash(b.miner), 6, 4) : '', fee: b.base_fee_per_gas ? fu(b.base_fee_per_gas, 9, 1) + ' Gwei' : '', fill: b.gas_used_percentage != null ? Math.min(100, Math.round(Number(b.gas_used_percentage))) : (b.gas_used && b.gas_limit ? Math.round(b.gas_used / b.gas_limit * 100) : 0) }; }),
          stats: [[T('height'), bl[0] ? nf(bl[0].height) : '—'], [T('ftime'), s.average_block_time ? nf(s.average_block_time / 1000, 1) + ' s' : '—'], [T('totaltx'), s.total_transactions ? nf(s.total_transactions) : '—']],
          fees: gp.average != null ? [[T('fast'), Math.round(gp.fast * 10) / 10, 'f1'], [T('med'), Math.round(gp.average * 10) / 10, 'f2'], [T('low'), Math.round(gp.slow * 10) / 10, 'f3']] : null, feeUnit: 'Gwei' };
      });
    }
  };

  /* ===== TRON (TRX + TRC-20 via Tronscan) ===== */
  AD.tron = {
    rows: function (a, d, tt) {
      var out = [], tokH = {}, X = CH.trx;
      (tt && tt.token_transfers || []).forEach(function (t) {
        var h = t.transaction_id || t.hash || '', ti = t.tokenInfo || {}, dec = Number(ti.tokenDecimal != null ? ti.tokenDecimal : t.decimals || 0), v = t.quant != null ? t.quant : t.amount_str || '0';
        tokH[h] = 1;
        out.push({ id: h, c: 'trx', dir: t.from_address === a && t.to_address === a ? 'self' : t.to_address === a ? 'in' : 'out', amt: fu(v, dec, 6), sym: ti.tokenAbbr || ti.symbol || 'TRC20', ts: Math.round((t.block_ts || t.timestamp || 0) / 1000), conf: 0, need: 0, st: t.confirmed === false ? 'pend' : (t.finalResult && t.finalResult !== 'SUCCESS' ? 'fail' : 'ok'), usd: /^(USDT|USDC|TUSD|USDD)$/i.test(ti.tokenAbbr || '') ? usd(num(v, dec)) : '', tok: 1 });
      });
      (d && d.data || []).forEach(function (t) {
        var am = t.contractData && t.contractData.amount != null ? t.contractData.amount : (t.amount != null ? t.amount : 0);
        if (!Number(am) && tokH[t.hash]) return;
        var ret = t.contractRet || t.result, call = !Number(am), st = t.confirmed === false ? 'pend' : (ret && ret !== 'SUCCESS' ? 'fail' : 'ok');
        out.push({ id: t.hash, c: 'trx', dir: call ? 'call' : t.ownerAddress === a && t.toAddress === a ? 'self' : t.toAddress === a ? 'in' : 'out', amt: call ? T('call') : fu(am, 6, 6), sym: call ? '' : 'TRX', ts: Math.round((t.timestamp || 0) / 1000), conf: 0, need: 0, st: st, usd: call ? '' : usd(num(am, 6) * (price('trx') || 0)) });
      });
      out.sort(function (a, b) { return b.ts - a.ts; });
      return out;
    },
    addr: function (c, a) {
      var me = this, e = encodeURIComponent(a);
      return Promise.all([G(c, '/accountv2?address=' + e, false, 6000), G(c, '/transaction?address=' + e + '&limit=20&start=0&sort=-timestamp', false, 6000), loose(G(c, '/token_trc20/transfers?relatedAddress=' + e + '&limit=20&start=0&sort=-timestamp', false, 6000)), me.price()]).then(function (r) {
        var i = r[0] || {}; if (!i.address && !i.balance && i.balance !== 0 && !(r[1] && r[1].data && r[1].data.length) && !(r[2] && r[2].token_transfers && r[2].token_transfers.length)) { var er = new Error('404'); er.nf = true; throw er; }
        var rows = me.rows(a, r[1], r[2]), tl = (i.withPriceTokens || i.trc20token_balances || []);
        var toks = tl.filter(function (t) { return (t.tokenType === 'trc20' || t.tokenType == null || t.tokenType === 'TRC20') && Number(t.balance) > 0 && (t.tokenAbbr || t.tokenName) && t.tokenAbbr !== 'trx'; }).map(function (t) { var dec = Number(t.tokenDecimal || 0), px = Number(t.tokenPriceInUsd) || 0; return { s: t.tokenAbbr || t.tokenName, v: fu(t.balance, dec, 6), usd: px ? num(t.balance, dec) * px : 0 }; }).sort(function (x, y) { return y.usd - x.usd; });
        var more = (r[1] && (r[1].data || []).length >= 20) || (r[2] && (r[2].token_transfers || []).length >= 20);
        return { c: c, a: a, bal: fu(i.balance || 0, 6, 6), sym: 'TRX', balUsd: usd(num(i.balance || 0, 6) * (price('trx') || 0)),
          stats: [[T('txs'), i.totalTransactionCount != null ? nf(i.totalTransactionCount) : '—'], [T('recv'), i.transactions_in != null ? nf(i.transactions_in) : '—'], [T('sent'), i.transactions_out != null ? nf(i.transactions_out) : '—']],
          tokens: toks.slice(0, 8), rows: rows, more: more ? { s: 20 } : null };
      });
    },
    moreAddr: function (c, a, cur) {
      var me = this, e = encodeURIComponent(a);
      return Promise.all([loose(G(c, '/transaction?address=' + e + '&limit=20&start=' + cur.s + '&sort=-timestamp', false, 6000)), loose(G(c, '/token_trc20/transfers?relatedAddress=' + e + '&limit=20&start=' + cur.s + '&sort=-timestamp', false, 6000))]).then(function (r) {
        var more = (r[0] && (r[0].data || []).length >= 20) || (r[1] && (r[1].token_transfers || []).length >= 20);
        return { rows: me.rows(a, r[0], r[1]), more: more ? { s: cur.s + 20 } : null };
      });
    },
    price: function () { if (price('trx')) return loadRates(); return loose(G('trx', '/token/price?token=trx', false, 60000)).then(function (p) { var v = p && (p.priceInUsd || p.price_in_usd || p.usd || p.price); if (Number(v)) PR.trx = Number(v); }); },
    tx: function (c, id) {
      var me = this;
      return Promise.all([G(c, '/transaction-info?hash=' + encodeURIComponent(id), false, 6000), me.price()]).then(function (r) {
        var t = r[0] || {}; if (!t.hash) { var er = new Error('404'); er.nf = true; throw er; }
        var cd = t.contractData || {}, pr = price('trx') || 0, cost = t.cost || {}, fee = Number(cost.net_fee || 0) + Number(cost.energy_fee || 0) + Number(cost.fee || 0);
        var tt = t.trc20TransferInfo || [], ret = t.contractRet || (t.contract_ret), am = cd.amount != null ? cd.amount : 0;
        var st = t.confirmed === false ? 'pend' : (ret && ret !== 'SUCCESS' ? 'fail' : 'ok');
        return { c: c, id: t.hash, st: st, ts: Math.round((t.timestamp || 0) / 1000), blk: t.block, conf: t.confirmations != null ? Number(t.confirmations) : (st === 'ok' ? CH.trx.need : 0), need: CH.trx.need,
          fee: fu(fee, 6, 6) + ' TRX', feeUsd: usd(fee / 1e6 * pr), total: fu(am, 6, 6) + ' TRX', totalUsd: usd(num(am, 6) * pr),
          from: [{ a: t.ownerAddress || cd.owner_address || '', v: '' }], to: [{ a: t.toAddress || cd.to_address || cd.contract_address || '', v: fu(am, 6, 6) + ' TRX' }],
          kv: [[T('call'), t.contractType != null ? String(t.contractType) : '—']],
          tok: tt.map(function (x) { return { f: x.from_address, t: x.to_address, v: fu(x.amount_str || x.amount || '0', Number(x.decimals || 0), 6), s: x.symbol || x.name || 'TRC20' }; }) };
      });
    },
    blk: function () { var e = new Error('404'); e.nf = true; return Promise.reject(e); },
    home: function (c) {
      return this.price().then(function () { var pr = price('trx'); return { c: c, tip: 0, price: pr ? px(pr) : '', blocks: [], stats: [], fees: null, tronNote: 1 }; });
    }
  };
  function AF(c) { return AD[CH[c].k]; }

  /* ---- styles (scoped to .nsc, themes via html[data-theme]) ---- */
  var CSS =
    '.nsc{--bg:#0c0d12;--c:rgba(255,255,255,.045);--c2:rgba(255,255,255,.075);--b:rgba(217,179,108,.16);--t:#f6f1e6;--m:#a39d8e;--au:#d9b36c;--au2:#f6e2b1;--ac:#d9b36c;--ac2:#f6e2b1;--g:#38d98a;--o:#ffb454;--r:#ff6b78;--sh:0 18px 50px rgba(0,0,0,.35);position:relative;max-width:1120px;margin:0 auto;color:var(--t);font-size:14px;line-height:1.45;padding-bottom:40px;-webkit-text-size-adjust:100%}' +
    '.nsc.lt{--c:#fff;--c2:#f6f1e4;--b:rgba(150,110,40,.2);--t:#201a0d;--m:#6f6753;--au:#9b7424;--au2:#c79a3c;--ac:#9b7424;--ac2:#c79a3c;--g:#0f9d5a;--o:#b86f00;--r:#d6213a;--sh:0 14px 40px rgba(90,70,20,.12)}' +
    '.nsc{font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,system-ui,sans-serif}.nsc [hidden]{display:none!important}.nsc *{box-sizing:border-box}.nsc svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:0 0 auto}.nsc button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
    '.nsc .hd{position:relative;overflow:hidden;border-radius:24px;padding:26px 24px 22px;margin:0 0 16px;background:radial-gradient(120% 140% at 0% 0%,color-mix(in srgb,var(--ac) 22%,transparent),transparent 60%),radial-gradient(90% 120% at 100% 0%,rgba(217,179,108,.14),transparent 55%),var(--c);border:1px solid var(--b);box-shadow:var(--sh)}' +
    '.nsc .hd:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.07) 50%,transparent 60%);transform:translateX(-100%);animation:nscSh 6s ease-in-out infinite;pointer-events:none}@keyframes nscSh{0%,60%{transform:translateX(-100%)}100%{transform:translateX(100%)}}' +
    '.nsc h1{margin:0;display:flex;align-items:center;gap:12px;font-size:30px;letter-spacing:-.025em;font-weight:800}.nsc h1 i{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;color:#1b1405;background:linear-gradient(135deg,var(--au2),var(--au));box-shadow:0 8px 24px rgba(217,179,108,.35)}.nsc h1 i svg{width:23px;height:23px}' +
    '.nsc h1 span{background:linear-gradient(90deg,var(--au2),var(--au));-webkit-background-clip:text;background-clip:text;color:transparent}.nsc .tag{display:inline-flex;align-items:center;gap:6px;margin-left:auto;font-size:11.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--g);background:rgba(56,217,138,.12);border:1px solid rgba(56,217,138,.25);padding:5px 11px;border-radius:99px}.nsc .tag:before{content:"";width:7px;height:7px;border-radius:50%;background:var(--g);animation:nscP 2s infinite}@keyframes nscP{50%{opacity:.35}}' +
    '.nsc .sub{margin:8px 0 16px;color:var(--m);max-width:620px}' +
    '.nsc .sb{display:flex;gap:8px;position:relative}.nsc .sb label{flex:1;min-width:0;display:flex;align-items:center;gap:10px;height:54px;padding:0 8px 0 16px;border-radius:16px;background:rgba(0,0,0,.18);border:1px solid var(--b);color:var(--m);transition:.2s}.nsc.lt .sb label{background:#fff}.nsc .sb label:focus-within{border-color:var(--ac);box-shadow:0 0 0 4px color-mix(in srgb,var(--ac) 22%,transparent)}' +
    '.nsc .sb input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;color:var(--t);font:15px inherit;font-family:inherit}.nsc .sb input::placeholder{color:var(--m)}.nsc .sb .mini{width:38px;height:38px;border-radius:11px;border:0;background:transparent;color:var(--m);display:grid;place-items:center}.nsc .sb .mini:hover{background:var(--c2);color:var(--t)}' +
    '.nsc .go{height:54px;padding:0 24px;border:0;border-radius:16px;font-weight:800;color:#1b1405;background:linear-gradient(135deg,var(--au2),var(--au));box-shadow:0 10px 26px rgba(217,179,108,.32);transition:transform .15s}.nsc .go:active{transform:scale(.97)}' +
    '.nsc .chips{display:flex;gap:8px;margin-top:14px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}.nsc .chips::-webkit-scrollbar{display:none}' +
    '.nsc .qrm{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,7,12,.72);backdrop-filter:blur(8px)}.nsc .qrb{position:relative;width:100%;max-width:340px;border-radius:24px;padding:22px 20px;text-align:center;background:var(--c);border:1px solid var(--b);box-shadow:0 30px 80px rgba(0,0,0,.55);animation:qrIn .3s cubic-bezier(.2,1.1,.3,1) both}@keyframes qrIn{from{opacity:0;transform:translateY(12px) scale(.96)}}' +
    '.nsc .qrx{position:absolute;top:10px;right:10px;width:32px;height:32px;border-radius:50%;border:1px solid var(--b);background:rgba(255,255,255,.06);color:var(--m);cursor:pointer}.nsc .qrh{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:14px;font-size:16px}' +
    '.nsc .qrc{display:inline-block;padding:10px;border-radius:18px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.35)}.nsc .qrc canvas{display:block;width:216px;height:216px;border-radius:10px}.nsc .qra{margin:14px 0 4px;font:600 12px ui-monospace,monospace;overflow-wrap:anywhere;color:var(--t)}.nsc .qrt{font-size:11.5px;color:var(--m);margin-bottom:14px}.nsc .qrf{display:flex;gap:8px;justify-content:center}' +
    '.nsc .cu{display:inline-flex;margin-left:10px;padding:3px;border-radius:99px;border:1px solid var(--b);background:rgba(0,0,0,.18);flex:0 0 auto}.nsc.lt .cu{background:#fff}.nsc .cu button{border:0;background:transparent;color:var(--m);font-weight:800;font-size:11.5px;font-family:inherit;letter-spacing:.04em;padding:6px 11px;border-radius:99px;cursor:pointer;transition:.18s}.nsc .cu button.on{background:linear-gradient(135deg,var(--au2),var(--au));color:#1a1405}' +
    '.nsc .chip{flex:0 0 auto;display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px 0 6px;border-radius:99px;border:1px solid var(--b);background:var(--c);font-weight:700;font-size:13px;transition:.18s}.nsc .chip:hover{background:var(--c2)}.nsc .chip i{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:800;color:#fff;background:var(--k,var(--au))}.nsc .chip.on{border-color:var(--k,var(--au));background:color-mix(in srgb,var(--k,var(--au)) 18%,transparent);box-shadow:0 0 0 1px var(--k,var(--au)) inset}.nsc .chip.auto i{background:linear-gradient(135deg,var(--au2),var(--au));color:#1b1405}' +
    '.nsc .det{margin-top:10px;font-size:12.5px;color:var(--m);min-height:18px}.nsc .det b{color:var(--ac)}' +
    '.nsc .card{background:var(--c);border:1px solid var(--b);border-radius:20px;padding:18px;margin:0 0 16px;box-shadow:var(--sh);animation:nscIn .3s ease both}@keyframes nscIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '.nsc .card>h2{margin:0 0 12px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--m);display:flex;justify-content:space-between;align-items:center;gap:10px}' +
    '.nsc .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:0 0 16px}.nsc .st{position:relative;overflow:hidden;background:var(--c);border:1px solid var(--b);border-radius:18px;padding:15px 16px;min-width:0;box-shadow:var(--sh)}.nsc .st:before{content:"";position:absolute;left:0;right:0;top:0;height:3px;background:linear-gradient(90deg,var(--ac),transparent)}' +
    '.nsc .st small{display:block;color:var(--m);font-size:11px;letter-spacing:.09em;text-transform:uppercase;margin-bottom:6px}.nsc .st b{display:block;font-size:23px;letter-spacing:-.015em;overflow-wrap:anywhere}.nsc .st em{display:block;font-style:normal;color:var(--m);font-size:12px;margin-top:2px}' +
    '.nsc .fee{display:flex;gap:8px}.nsc .fee span{flex:1;text-align:center;border-radius:11px;padding:7px 2px;font-weight:800;font-size:16px}.nsc .fee span small{display:block;font-size:9.5px;letter-spacing:.06em;margin:0 0 2px;font-weight:700;opacity:.85;text-transform:uppercase}.nsc .f1{background:rgba(255,107,120,.15);color:var(--r)}.nsc .f2{background:rgba(255,180,84,.15);color:var(--o)}.nsc .f3{background:rgba(56,217,138,.15);color:var(--g)}' +
    '.nsc .bl{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 12px;-webkit-overflow-scrolling:touch;scrollbar-width:thin}' +
    '.nsc .bk{flex:0 0 142px;text-align:left;border:0;border-radius:16px;padding:13px 13px 0;position:relative;overflow:hidden;min-height:136px;color:#fff;background:linear-gradient(165deg,color-mix(in srgb,var(--ac) 75%,#000) 0%,color-mix(in srgb,var(--ac) 35%,#000) 100%);box-shadow:0 12px 28px color-mix(in srgb,var(--ac) 28%,transparent);transition:transform .18s}.nsc .bk:hover{transform:translateY(-3px)}' +
    '.nsc .bk b{display:block;font-size:18px;letter-spacing:-.01em}.nsc .bk small{display:block;opacity:.85;font-size:11.5px;margin-top:3px}.nsc .bk .fe{margin:8px 0 2px;font-size:12px;font-weight:800}.nsc .bk .mn{margin-top:6px;font-size:11px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nsc .bk .fl{position:absolute;left:0;right:0;bottom:0;height:5px;background:rgba(255,255,255,.2)}.nsc .bk .fl i{display:block;height:100%;background:rgba(255,255,255,.85)}' +
    '.nsc .rw{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:0;background:transparent;border-top:1px solid var(--b);padding:12px 4px;min-height:58px;transition:background .15s}.nsc .rw:first-child{border-top:0}.nsc .rw:hover{background:var(--c2)}' +
    '.nsc .rw .ic{flex:0 0 auto;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:var(--c2);color:var(--m)}.nsc .rw.in .ic{background:rgba(56,217,138,.16);color:var(--g)}.nsc .rw.out .ic{background:rgba(255,107,120,.16);color:var(--r)}.nsc .rw .mid{flex:1;min-width:0}.nsc .rw .mid b{display:block;font-size:14px}.nsc .rw .mid small{display:block;color:var(--m);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.nsc .rw .am{text-align:right;flex:0 0 auto;max-width:48%}.nsc .rw .am b{display:block;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nsc .rw.in .am b{color:var(--g)}.nsc .rw.out .am b{color:var(--r)}.nsc .rw .am small{display:block;color:var(--m);font-size:11.5px}' +
    '.nsc .bd{display:inline-block;margin-top:3px;padding:2px 8px;border-radius:99px;font-size:11px;font-weight:800;font-style:normal}.nsc .bd.ok{background:rgba(56,217,138,.15);color:var(--g)}.nsc .bd.pend{background:rgba(255,180,84,.16);color:var(--o)}.nsc .bd.fail{background:rgba(255,107,120,.16);color:var(--r)}' +
    '.nsc .big{display:flex;flex-wrap:wrap;gap:14px;align-items:flex-end;justify-content:space-between;margin:0 0 6px}.nsc .big b{font-size:34px;letter-spacing:-.03em;line-height:1.1;overflow-wrap:anywhere}.nsc .big b small{font-size:16px;color:var(--m);font-weight:700}.nsc .big em{display:block;font-style:normal;color:var(--m);margin-top:3px}' +
    '.nsc .addr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;word-break:break-all;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;margin:8px 0 14px}.nsc .ib{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 11px;border-radius:10px;border:1px solid var(--b);background:var(--c2);font-size:12.5px;font-weight:700;color:var(--t);text-decoration:none;font-family:inherit}.nsc .ib svg{width:15px;height:15px}.nsc .ib:hover{border-color:var(--ac)}' +
    '.nsc .kv{display:grid;grid-template-columns:150px 1fr;gap:0}.nsc .kv>div{padding:11px 0;border-top:1px solid var(--b);min-width:0;overflow-wrap:anywhere}.nsc .kv>div:nth-child(-n+2){border-top:0}.nsc .kv .k{color:var(--m)}' +
    '.nsc .lk{border:0;background:none;padding:0;text-align:left;color:var(--ac);font-family:ui-monospace,Menlo,monospace;font-size:13px;word-break:break-all;text-decoration:underline;text-decoration-color:transparent;transition:.15s}.nsc .lk:hover{text-decoration-color:currentColor}' +
    '.nsc .io{display:grid;grid-template-columns:1fr 1fr;gap:14px}.nsc .io>div{min-width:0}.nsc .io h3{margin:0 0 8px;font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;color:var(--m)}.nsc .ioi{padding:10px 12px;border-radius:12px;background:var(--c2);margin:0 0 8px}.nsc .ioi b{display:block;font-size:13.5px;margin-top:2px}' +
    '.nsc .ring{display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:16px;margin:0 0 14px;border:1px solid var(--b);background:var(--c2)}.nsc .ring svg{width:48px;height:48px;transform:rotate(-90deg);stroke-width:5}.nsc .ring .trk{stroke:var(--b)}.nsc .ring .prg{stroke:var(--g);transition:stroke-dashoffset .6s}.nsc .ring.pend .prg{stroke:var(--o)}.nsc .ring.fail .prg{stroke:var(--r)}.nsc .ring b{display:block;font-size:15px}.nsc .ring small{color:var(--m)}' +
    '.nsc .mine{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid var(--b);background:var(--c2);border-radius:16px;padding:12px 14px;margin:0 0 10px;transition:.18s}.nsc .mine:hover{border-color:var(--k,var(--au));transform:translateY(-1px)}.nsc .mine i{flex:0 0 auto;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-weight:800;color:#fff;background:var(--k)}.nsc .mine div{flex:1;min-width:0}.nsc .mine b{display:block}.nsc .mine small{display:block;color:var(--m);font-family:ui-monospace,Menlo,monospace;font-size:12px;overflow:hidden;text-overflow:ellipsis}.nsc .mine em{font-style:normal;font-weight:800;text-align:right;font-size:13px}' +
    '.nsc .back{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px 0 10px;margin:0 0 12px;border-radius:12px;border:1px solid var(--b);background:var(--c);font-weight:700}' +
    '.nsc .ft{color:var(--m);font-size:12.5px;margin:10px 0 0;line-height:1.5}.nsc .more{display:block;margin:12px auto 0;height:42px;padding:0 26px;border-radius:12px;border:1px solid var(--b);background:var(--c2);font-weight:800}.nsc .more:disabled{opacity:.5}' +
    '.nsc .er{text-align:center;padding:26px 18px;color:var(--m)}.nsc .er svg{width:30px;height:30px;color:var(--o);margin-bottom:6px}.nsc .er .ib{margin-top:12px}' +
    '.nsc .sk{height:14px;border-radius:7px;background:linear-gradient(90deg,var(--c2),color-mix(in srgb,var(--au) 22%,var(--c2)),var(--c2));background-size:200% 100%;animation:nscK 1.2s linear infinite}@keyframes nscK{to{background-position:-200% 0}}' +
    '.nsc .tk{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.nsc .tk span{padding:6px 11px;border-radius:99px;background:var(--c2);border:1px solid var(--b);font-weight:700;font-size:12.5px}.nsc .tk span small{color:var(--m);font-weight:600}' +
    '.nsc .lkc{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.nsc .lkc .gl{width:48px;height:48px;border-radius:15px;display:grid;place-items:center;font-size:22px;font-weight:800;color:#fff;background:var(--k)}' +
    '.nsc .vf .vfr{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}.nsc .vf label{flex:1;min-width:150px;font-size:12px;color:var(--m);display:grid;gap:5px}.nsc .vf input{height:44px;border-radius:12px;border:1px solid var(--b);background:rgba(0,0,0,.18);color:var(--t);padding:0 12px;font:14px inherit;font-family:inherit;outline:0;min-width:0}.nsc.lt .vf input{background:#fff}.nsc .vf input:focus{border-color:var(--ac)}.nsc .vf .go{height:44px;padding:0 22px;border-radius:12px}' +
    '.nsc .vk{padding:13px 15px;border-radius:14px;margin-top:12px;font-weight:700;line-height:1.5}.nsc .vk small{display:block;font-weight:500;color:var(--m);margin-top:2px}.nsc .vk.ok{background:rgba(56,217,138,.13);border:1px solid rgba(56,217,138,.35);color:var(--g)}.nsc .vk.pend{background:rgba(255,180,84,.13);border:1px solid rgba(255,180,84,.35);color:var(--o)}.nsc .vk.bad{background:rgba(255,107,120,.13);border:1px solid rgba(255,107,120,.35);color:var(--r)}.nsc .vk .lk{font-weight:700}' +
    '.nsc .ot{margin-top:14px;font-size:12px;color:var(--m);text-align:center}' +
    '@media(max-width:900px){.nsc .grid{grid-template-columns:repeat(2,minmax(0,1fr))}.nsc .io{grid-template-columns:1fr}.nsc .kv{grid-template-columns:110px 1fr}}' +
    '@media(max-width:560px){.nsc .cu{margin-left:auto}.nsc .hd{padding:18px 14px 16px;border-radius:20px}.nsc h1{font-size:24px}.nsc h1 i{width:38px;height:38px}.nsc .tag{display:none}.nsc .go{padding:0 16px}.nsc .big b{font-size:27px}.nsc .rw .am{max-width:52%}.nsc .st b{font-size:19px}}' +
    '@media(prefers-reduced-motion:reduce){.nsc *,.nsc *:after{animation:none!important;transition:none!important}}';

  /* ---- a scanner instance (one per host element) ---- */
  function make(host, opts) {
    opts = opts || {};
    var S = { sel: 'auto', v: { t: 'home' }, stack: [], seq: 0, timer: 0, data: null, vf: { amt: '', addr: '' } }, root, bodyEl, inp, detEl;
    function $(s) { return root.querySelector(s); }
    function accent(c) { var X = CH[c] || LINK[c]; root.style.setProperty('--ac', X ? X.c : GOLD); root.style.setProperty('--ac2', X ? (X.c2 || X.c) : '#f6e2b1'); }
    function mineList() {
      var out = [], s = window.st || {}, ca = s.cryptoAddress || {};
      if (opts.addrs) return typeof opts.addrs === 'function' ? opts.addrs() : opts.addrs;
      CHIPS.forEach(function (c) { var a = ca[c] || (window.NCCoins && window.NCCoins.addr ? window.NCCoins.addr(CH[c].s) : ''); if (a && typeof a === 'string') out.push({ c: c, a: a }); });
      return out;
    }
    function shell() {
      root = document.createElement('div'); root.className = 'nsc'; root.setAttribute('data-nsc', '1');
      root.innerHTML =
        '<div class="hd"><h1><i>' + ICO.scan + '</i><span>' + esc(T('title')) + '</span><em class="tag" style="font-style:normal">' + esc(T('live')) + '</em><span class="cu" role="group" aria-label="Currency"><button type="button" data-a="cur" data-cur="USD">$ USD</button><button type="button" data-a="cur" data-cur="EUR">€ EUR</button></span></h1><p class="sub">' + esc(T('sub')) + '</p>' +
        '<form class="sb" autocomplete="off"><label>' + ICO.search + '<input type="search" inputmode="text" enterkeyhint="search" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + esc(T('ph')) + '" aria-label="' + esc(T('title')) + '"><button type="button" class="mini" data-a="paste" title="' + esc(T('paste')) + '" aria-label="' + esc(T('paste')) + '">' + ICO.paste + '</button><button type="button" class="mini" data-a="clear" title="' + esc(T('clear')) + '" aria-label="' + esc(T('clear')) + '" hidden>' + ICO.x + '</button></label><button class="go" type="submit">' + esc(T('search')) + '</button></form>' +
        '<div class="chips" role="tablist"><button type="button" class="chip auto on" data-chip="auto"><i>✦</i>' + esc(T('auto')) + '</button>' + CHIPS.map(function (c) { return '<button type="button" class="chip" data-chip="' + c + '" style="--k:' + CH[c].c + '"><i>' + CH[c].g + '</i>' + CH[c].s + '</button>'; }).join('') + '</div>' +
        '<div class="det" aria-live="polite">' + esc(T('autoh')) + '</div></div><div class="bd0"></div><p class="ot">' + esc(T('pub')) + '</p>';
      var mp = host.shadowRoot || (host.attachShadow ? host.attachShadow({ mode: 'open' }) : host);
      mp.innerHTML = ''; var st = document.createElement('style'); st.textContent = CSS; mp.appendChild(st); mp.appendChild(root);
      var theme = function () { root.classList.toggle('lt', document.documentElement.getAttribute('data-theme') === 'light'); }; theme();
      try { new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); } catch (e) { }
      bodyEl = $('.bd0'); inp = $('input'); detEl = $('.det');
      $('form').addEventListener('submit', function (e) { e.preventDefault(); go(inp.value); inp.blur(); });
      inp.addEventListener('input', function () { $('[data-a="clear"]').hidden = !inp.value; preview(); });
      inp.addEventListener('paste', function () { setTimeout(function () { var d = detect(inp.value, S.sel === 'auto' ? '' : S.sel); if (d && d.t !== 'none' && inp.value.trim().length > 20) go(inp.value); }, 30); });
      root.addEventListener('click', onClick);
      root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-vf')) { e.preventDefault(); [].forEach.call(root.querySelectorAll('[data-vf]'), function (i) { S.vf[i.getAttribute('data-vf')] = i.value; }); vfRun(); } });
    }
    function preview() {
      var d = detect(inp.value, S.sel === 'auto' ? '' : S.sel), c = d && d.c && d.c[0] || d && d.l;
      if (!inp.value.trim()) { detEl.textContent = T('autoh'); accent(S.sel === 'auto' ? '' : S.sel); return; }
      if (!d || d.t === 'none') { detEl.textContent = ''; return; }
      var X = CH[c] || LINK[c]; accent(c);
      detEl.innerHTML = esc(T('network')) + ': <b>' + esc(X.n) + '</b> · ' + esc(d.t === 'addr' ? T('addr') : d.t === 'tx' ? T('tx') : T('block'));
    }
    function body(h) { bodyEl.innerHTML = h; }
    function skel(n) { var o = ''; for (var i = 0; i < n; i++) o += '<div class="sk" style="margin:15px 0;width:' + (55 + (i * 19) % 42) + '%"></div>'; return '<div class="card">' + o + '</div>'; }
    function errBox(k) { return '<div class="card er">' + ICO.warn + '<div>' + esc(k === 'nf' ? T('none') : T('err')) + '</div>' + (k === 'nf' ? '' : '<button class="ib" type="button" data-a="retry">' + esc(T('retry')) + '</button>') + '</div>'; }
    function backBtn() { return S.stack.length ? '<button class="back" type="button" data-a="back">' + ICO.back + esc(T('back')) + '</button>' : ''; }
    function extLink(c, kind, v) {
      var X = CH[c], l = LINK[c], href, name;
      if (X) { name = X.wn; href = c === 'trx' ? X.web + '/' + (kind === 'addr' ? 'address/' : kind === 'tx' ? 'transaction/' : 'block/') + v : X.web + (kind === 'addr' ? '/address/' : kind === 'tx' ? '/tx/' : '/block/') + v; }
      else { name = l.wn; href = l.web + (kind === 'tx' ? l.t : l.a) + v; }
      return '<a class="ib" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + ICO.ext + esc(T('extn', name)) + '</a>';
    }
    function copyBtn(v) { return '<button type="button" class="ib" data-a="copy" data-v="' + esc(v) + '">' + ICO.copy + '<span>' + esc(T('copy')) + '</span></button>'; }
    function lnk(c, kind, v, label) { return '<button type="button" class="lk" data-go="' + kind + '" data-c="' + c + '" data-v="' + esc(v) + '">' + esc(label || short(v, 10, 8)) + '</button>'; }
    function badge(st, conf, need) {
      if (st === 'fail') return '<em class="bd fail">' + esc(T('failed')) + '</em>';
      if (st === 'pend') return '<em class="bd pend">' + esc(T('pending')) + '</em>';
      if (need && conf && conf < need) return '<em class="bd pend">' + conf + '/' + need + '</em>';
      return '<em class="bd ok">' + esc(T('conf')) + '</em>';
    }
    function rowHtml(r) {
      var dir = r.dir === 'blk' ? '' : r.dir, ic = r.dir === 'in' ? ICO.in : r.dir === 'out' ? ICO.out : r.dir === 'self' ? ICO.self : r.dir === 'call' ? ICO.cube : ICO.arrow;
      var lab = r.dir === 'in' ? T('inn') : r.dir === 'out' ? T('out') : r.dir === 'self' ? T('selfx') : r.dir === 'call' ? T('call') : T('tx');
      var sign = r.dir === 'in' ? '+' : r.dir === 'out' ? '−' : '';
      var amt = r.dir === 'call' ? '' : sign + esc(r.amt) + ' ' + esc(r.sym);
      return '<button type="button" class="rw ' + dir + '" data-go="tx" data-c="' + r.c + '" data-v="' + esc(r.id) + '"><span class="ic">' + ic + '</span><span class="mid"><b>' + esc(lab) + (r.tok ? ' · ' + esc(r.sym) : '') + '</b><small>' + esc(short(r.id, 10, 8)) + (r.ts ? ' · ' + esc(ago(r.ts)) : '') + '</small></span><span class="am">' + (amt ? '<b>' + amt + '</b>' : '') + (r.usd ? '<small>' + esc(r.usd) + '</small>' : '') + badge(r.st, r.conf, r.need) + '</span></button>';
    }

    /* ---- staff: deposit check (does the transfer the client reports really exist?) ---- */
    function vfCard(kind) {
      if (!opts.verify) return '';
      return '<div class="card vf"><h2>Deposit check</h2><div class="vfr"><label>Expected amount<input data-vf="amt" inputmode="decimal" placeholder="0.00" value="' + esc(S.vf.amt) + '"></label>' +
        (kind === 'tx' ? '<label>Recipient address<input data-vf="addr" placeholder="address the client should have paid" value="' + esc(S.vf.addr) + '"></label>' : '') +
        '<button type="button" class="go" data-a="vf">Check</button></div><div data-vfr></div></div>';
    }
    function vfRun() {
      var box = $('[data-vfr]'); if (!box || !opts.verify) return;
      var amt = parseFloat(String(S.vf.amt).replace(',', '.')) || 0, addr = String(S.vf.addr || '').trim().toLowerCase(), d = S.data, kind = S.v.t, res = [];
      if (!amt && !addr) { box.innerHTML = ''; return; }
      function tol(x) { return Math.abs(x - amt) <= Math.max(amt * 0.001, 1e-8); }
      if (kind === 'addr') (d.rows || []).forEach(function (r) { if (r.dir === 'in' && amt && tol(parseFloat(r.amt))) res.push({ id: r.id, amt: r.amt + ' ' + r.sym, st: r.st, conf: r.conf, need: r.need, ts: r.ts }); });
      else if (kind === 'tx') {
        (d.to || []).forEach(function (x) { if ((!addr || String(x.a || '').toLowerCase() === addr) && (!amt || tol(parseFloat(x.v)))) res.push({ id: d.id, amt: x.v, st: d.st, conf: d.conf, need: d.need, ts: d.ts }); });
        (d.tok || []).forEach(function (t) { if ((!addr || String(t.t || '').toLowerCase() === addr) && (!amt || tol(parseFloat(t.v)))) res.push({ id: d.id, amt: t.v + ' ' + t.s, st: d.st, conf: d.conf, need: d.need, ts: d.ts }); });
      }
      var h;
      if (!res.length) h = '<div class="vk bad">✖ No match<small>' + (kind === 'addr' ? 'No incoming transfer of that amount among the latest transactions of this address. Check the amount, the network, or ask the client for the transaction hash.' : 'No output in this transaction goes to that address with that amount.') + '</small></div>';
      else h = res.map(function (r) {
        var done = r.st === 'ok' && (!r.need || r.conf >= r.need), cls = r.st === 'fail' ? 'bad' : done ? 'ok' : 'pend';
        var t = r.st === 'fail' ? '✖ Found, but the transaction failed' : r.st === 'pend' ? '⏳ Found, not confirmed yet' : done ? '✔ Matches and is fully confirmed' : '⏳ Found, ' + r.conf + '/' + r.need + ' confirmations';
        return '<div class="vk ' + cls + '">' + t + '<small>' + esc(r.amt) + (r.ts ? ' · ' + esc(when(r.ts)) : '') + (kind === 'addr' ? ' · ' + lnk(S.cur ? S.cur.c : '', 'tx', r.id, short(r.id, 8, 6)) : '') + '</small></div>';
      }).join('');
      box.innerHTML = h;
    }

    /* ---- views ---- */
    function homeChain() { return S.sel === 'auto' ? 'btc' : S.sel; }
    function homeHtml(d, c) {
      var X = CH[c], h = '';
      h += '<div class="grid">';
      if (d.price) h += '<div class="st"><small>' + esc(X.n) + '</small><b>' + esc(d.price) + '</b></div>';
      d.stats.forEach(function (s) { h += '<div class="st"><small>' + esc(s[0]) + '</small><b>' + esc(s[1]) + '</b>' + (s[2] ? '<em>' + esc(s[2]) + '</em>' : '') + '</div>'; });
      if (d.fees) h += '<div class="st"><small>' + esc(d.feeUnit) + '</small><div class="fee">' + d.fees.map(function (f) { return '<span class="' + f[2] + '"><small>' + esc(f[0]) + '</small>' + esc(f[1]) + '</span>'; }).join('') + '</div></div>';
      h += '</div>';
      if (d.tronNote) h += '<div class="card"><h2>' + esc(X.n) + '</h2><p class="ft" style="margin:0">' + esc(T('sub')) + '</p></div>';
      if (d.blocks && d.blocks.length) h += '<div class="card"><h2>' + esc(T('blocks')) + '</h2><div class="bl">' + d.blocks.map(function (b) {
        return '<button type="button" class="bk" data-go="blk" data-c="' + c + '" data-v="' + b.h + '"><b>' + nf(b.h) + '</b><small>' + esc(ago(b.ts)) + '</small><div class="fe">' + esc(b.fee) + '</div><small>' + nf(b.n || 0) + ' ' + esc(T('txs').toLowerCase()) + '</small><div class="mn">' + esc(b.kv) + '</div><div class="fl"><i style="width:' + (b.fill || 0) + '%"></i></div></button>'; }).join('') + '</div></div>';
      return h;
    }
    function mineHtml() {
      var m = mineList(); if (!m.length || opts.hideMine) return '';
      return '<div class="card"><h2>' + esc(T('mine2')) + '</h2>' + m.map(function (x) { var X = CH[x.c]; return '<button type="button" class="mine" style="--k:' + X.c + '" data-go="addr" data-c="' + x.c + '" data-v="' + esc(x.a) + '"><i>' + X.g + '</i><div><b>' + esc(X.n) + (x.c === 'eth' ? ' · USDT / USDC' : x.c === 'trx' ? ' · USDT' : '') + '</b><small>' + esc(x.a) + '</small></div><em data-bal="' + x.c + '">' + ICO.arrow + '</em></button>'; }).join('') + '<p class="ft">' + esc(T('mine2h')) + '</p></div>';
    }
    function loadHome(silent) {
      var c = homeChain(), my = ++S.seq; accent(S.sel === 'auto' ? '' : S.sel);
      if (!silent) { S.ok = false; body(mineHtml() + skel(3)); }
      AF(c).home(c).then(function (d) {
        if (my !== S.seq) return;
        if (!d.tronNote && !d.tip && !(d.blocks && d.blocks.length)) { if (!silent || !S.ok) body(mineHtml() + errBox('err')); return; }
        S.ok = true; S.data = d; body(mineHtml() + homeHtml(d, c));
        mineList().forEach(function (x) { AF(x.c).addr(x.c, x.a).then(function (a) { if (my !== S.seq) return; S.ok = true; var e = bodyEl.querySelector('[data-bal="' + x.c + '"]'); if (e) e.innerHTML = esc(a.bal + ' ' + a.sym); }, function () { }); });
      }, function (e) { if (my === S.seq && (!silent || !S.ok)) body(mineHtml() + errBox(clsErr(e))); });
    }
    function linkView(l, kind, v) {
      var X = LINK[l]; accent(l);
      body(backBtn() + '<div class="card"><div class="lkc"><div class="gl" style="--k:' + X.c + '">' + X.g + '</div><div><b style="font-size:19px">' + esc(X.n) + '</b><div style="color:var(--m)">' + esc(kind === 'tx' ? T('tx') : T('addr')) + '</div></div></div><div class="addr">' + esc(v) + '</div><p class="ft" style="margin:0 0 14px">' + esc(T('link')) + '</p><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="ib" style="height:44px;padding:0 18px;background:linear-gradient(135deg,var(--au2),var(--au));color:#1b1405;border:0" href="' + esc(X.web + (kind === 'tx' ? X.t : X.a) + v) + '" target="_blank" rel="noopener noreferrer">' + ICO.ext + esc(T('extn', X.wn)) + '</a>' + copyBtn(v) + '</div></div>');
    }
    function addrView(c, a, silent) {
      var my = ++S.seq, X = CH[c]; accent(c);
      if (!silent) { S.ok = false; body(backBtn() + skel(5)); }
      AF(c).addr(c, a).then(function (d) {
        if (my !== S.seq) return; S.ok = true; S.data = d;
        var h = backBtn() + vfCard('addr') + '<div class="card"><h2>' + esc(X.n) + ' · ' + esc(T('addr')) + '</h2><div class="addr"><span>' + esc(a) + '</span>' + copyBtn(a) + '<button type="button" class="ib" data-a="qr" data-v="' + esc(a) + '" data-c="' + esc(c) + '">' + ICO.qr + '<span>' + esc(T('qr')) + '</span></button>' + extLink(c, 'addr', a) + '</div>' +
          '<div class="big"><div><b>' + esc(d.bal) + ' <small>' + esc(d.sym) + '</small></b>' + (d.balUsd ? '<em>' + esc(d.balUsd) + '</em>' : '') + '</div></div>' +
          '<div class="grid" style="margin:14px 0 0;grid-template-columns:repeat(' + Math.min(3, d.stats.length) + ',minmax(0,1fr))">' + d.stats.map(function (s) { return '<div class="st"><small>' + esc(s[0]) + '</small><b style="font-size:17px">' + esc(s[1]) + '</b></div>'; }).join('') + '</div>' +
          (d.tokens && d.tokens.length ? '<div class="tk">' + d.tokens.map(function (t) { return '<span>' + esc(t.v) + ' <small>' + esc(t.s) + '</small></span>'; }).join('') + '</div>' : '') + '</div>' +
          '<div class="card"><h2>' + esc(T('txs')) + '</h2><div data-l>' + (d.rows.length ? d.rows.map(rowHtml).join('') : '<p class="ft">' + esc(T('nodata')) + '</p>') + '</div>' + (d.more ? '<button type="button" class="more" data-a="more">' + esc(T('more')) + '</button>' : '') + '</div>';
        body(h); S.more = d.more; S.cur = { c: c, a: a }; vfRun();
      }, function (e) { if (my === S.seq && (!silent || !S.ok)) body(backBtn() + errBox(clsErr(e))); });
    }
    function moreAddr(btn) {
      var cu = S.cur; if (!cu || !S.more) return; btn.disabled = true;
      AF(cu.c).moreAddr(cu.c, cu.a, S.more).then(function (r) { var l = bodyEl.querySelector('[data-l]'); if (l) l.insertAdjacentHTML('beforeend', r.rows.map(rowHtml).join('')); S.more = r.more; if (r.more) btn.disabled = false; else btn.remove(); }, function () { btn.disabled = false; });
    }
    function ioList(arr, c) { return arr.map(function (x) { return '<div class="ioi">' + (x.a ? lnk(c, 'addr', x.a, short(x.a, 12, 10)) : '<span style="color:var(--m)">' + (x.raw ? 'OP_RETURN / script' : '') + '</span>') + (x.v ? '<b>' + esc(x.v) + '</b>' : '') + '</div>'; }).join(''); }
    function txView(c, id, silent) {
      var my = ++S.seq, X = CH[c]; accent(c);
      if (!silent) { S.ok = false; body(backBtn() + skel(6)); }
      AF(c).tx(c, id).then(function (d) {
        if (my !== S.seq) return; S.ok = true; S.data = d;
        var pct = d.st === 'ok' ? Math.min(1, d.need ? d.conf / d.need : 1) : (d.st === 'fail' ? 1 : 0.06), circ = 2 * Math.PI * 20, done = d.st === 'ok' && (!d.need || d.conf >= d.need);
        var ring = '<div class="ring ' + d.st + '"><svg viewBox="0 0 48 48"><circle class="trk" cx="24" cy="24" r="20" fill="none"/><circle class="prg" cx="24" cy="24" r="20" fill="none" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + (circ * (1 - pct)).toFixed(1) + '"/></svg><div><b>' + esc(d.st === 'fail' ? T('failed') : d.st === 'pend' ? T('pending') : done ? T('conf') : d.conf + ' / ' + d.need + ' ' + T('confs')) + '</b><small>' + esc(d.st === 'pend' ? T('waiting') : done && d.st === 'ok' ? T('safe') : d.st === 'fail' ? '' : T('pending')) + '</small></div></div>';
        var kv = [[T('status'), d.st === 'fail' ? T('failed') : d.st === 'pend' ? T('pending') : T('success')], [T('time'), d.ts ? when(d.ts) + ' · ' + ago(d.ts) : '—']];
        if (d.blk != null) kv.push([T('block'), '<button type="button" class="lk" data-go="blk" data-c="' + c + '" data-v="' + esc(d.blk) + '">' + nf(d.blk) + '</button>']);
        kv.push([T('fee'), esc(d.fee) + (d.feeUsd ? ' <span style="color:var(--m)">' + esc(d.feeUsd) + '</span>' : '')]);
        if (d.total) kv.push([T('value'), esc(d.total) + (d.totalUsd ? ' <span style="color:var(--m)">' + esc(d.totalUsd) + '</span>' : '')]);
        d.kv.forEach(function (x) { kv.push([x[0], esc(x[1])]); });
        var h = backBtn() + vfCard('tx') + '<div class="card"><h2>' + esc(X.n) + ' · ' + esc(T('tx')) + '</h2><div class="addr"><span>' + esc(d.id) + '</span>' + copyBtn(d.id) + extLink(c, 'tx', d.id) + '</div>' + ring +
          '<div class="kv">' + kv.map(function (x) { return '<div class="k">' + esc(x[0]) + '</div><div>' + x[1] + '</div>'; }).join('') + '</div></div>' +
          '<div class="card"><div class="io"><div><h3>' + esc(d.c === 'btc' || d.c === 'ltc' ? T('inputs') : T('from')) + ' (' + d.from.length + ')</h3>' + ioList(d.from, c) + '</div><div><h3>' + esc(d.c === 'btc' || d.c === 'ltc' ? T('outputs') : T('to')) + ' (' + d.to.length + ')</h3>' + ioList(d.to, c) + '</div></div></div>' +
          (d.tok && d.tok.length ? '<div class="card"><h2>' + esc(T('tokens')) + '</h2>' + d.tok.map(function (t) { return '<div class="ioi"><b style="margin:0 0 4px">' + esc(t.v) + ' ' + esc(t.s) + '</b>' + esc(T('from')) + ' ' + lnk(c, 'addr', t.f, short(t.f, 8, 6)) + '<br>' + esc(T('to')) + ' ' + lnk(c, 'addr', t.t, short(t.t, 8, 6)) + '</div>'; }).join('') + '</div>' : '');
        body(h); vfRun();
      }, function (e) { if (my === S.seq && (!silent || !S.ok)) body(backBtn() + errBox(clsErr(e))); });
    }
    function blkView(c, q, silent) {
      var my = ++S.seq, X = CH[c]; accent(c);
      if (!silent) { S.ok = false; body(backBtn() + skel(5)); }
      AF(c).blk(c, q).then(function (d) {
        if (my !== S.seq) return; S.ok = true; S.data = d;
        var kv = d.kv.map(function (x) { var v = x[2] === 'copy' ? '<span style="overflow-wrap:anywhere">' + esc(x[1]) + '</span> ' + copyBtn(x[1]) : x[2] === 'addr' ? lnk(c, 'addr', x[1], short(x[1], 10, 8)) : esc(x[1]); return '<div class="k">' + esc(x[0]) + '</div><div>' + v + '</div>'; }).join('');
        body(backBtn() + '<div class="card"><h2>' + esc(X.n) + ' · ' + esc(T('block')) + ' ' + nf(d.h) + '</h2><div style="margin:0 0 10px">' + extLink(c, 'blk', d.id || d.h) + '</div><div class="kv">' + kv + '</div></div><div class="card"><h2>' + esc(T('txs')) + '</h2><div>' + (d.rows.length ? d.rows.map(rowHtml).join('') : '<p class="ft">' + esc(T('nodata')) + '</p>') + '</div></div>');
      }, function (e) { if (my === S.seq && (!silent || !S.ok)) body(backBtn() + errBox(clsErr(e))); });
    }

    /* ---- routing ---- */
    function show(v, push, silent) {
      if (push && S.v && !(S.v.t === 'home' && v.t === 'home')) S.stack.push(S.v);
      S.v = v; if (!silent) root.scrollIntoView && 0;
      var run = function () {
        if (v.t === 'home') { S.stack = []; return loadHome(silent); }
        if (v.t === 'addr') return v.l ? linkView(v.l, 'addr', v.v) : addrView(v.c, v.v, silent);
        if (v.t === 'tx') return v.l ? linkView(v.l, 'tx', v.v) : txView(v.c, v.v, silent);
        if (v.t === 'blk') return blkView(v.c, v.v, silent);
      };
      if (RT.ok && Date.now() - RT.ts < 30000) return run();
      if (!silent) body(S.v.t === 'home' ? skel(3) : backBtn() + skel(5));
      return loadRates().then(run, run);
    }
    function tryTx(d, i, push) {   /* a 64-hex id may belong to BTC, LTC or TRON: ask each in turn */
      var c = d.c[i], my = S.seq + 1;
      if (i === 0) { S.stack.push(S.v); S.v = { t: 'tx', c: c, v: d.v }; }
      accent(c); body(backBtn() + skel(6)); S.seq++; my = S.seq;
      AF(c).tx(c, d.v).then(function (x) {
        if (my !== S.seq) return; S.ok = true; S.v = { t: 'tx', c: c, v: d.v }; txView(c, d.v, false);
      }, function (e) { if (my !== S.seq) return; S.ok = true; if (e && e.nf && i + 1 < d.c.length) { S.seq--; return tryTx(d, i + 1); } body(backBtn() + errBox(clsErr(e))); });
    }
    function tryBlk(d, i) {
      var c = d.c[i], my; if (i === 0) { S.stack.push(S.v); S.v = { t: 'blk', c: c, v: d.v }; }
      accent(c); body(backBtn() + skel(5)); my = ++S.seq;
      AF(c).blk(c, d.v).then(function () { if (my !== S.seq) return; S.ok = true; blkView(c, d.v, false); }, function (e) { if (my !== S.seq) return; S.ok = true; if (e && e.nf && i + 1 < d.c.length) { S.seq--; return tryBlk(d, i + 1); } body(backBtn() + errBox(clsErr(e))); });
    }
    function go(q) {
      var d = detect(q, S.sel === 'auto' ? '' : S.sel); if (!d) return;
      if (d.t === 'none') { S.stack.push(S.v); S.v = { t: 'none' }; body(backBtn() + errBox('nf')); return; }
      if (d.l) return show({ t: d.t, l: d.l, v: d.v }, true);
      if (d.t === 'tx' && d.c.length > 1) return tryTx(d, 0);
      if (d.t === 'blk' && d.c.length > 1) return tryBlk(d, 0);
      show({ t: d.t, c: d.c[0], v: d.v }, true);
    }
    function onClick(e) {
      var chip = e.target.closest('[data-chip]');
      if (chip) {
        S.sel = chip.getAttribute('data-chip');
        [].forEach.call(root.querySelectorAll('.chip'), function (b) { b.classList.toggle('on', b === chip); });
        accent(S.sel === 'auto' ? '' : S.sel); preview();
        if (inp.value.trim()) go(inp.value); else show({ t: 'home' }, false);
        return;
      }
      var g = e.target.closest('[data-go]');
      if (g) { var k = g.getAttribute('data-go'); show({ t: k, c: g.getAttribute('data-c'), v: g.getAttribute('data-v') }, true); try { root.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (x) { } return; }
      var a = e.target.closest('[data-a]'); if (!a) return; var act = a.getAttribute('data-a');
      if (act === 'back') { var p = S.stack.pop(); if (p) show(p, false); else show({ t: 'home' }, false); }
      else if (act === 'vf') { [].forEach.call(root.querySelectorAll('[data-vf]'), function (i) { S.vf[i.getAttribute('data-vf')] = i.value; }); vfRun(); }
      else if (act === 'cur') { CUR = a.getAttribute('data-cur') === 'EUR' ? 'EUR' : 'USD'; try { localStorage.setItem('nc_scan_cur', CUR); } catch (x) { } curUi(); loadRates().then(function () { show(S.v, false); }); }
      else if (act === 'retry') show(S.v, false);
      else if (act === 'more') moreAddr(a);
      else if (act === 'clear') { inp.value = ''; a.hidden = true; preview(); show({ t: 'home' }, false); inp.focus(); }
      else if (act === 'paste') { try { navigator.clipboard.readText().then(function (t) { if (t) { inp.value = t.trim(); $('[data-a="clear"]').hidden = false; preview(); go(inp.value); } }, function () { inp.focus(); }); } catch (x) { inp.focus(); } }
      else if (act === 'qr') { openQr(a.getAttribute('data-v'), a.getAttribute('data-c')); }
      else if (act === 'copy') { var v = a.getAttribute('data-v'), sp = a.querySelector('span'); try { navigator.clipboard.writeText(v); } catch (x) { } if (sp) { sp.textContent = T('copied'); setTimeout(function () { sp.textContent = T('copy'); }, 1400); } }
    }
    /* ---- QR code of a wallet address: drawn on a canvas, can be saved as a PNG ---- */
    function qrLib() {
      if (window.QRious) return Promise.resolve();
      if (!qrLib.p) qrLib.p = new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js'; sc.onload = ok; sc.onerror = no; document.head.appendChild(sc); });
      return qrLib.p;
    }
    function openQr(addr, c) {
      var X = CH[c] || { n: '', c: '#c9a24a', g: '' }, old = root.querySelector('.qrm'); if (old) old.remove();
      var m = document.createElement('div'); m.className = 'qrm';
      m.innerHTML = '<div class="qrb" role="dialog" aria-modal="true"><button type="button" class="qrx" data-a="qrx" aria-label="Close">✕</button>' +
        '<div class="qrh"><span class="gl" style="--k:' + X.c + '">' + (X.g || '') + '</span><b>' + esc(X.n) + '</b></div>' +
        '<div class="qrc"><canvas width="240" height="240"></canvas></div>' +
        '<div class="qra">' + esc(addr) + '</div><div class="qrt">' + esc(T('qrhint')) + '</div>' +
        '<div class="qrf"><button type="button" class="ib" data-a="copy" data-v="' + esc(addr) + '">' + ICO.copy + '<span>' + esc(T('copy')) + '</span></button><button type="button" class="ib" data-a="qrdl">' + esc(T('qrsave')) + '</button></div></div>';
      m.addEventListener('click', function (e) { var t = e.target; if (t === m || (t.closest && t.closest('[data-a="qrx"]'))) m.remove(); else if (t.closest && t.closest('[data-a="qrdl"]')) { var cv = m.querySelector('canvas'), l = document.createElement('a'); l.href = cv.toDataURL('image/png'); l.download = 'wallet-' + String(addr).slice(0, 10) + '.png'; root.appendChild(l); l.click(); l.remove(); } });
      root.appendChild(m);
      qrLib().then(function () { var cv = m.querySelector('canvas'); new window.QRious({ element: cv, value: addr, size: 240, padding: 12, level: 'M', background: '#ffffff', foreground: '#0b0f18' }); }, function () { var q = m.querySelector('.qrc'); if (q) q.innerHTML = '<div style="padding:30px 10px;color:#111">QR unavailable</div>'; });
    }
    function curUi() { [].forEach.call(root.querySelectorAll('.cu button'), function (b) { var on = b.getAttribute('data-cur') === CUR; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    function visible() { return !!root && root.isConnected && root.offsetParent !== null && !document.hidden; }
    function tick() { if (!visible()) return; loadRates(true); if (S.v.t === 'home' || S.v.t === 'addr' || S.v.t === 'tx') show(S.v, false, true); }
    shell(); curUi(); accent(''); show({ t: 'home' }, false);
    S.timer = setInterval(tick, 30000);
    return { go: function (q, hint) { if (hint && CH[hint]) { var ch = root.querySelector('[data-chip="' + hint + '"]'); if (ch) { S.sel = hint; [].forEach.call(root.querySelectorAll('.chip'), function (b) { b.classList.toggle('on', b === ch); }); } } inp.value = q; $('[data-a="clear"]').hidden = !q; preview(); go(q); }, home: function () { show({ t: 'home' }, false); }, refresh: tick, el: root, destroy: function () { clearInterval(S.timer); } };
  }

  var PAGE_CSS = '.nsc-scan{display:inline-flex;align-items:center;gap:4px;margin:0 4px;padding:1px 9px;border-radius:99px;border:1px solid rgba(217,179,108,.55);background:rgba(217,179,108,.15);color:#d9b36c;font:700 11px/18px system-ui,sans-serif;cursor:pointer;vertical-align:baseline;white-space:nowrap;letter-spacing:.02em}.nsc-scan:hover{background:rgba(217,179,108,.3)}html[data-theme="light"] .nsc-scan{color:#8a6414}';
  function injectCss() { if (document.getElementById('nscCss')) return; var s = document.createElement('style'); s.id = 'nscCss'; s.textContent = PAGE_CSS; document.head.appendChild(s); }
  var inst = {};
  window.NCScanner = {
    mount: function (host, opts) { injectCss(); var key = host.id || ('h' + Math.random()); if (inst[key] && inst[key].el.isConnected) return inst[key]; inst[key] = make(host, opts); return inst[key]; },
    detect: detect
  };

  /* ---- client page: <div id="explorer" class="pg"><div id="bxPage"></div></div> ---- */
  function clientPage() {
    var h = document.getElementById('bxPage'); if (!h) return null;
    return window.NCScanner.mount(h);
  }
  document.addEventListener('click', function (e) {
    var li = e.target.closest && e.target.closest('#navExplorer'); if (li) setTimeout(function () { var s = clientPage(); if (s) s.refresh(); }, 0);
  });
  window.openExplorer = function (q, hint) {
    var li = document.getElementById('navExplorer'); if (li && li.click) li.click();
    setTimeout(function () { var s = clientPage(); if (s && q) s.go(q, hint); }, 40);
  };
  window.openScanner = window.openExplorer;

  /* ---- staff: admin tab + agent-desk button ---- */
  function adminTab() {
    var nav = document.querySelector('#adminPanel .admin-sidebar'), main = document.querySelector('#adminPanel .admin-content');
    if (!nav || !main) return false;
    if (nav.querySelector('[data-tab="scanner"]')) return true;
    injectCss();
    var sec = document.createElement('div'); sec.className = 'admin-section'; sec.setAttribute('data-section', 'scanner'); sec.innerHTML = '<div id="nscAdm"></div>'; main.appendChild(sec);
    var d = document.createElement('div'); d.className = 'admin-nav-item'; d.setAttribute('data-tab', 'scanner'); d.setAttribute('onclick', "showAdminTab('scanner')");
    d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px;flex:none"><path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2"/><path d="M7 12h10"/></svg> Scanner';
    var after = nav.querySelector('[data-tab="concierge"]') || nav.querySelector('[data-tab="chats"]') || nav.lastElementChild; if (after && after.nextSibling) nav.insertBefore(d, after.nextSibling); else nav.appendChild(d);
    var mounted = false;
    function open() { if (!mounted) { mounted = true; window.NCScanner.mount(document.getElementById('nscAdm'), { hideMine: true, verify: true }); } }
    new MutationObserver(function () { if (sec.classList.contains('active')) open(); }).observe(sec, { attributes: true, attributeFilter: ['class'] });
    return true;
  }
  var isStaff = false; try { isStaff = localStorage.getItem('user_role') === 'admin'; } catch (e) { }
  if (isStaff) { var tries = 0; (function wait() { if (adminTab()) return; if (++tries < 120) setTimeout(wait, 500); })(); }


  /* ---- staff: every address / transaction id written in a chat gets a "Scan" button ---- */
  var TOK = /0x[0-9a-fA-F]{40,64}|[A-Za-z0-9]{26,90}/g;
  function scanBtn(q) { var b = document.createElement('button'); b.type = 'button'; b.className = 'nsc-scan'; b.setAttribute('data-q', q); b.title = 'Check in Scanner'; b.textContent = '⌕ Scan'; return b; }
  function linkify(box) {
    var w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode; if (!p || (p.closest && p.closest('.nsc-scan,script,style,textarea,input,button,a'))) return NodeFilter.FILTER_REJECT;
      if (n.nextSibling && n.nextSibling.classList && n.nextSibling.classList.contains('nsc-scan')) return NodeFilter.FILTER_REJECT;
      return /[A-Za-z0-9]{26}/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = [], n; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (n) {
      var t = n.nodeValue, last = 0, frag = document.createDocumentFragment(), any = false, m; TOK.lastIndex = 0;
      while ((m = TOK.exec(t))) { var d = detect(m[0]); if (!d || d.t === 'none') continue; any = true; frag.appendChild(document.createTextNode(t.slice(last, m.index + m[0].length))); frag.appendChild(scanBtn(m[0])); last = m.index + m[0].length; }
      if (any) { frag.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(frag, n); }
    });
  }
  if (isStaff) {
    var pend = 0;
    function sweep() { pend = 0; ['#adminChatMsgs', '#agdMsgs'].forEach(function (s) { var e = document.querySelector(s); if (e) linkify(e); }); }
    var startObs = function () { injectCss(); try { new MutationObserver(function () { if (!pend) pend = setTimeout(sweep, 200); }).observe(document.body, { childList: true, subtree: true }); } catch (e) { } sweep(); };
    if (document.body) startObs(); else document.addEventListener('DOMContentLoaded', startObs);
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('.nsc-scan'); if (!b) return; e.preventDefault(); e.stopPropagation(); window.NCScanner.openOverlay(b.getAttribute('data-q')); }, true);
  }

  /* ---- client: "view on explorer" links (mempool.space / etherscan) open the in-app Scanner instead ---- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a || a.closest('#adminPanel,#agd')) return;
    var m = /^https:\/\/(mempool\.space|etherscan\.io)\/(tx|address)\/([A-Za-z0-9]+)/.exec(a.href); if (!m || !document.getElementById('bxPage') || !document.getElementById('navExplorer')) return;
    e.preventDefault(); e.stopPropagation();
    try { var x = document.querySelector('#nx.on .nx-x'); if (x) x.click(); if (window.__ncCloseIncoming) window.__ncCloseIncoming(); } catch (er) { }
    setTimeout(function () { window.openExplorer(m[3], m[1] === 'etherscan.io' ? 'eth' : 'btc'); }, 120);
  }, true);

  /* the agent desk calls this from its own top bar */
  window.NCScanner.openOverlay = function (q) {
    injectCss(); var o = document.getElementById('nscOv');
    if (o) { o.style.display = 'block'; var iv = inst.nscOvH; if (iv && q) iv.go(q); return; }
    o = document.createElement('div'); o.id = 'nscOv';
    o.style.cssText = 'font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,system-ui,sans-serif;position:fixed;inset:0;z-index:1000200;overflow:auto;background:#0a0e14;padding:14px 14px 40px;-webkit-overflow-scrolling:touch';
    var lt = document.documentElement.getAttribute('data-theme') === 'light'; if (lt) o.style.background = '#f5f1e6';
    o.innerHTML = '<div style="max-width:1120px;margin:0 auto 10px;display:flex;justify-content:flex-end"><button type="button" id="nscOvX" class="nsc-x" style="height:40px;padding:0 16px;border-radius:12px;border:1px solid rgba(217,179,108,.35);background:transparent;color:inherit;font:700 14px inherit;cursor:pointer;color:' + (lt ? '#7a5a14' : '#d9b36c') + '">✕ ' + esc(T('back')) + '</button></div><div id="nscOvH"></div>';
    document.body.appendChild(o);
    document.getElementById('nscOvX').onclick = function () { o.style.display = 'none'; };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && o.style.display !== 'none') o.style.display = 'none'; });
    var iv2 = window.NCScanner.mount(document.getElementById('nscOvH'), { hideMine: true, verify: true }); if (q) iv2.go(q);
  };
})();

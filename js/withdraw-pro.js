/* withdraw-pro.js v1 — new Withdraw window (3 steps: Amount → Recipient → Review, then processing + receipt).
   SAFE BY DESIGN: it only replaces the look of the old window. When the old #withdrawModal is opened we show this sheet instead.
   If anything fails (script error, missing data) the old window is shown again. Kill switch: localStorage wdp_off=1 or ?wdp=0.
   Server calls are exactly the same as the old flow (action=withdraw), so limits, review, email code (wd-otp.js) and the 24 h hold work as before.
   No timers or polling: it is built only when opened. */
(function () {
  'use strict';
  if (window.__ncWdp) return; window.__ncWdp = 1;
  try { if (localStorage.getItem('wdp_off') === '1' || /[?&]wdp=0/.test(location.search)) return; } catch (e) {}
  var WORKER = window.WORKER_URL || window.WORKER_LOGIN_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';

  /* ───────────── translations ───────────── */
  var K = ['Withdraw', 'Pay from', 'Cash balance', 'Available', 'Max', 'Continue', 'Recipient', 'Bank transfer', 'Card payout', 'Crypto',
    'Review', 'Swipe to confirm', 'Back', 'Withdrawal submitted', 'Done', 'You send', 'Recipient gets', 'To', 'Status', 'Under review',
    'Reference', 'Enter an amount', 'Not enough balance', 'Withdrawal failed', 'Try again', 'Network', 'Wallet address', 'Paste', 'Saved recipients', 'Save this recipient',
    'Account holder name', 'Card holder name', 'Card number', 'Receive as', 'Daily limit left', 'Estimated', 'Amount', 'Worldwide', 'Processing', 'Sent for approval',
    'Check the highlighted field', 'Account number', 'Recipient full name', 'Expiry (MM/YY)', 'First payout to new details may take up to 24 hours for a safety check.', 'Debited', 'Checking details', 'Securing the payout', 'Sending to review', 'Connection error. Please try again.',
    'Close', 'After approval', 'Choose how to receive', 'Step', 'of', 'This amount is above your limit', 'Withdrawals are currently unavailable for this method'];
  var D = {
    da: ['Udbetal', 'Betal fra', 'Kontantsaldo', 'Disponibelt', 'Maks', 'Fortsæt', 'Modtager', 'Bankoverførsel', 'Udbetaling til kort', 'Krypto',
      'Gennemse', 'Stryg for at bekræfte', 'Tilbage', 'Udbetaling sendt', 'Færdig', 'Du sender', 'Modtager får', 'Til', 'Status', 'Under gennemgang',
      'Reference', 'Indtast et beløb', 'Ikke nok saldo', 'Udbetalingen mislykkedes', 'Prøv igen', 'Netværk', 'Wallet-adresse', 'Indsæt', 'Gemte modtagere', 'Gem denne modtager',
      'Kontohaverens navn', 'Kortindehavers navn', 'Kortnummer', 'Modtag som', 'Daglig grænse tilbage', 'Forventet', 'Beløb', 'Hele verden', 'Behandler', 'Sendt til godkendelse',
      'Tjek det markerede felt', 'Kontonummer', 'Modtagerens fulde navn', 'Udløb (MM/ÅÅ)', 'Den første udbetaling til nye oplysninger kan vente op til 24 timer på en sikkerhedskontrol.', 'Trukket', 'Kontrollerer oplysninger', 'Sikrer udbetalingen', 'Sender til gennemgang', 'Forbindelsesfejl. Prøv igen.',
      'Luk', 'Efter godkendelse', 'Vælg, hvordan du vil modtage', 'Trin', 'af', 'Beløbet overstiger din grænse', 'Udbetalinger er i øjeblikket ikke tilgængelige for denne metode'],
    fi: ['Nosta', 'Maksa tililtä', 'Käteissaldo', 'Käytettävissä', 'Maks.', 'Jatka', 'Vastaanottaja', 'Pankkisiirto', 'Nosto kortille', 'Krypto',
      'Tarkista', 'Vahvista liu’uttamalla', 'Takaisin', 'Nosto lähetetty', 'Valmis', 'Lähetät', 'Vastaanottaja saa', 'Vastaanottaja', 'Tila', 'Tarkistettavana',
      'Viite', 'Syötä summa', 'Saldo ei riitä', 'Nosto epäonnistui', 'Yritä uudelleen', 'Verkko', 'Lompakon osoite', 'Liitä', 'Tallennetut vastaanottajat', 'Tallenna tämä vastaanottaja',
      'Tilinomistajan nimi', 'Kortinhaltijan nimi', 'Kortin numero', 'Vastaanota muodossa', 'Päiväraja jäljellä', 'Arvioitu', 'Summa', 'Maailmanlaajuisesti', 'Käsitellään', 'Lähetetty hyväksyttäväksi',
      'Tarkista korostettu kenttä', 'Tilinumero', 'Vastaanottajan koko nimi', 'Voimassa (KK/VV)', 'Ensimmäinen nosto uusiin tietoihin voi odottaa jopa 24 tuntia turvatarkistusta.', 'Veloitettu', 'Tarkistetaan tietoja', 'Suojataan nostoa', 'Lähetetään tarkistettavaksi', 'Yhteysvirhe. Yritä uudelleen.',
      'Sulje', 'Hyväksynnän jälkeen', 'Valitse, miten vastaanotat', 'Vaihe', '/', 'Summa ylittää rajasi', 'Nostot eivät ole tällä hetkellä käytettävissä tälle tavalle'],
    es: ['Retirar', 'Pagar desde', 'Saldo en efectivo', 'Disponible', 'Máx.', 'Continuar', 'Destinatario', 'Transferencia bancaria', 'Retiro a tarjeta', 'Cripto',
      'Revisar', 'Desliza para confirmar', 'Atrás', 'Retiro enviado', 'Hecho', 'Envías', 'El destinatario recibe', 'Para', 'Estado', 'En revisión',
      'Referencia', 'Introduce un importe', 'Saldo insuficiente', 'El retiro ha fallado', 'Inténtalo de nuevo', 'Red', 'Dirección de wallet', 'Pegar', 'Destinatarios guardados', 'Guardar este destinatario',
      'Nombre del titular de la cuenta', 'Nombre del titular de la tarjeta', 'Número de tarjeta', 'Recibir como', 'Límite diario restante', 'Estimado', 'Importe', 'En todo el mundo', 'Procesando', 'Enviado para aprobación',
      'Revisa el campo marcado', 'Número de cuenta', 'Nombre completo del destinatario', 'Caducidad (MM/AA)', 'El primer pago a datos nuevos puede tardar hasta 24 horas por una comprobación de seguridad.', 'Cargado', 'Comprobando los datos', 'Asegurando el pago', 'Enviando a revisión', 'Error de conexión. Inténtalo de nuevo.',
      'Cerrar', 'Tras la aprobación', 'Elige cómo recibir', 'Paso', 'de', 'El importe supera tu límite', 'Los retiros no están disponibles ahora para este método'],
    no: ['Ta ut', 'Betal fra', 'Kontantsaldo', 'Tilgjengelig', 'Maks', 'Fortsett', 'Mottaker', 'Bankoverføring', 'Utbetaling til kort', 'Krypto',
      'Se over', 'Dra for å bekrefte', 'Tilbake', 'Uttak sendt', 'Ferdig', 'Du sender', 'Mottaker får', 'Til', 'Status', 'Under gjennomgang',
      'Referanse', 'Skriv inn et beløp', 'Ikke nok saldo', 'Uttaket mislyktes', 'Prøv igjen', 'Nettverk', 'Lommebokadresse', 'Lim inn', 'Lagrede mottakere', 'Lagre denne mottakeren',
      'Kontoeierens navn', 'Kortinnehaverens navn', 'Kortnummer', 'Motta som', 'Daglig grense igjen', 'Estimert', 'Beløp', 'Hele verden', 'Behandler', 'Sendt til godkjenning',
      'Sjekk det markerte feltet', 'Kontonummer', 'Mottakerens fulle navn', 'Utløp (MM/ÅÅ)', 'Første utbetaling til nye opplysninger kan vente opptil 24 timer på en sikkerhetskontroll.', 'Belastet', 'Kontrollerer opplysninger', 'Sikrer utbetalingen', 'Sender til gjennomgang', 'Tilkoblingsfeil. Prøv igjen.',
      'Lukk', 'Etter godkjenning', 'Velg hvordan du vil motta', 'Trinn', 'av', 'Beløpet overstiger grensen din', 'Uttak er foreløpig ikke tilgjengelig for denne metoden'],
    sv: ['Ta ut', 'Betala från', 'Kontantsaldo', 'Tillgängligt', 'Max', 'Fortsätt', 'Mottagare', 'Banköverföring', 'Utbetalning till kort', 'Krypto',
      'Granska', 'Svep för att bekräfta', 'Tillbaka', 'Uttag skickat', 'Klar', 'Du skickar', 'Mottagaren får', 'Till', 'Status', 'Granskas',
      'Referens', 'Ange ett belopp', 'Otillräckligt saldo', 'Uttaget misslyckades', 'Försök igen', 'Nätverk', 'Plånboksadress', 'Klistra in', 'Sparade mottagare', 'Spara den här mottagaren',
      'Kontoinnehavarens namn', 'Kortinnehavarens namn', 'Kortnummer', 'Ta emot som', 'Kvar av dagsgränsen', 'Beräknad', 'Belopp', 'Över hela världen', 'Behandlar', 'Skickat för godkännande',
      'Kontrollera det markerade fältet', 'Kontonummer', 'Mottagarens fullständiga namn', 'Utgångsdatum (MM/ÅÅ)', 'Första utbetalningen till nya uppgifter kan vänta upp till 24 timmar på en säkerhetskontroll.', 'Debiterat', 'Kontrollerar uppgifter', 'Säkrar utbetalningen', 'Skickar till granskning', 'Anslutningsfel. Försök igen.',
      'Stäng', 'Efter godkännande', 'Välj hur du vill ta emot', 'Steg', 'av', 'Beloppet överstiger din gräns', 'Uttag är för närvarande inte tillgängliga för den här metoden'],
    fr: ['Retirer', 'Payer depuis', 'Solde en espèces', 'Disponible', 'Max', 'Continuer', 'Bénéficiaire', 'Virement bancaire', 'Retrait vers carte', 'Crypto',
      'Vérifier', 'Glissez pour confirmer', 'Retour', 'Retrait envoyé', 'Terminé', 'Vous envoyez', 'Le bénéficiaire reçoit', 'Vers', 'Statut', 'En cours d’examen',
      'Référence', 'Saisissez un montant', 'Solde insuffisant', 'Échec du retrait', 'Réessayer', 'Réseau', 'Adresse du portefeuille', 'Coller', 'Bénéficiaires enregistrés', 'Enregistrer ce bénéficiaire',
      'Nom du titulaire du compte', 'Nom du titulaire de la carte', 'Numéro de carte', 'Recevoir en', 'Plafond quotidien restant', 'Estimé', 'Montant', 'Dans le monde entier', 'Traitement', 'Envoyé pour approbation',
      'Vérifiez le champ en surbrillance', 'Numéro de compte', 'Nom complet du bénéficiaire', 'Expiration (MM/AA)', 'Le premier paiement vers de nouvelles coordonnées peut attendre jusqu’à 24 h pour un contrôle de sécurité.', 'Débité', 'Vérification des informations', 'Sécurisation du paiement', 'Envoi à l’examen', 'Erreur de connexion. Veuillez réessayer.',
      'Fermer', 'Après approbation', 'Choisissez comment recevoir', 'Étape', 'sur', 'Ce montant dépasse votre plafond', 'Les retraits sont actuellement indisponibles pour cette méthode'],
    de: ['Auszahlen', 'Bezahlen von', 'Bargeldguthaben', 'Verfügbar', 'Max', 'Weiter', 'Empfänger', 'Banküberweisung', 'Auszahlung auf Karte', 'Krypto',
      'Prüfen', 'Zum Bestätigen wischen', 'Zurück', 'Auszahlung gesendet', 'Fertig', 'Sie senden', 'Empfänger erhält', 'An', 'Status', 'In Prüfung',
      'Referenz', 'Betrag eingeben', 'Nicht genug Guthaben', 'Auszahlung fehlgeschlagen', 'Erneut versuchen', 'Netzwerk', 'Wallet-Adresse', 'Einfügen', 'Gespeicherte Empfänger', 'Diesen Empfänger speichern',
      'Name des Kontoinhabers', 'Name des Karteninhabers', 'Kartennummer', 'Empfangen als', 'Verbleibendes Tageslimit', 'Voraussichtlich', 'Betrag', 'Weltweit', 'Wird bearbeitet', 'Zur Genehmigung gesendet',
      'Bitte das markierte Feld prüfen', 'Kontonummer', 'Vollständiger Name des Empfängers', 'Ablauf (MM/JJ)', 'Die erste Auszahlung an neue Daten kann bis zu 24 Stunden auf eine Sicherheitsprüfung warten.', 'Abgebucht', 'Angaben werden geprüft', 'Auszahlung wird gesichert', 'Wird zur Prüfung gesendet', 'Verbindungsfehler. Bitte versuchen Sie es erneut.',
      'Schließen', 'Nach Genehmigung', 'Wählen Sie, wie Sie empfangen möchten', 'Schritt', 'von', 'Dieser Betrag liegt über Ihrem Limit', 'Auszahlungen sind für diese Methode derzeit nicht verfügbar'],
    nl: ['Opnemen', 'Betalen van', 'Contant saldo', 'Beschikbaar', 'Max', 'Doorgaan', 'Ontvanger', 'Bankoverschrijving', 'Uitbetaling naar kaart', 'Crypto',
      'Controleren', 'Schuif om te bevestigen', 'Terug', 'Opname verzonden', 'Klaar', 'U verzendt', 'Ontvanger krijgt', 'Naar', 'Status', 'In beoordeling',
      'Referentie', 'Voer een bedrag in', 'Onvoldoende saldo', 'Opname mislukt', 'Probeer opnieuw', 'Netwerk', 'Walletadres', 'Plakken', 'Opgeslagen ontvangers', 'Deze ontvanger opslaan',
      'Naam rekeninghouder', 'Naam kaarthouder', 'Kaartnummer', 'Ontvangen als', 'Resterend daglimiet', 'Verwacht', 'Bedrag', 'Wereldwijd', 'Bezig met verwerken', 'Verzonden ter goedkeuring',
      'Controleer het gemarkeerde veld', 'Rekeningnummer', 'Volledige naam ontvanger', 'Vervaldatum (MM/JJ)', 'De eerste uitbetaling naar nieuwe gegevens kan tot 24 uur wachten op een veiligheidscontrole.', 'Afgeschreven', 'Gegevens controleren', 'Uitbetaling beveiligen', 'Verzenden ter beoordeling', 'Verbindingsfout. Probeer het opnieuw.',
      'Sluiten', 'Na goedkeuring', 'Kies hoe u wilt ontvangen', 'Stap', 'van', 'Dit bedrag overschrijdt uw limiet', 'Opnames zijn momenteel niet beschikbaar voor deze methode']
  };
  var K2 = ['Method', 'Country', 'Bank name', 'Optional', 'Email or mobile', 'Message (optional)', 'Memo / Tag', 'Payouts go only to a card in your own name. We never ask for the CVV code.', 'Usually within minutes after approval', '1–3 business days after approval', 'Same or next business day after approval', '1–3 business days', '3–5 business days', 'Swipe the arrow to the right to confirm', 'Request received', 'Compliance review', 'Approved', 'Sent to the network', 'Sent to the recipient', 'What happens next', 'We will notify you when it is approved.'];
  var D2 = {
    da: ['Metode', 'Land', 'Bankens navn', 'Valgfrit', 'E-mail eller mobil', 'Besked (valgfri)', 'Memo / tag', 'Udbetalinger går kun til et kort i dit eget navn. Vi beder aldrig om CVV-koden.', 'Normalt inden for få minutter efter godkendelse', '1–3 bankdage efter godkendelse', 'Samme eller næste bankdag efter godkendelse', '1–3 bankdage', '3–5 bankdage', 'Stryg pilen til højre for at bekræfte', 'Anmodning modtaget', 'Compliance-gennemgang', 'Godkendt', 'Sendt til netværket', 'Sendt til modtageren', 'Hvad sker der nu', 'Vi giver dig besked, når den er godkendt.'],
    fi: ['Tapa', 'Maa', 'Pankin nimi', 'Valinnainen', 'Sähköposti tai matkapuhelin', 'Viesti (valinnainen)', 'Memo / tunniste', 'Nostot tehdään vain omalle nimellesi olevalle kortille. Emme koskaan pyydä CVV-koodia.', 'Yleensä muutamassa minuutissa hyväksynnän jälkeen', '1–3 pankkipäivää hyväksynnän jälkeen', 'Samana tai seuraavana pankkipäivänä hyväksynnän jälkeen', '1–3 pankkipäivää', '3–5 pankkipäivää', 'Vahvista liu’uttamalla nuolta oikealle', 'Pyyntö vastaanotettu', 'Vaatimustenmukaisuuden tarkistus', 'Hyväksytty', 'Lähetetty verkkoon', 'Lähetetty vastaanottajalle', 'Mitä seuraavaksi tapahtuu', 'Ilmoitamme, kun nosto on hyväksytty.'],
    es: ['Método', 'País', 'Nombre del banco', 'Opcional', 'Correo o móvil', 'Mensaje (opcional)', 'Memo / etiqueta', 'Los pagos solo van a una tarjeta a tu nombre. Nunca pedimos el código CVV.', 'Normalmente en minutos tras la aprobación', '1–3 días hábiles tras la aprobación', 'El mismo día hábil o el siguiente tras la aprobación', '1–3 días hábiles', '3–5 días hábiles', 'Desliza la flecha hacia la derecha para confirmar', 'Solicitud recibida', 'Revisión de cumplimiento', 'Aprobado', 'Enviado a la red', 'Enviado al destinatario', 'Qué ocurre ahora', 'Te avisaremos cuando se apruebe.'],
    no: ['Metode', 'Land', 'Bankens navn', 'Valgfritt', 'E-post eller mobil', 'Melding (valgfri)', 'Memo / tag', 'Utbetalinger går bare til et kort i ditt eget navn. Vi ber aldri om CVV-koden.', 'Vanligvis innen få minutter etter godkjenning', '1–3 bankdager etter godkjenning', 'Samme eller neste bankdag etter godkjenning', '1–3 bankdager', '3–5 bankdager', 'Dra pilen mot høyre for å bekrefte', 'Forespørsel mottatt', 'Compliance-gjennomgang', 'Godkjent', 'Sendt til nettverket', 'Sendt til mottakeren', 'Hva skjer nå', 'Vi varsler deg når det er godkjent.'],
    sv: ['Metod', 'Land', 'Bankens namn', 'Valfritt', 'E-post eller mobil', 'Meddelande (valfritt)', 'Memo / tagg', 'Utbetalningar går bara till ett kort i ditt eget namn. Vi ber aldrig om CVV-koden.', 'Oftast inom några minuter efter godkännande', '1–3 bankdagar efter godkännande', 'Samma eller nästa bankdag efter godkännande', '1–3 bankdagar', '3–5 bankdagar', 'Svep pilen åt höger för att bekräfta', 'Begäran mottagen', 'Compliance-granskning', 'Godkänt', 'Skickat till nätverket', 'Skickat till mottagaren', 'Vad händer nu', 'Vi meddelar dig när det är godkänt.'],
    fr: ['Méthode', 'Pays', 'Nom de la banque', 'Facultatif', 'E-mail ou mobile', 'Message (facultatif)', 'Mémo / tag', 'Les versements vont uniquement vers une carte à votre nom. Nous ne demandons jamais le code CVV.', 'Généralement en quelques minutes après approbation', '1 à 3 jours ouvrés après approbation', 'Le jour ouvré même ou suivant après approbation', '1 à 3 jours ouvrés', '3 à 5 jours ouvrés', 'Faites glisser la flèche vers la droite pour confirmer', 'Demande reçue', 'Examen de conformité', 'Approuvé', 'Envoyé au réseau', 'Envoyé au bénéficiaire', 'Et ensuite', 'Nous vous préviendrons dès l’approbation.'],
    de: ['Methode', 'Land', 'Name der Bank', 'Optional', 'E-Mail oder Handy', 'Nachricht (optional)', 'Memo / Tag', 'Auszahlungen gehen nur auf eine Karte auf Ihren Namen. Wir fragen nie nach dem CVV-Code.', 'Meist innerhalb weniger Minuten nach Genehmigung', '1–3 Werktage nach Genehmigung', 'Am selben oder nächsten Werktag nach Genehmigung', '1–3 Werktage', '3–5 Werktage', 'Wischen Sie den Pfeil nach rechts, um zu bestätigen', 'Anfrage erhalten', 'Compliance-Prüfung', 'Genehmigt', 'An das Netzwerk gesendet', 'An den Empfänger gesendet', 'Wie es weitergeht', 'Wir benachrichtigen Sie, sobald sie genehmigt ist.'],
    nl: ['Methode', 'Land', 'Naam van de bank', 'Optioneel', 'E-mail of mobiel', 'Bericht (optioneel)', 'Memo / tag', 'Uitbetalingen gaan alleen naar een kaart op uw eigen naam. Wij vragen nooit om de CVV-code.', 'Meestal binnen enkele minuten na goedkeuring', '1–3 werkdagen na goedkeuring', 'Dezelfde of volgende werkdag na goedkeuring', '1–3 werkdagen', '3–5 werkdagen', 'Schuif de pijl naar rechts om te bevestigen', 'Aanvraag ontvangen', 'Compliance-controle', 'Goedgekeurd', 'Naar het netwerk verzonden', 'Naar de ontvanger verzonden', 'Wat er nu gebeurt', 'We laten het u weten zodra het is goedgekeurd.']
  };
  K = K.concat(K2); Object.keys(D2).forEach(function (l) { D[l] = D[l].concat(D2[l]); });
  var i18nDone = {};
  function i18nApply() {
    try {
      var N = window.NCI18N; if (!N || !N.add) return; var l = N.lang; if (!l || l === 'en' || i18nDone[l] || !D[l]) return;
      var ok = false, P = ['Settings', 'Cancel', 'Dashboard', 'Transactions', 'Log out']; for (var i = 0; i < P.length; i++) { if (N.t(P[i]) !== P[i]) { ok = true; break; } }
      if (!ok) return; var m = {}; K.forEach(function (k, j) { m[k] = D[l][j]; }); i18nDone[l] = 1; N.add(l, m);
    } catch (e) {}
  }
  function T(x) { try { i18nApply(); return window.NCI18N && NCI18N.t ? NCI18N.t(x) : x; } catch (e) { return x; } }

  /* ───────────── helpers ───────────── */
  var host = null, shadow = null;
  function $(id) { return shadow ? shadow.getElementById(id) : null; }
  function DOC(id) { return document.getElementById(id); }
  function S() { return window.st || {}; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nf(n, d) { d = d == null ? 2 : d; return Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function digits(x) { return String(x == null ? '' : x).replace(/\D/g, ''); }
  function round2(x) { return Math.round(x * 100) / 100; }
  function floor2(x) { return Math.floor(x * 100 + 1e-9) / 100; }
  function trunc(x, d) { var m = Math.pow(10, d); return Math.floor(x * m + 1e-9) / m; }
  function num(s) { var v = parseFloat(String(s == null ? '' : s).replace(/,/g, '.')); return isFinite(v) ? v : 0; }
  function tok() { try { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : localStorage.getItem('session_token'); } catch (e) { return localStorage.getItem('session_token'); } }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  var CURS = ['USD', 'EUR', 'GBP', 'SEK', 'NOK', 'DKK', 'CAD', 'AUD'];
  function rateOf(c) { var s = S(), m = { USD: 1, EUR: s.eurR || 0.92, SEK: s.sekR || 10.45, NOK: s.nokR || 10.5, DKK: s.dkkR || 6.9, GBP: s.gbpR || 0.79, CAD: s.cadR || 1.38, AUD: s.audR || 1.52 }; return m[c] || 1; }
  function price(c) { var s = S(); if (c === 'ETH') return Number(s.ethP) || 0; if (c === 'BTC') return Number(s.btcP) || 0; return 1; }
  function dp(c) { return (c === 'ETH' || c === 'BTC') ? 8 : 2; }
  function pendUsd() { return (S().withdrawals || []).filter(function (w) { return w && w.status === 'pending' && !w.asset; }).reduce(function (a, w) { return a + (Number(w.amount) || 0); }, 0); }
  function pendAsset(c) { return (S().withdrawals || []).filter(function (w) { return w && w.status === 'pending' && w.asset === c; }).reduce(function (a, w) { return a + (Number(w.assetAmount) || 0); }, 0); }
  function holding(c) { return Math.max(0, (Number(S()[c.toLowerCase()]) || 0) - pendAsset(c)); }
  function cashAvail() { return Math.max(0, (Number(S().usd) || 0) - pendUsd()); }
  var COINS = ['BTC', 'ETH', 'USDT', 'USDC'];
  var NETS = { ETH: ['ERC20', 'BEP20'], BTC: ['BTC'], USDT: ['ERC20', 'TRC20', 'BEP20', 'SOL', 'TON'], USDC: ['ERC20', 'BEP20', 'SOL'] };
  var NETN = { ERC20: 'Ethereum (ERC-20)', TRC20: 'Tron (TRC-20)', BEP20: 'BNB Chain (BEP-20)', BTC: 'Bitcoin', SOL: 'Solana', TON: 'TON' };
  var DESTS = [['external', 'External wallet'], ['binance', 'Binance'], ['bybit', 'Bybit'], ['coinbase', 'Coinbase'], ['kraken', 'Kraken']];
  function addrOk(a, n) {
    if (n === 'ERC20' || n === 'BEP20') return /^0x[0-9a-fA-F]{40}$/.test(a);
    if (n === 'TRC20') return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(a);
    if (n === 'BTC') return /^(bc1[0-9a-z]{25,60}|[13][1-9A-HJ-NP-Za-km-z]{25,34})$/.test(a);
    if (n === 'SOL') return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a);
    return /^[A-Za-z0-9_:\-]{40,70}$/.test(a);
  }
  function ibanOk(v) {
    var s = String(v).replace(/\s+/g, '').toUpperCase(); if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
    var r = s.slice(4) + s.slice(0, 4), t = ''; for (var i = 0; i < r.length; i++) { var c = r.charCodeAt(i); t += c >= 65 ? String(c - 55) : r[i]; }
    var rem = 0; for (var j = 0; j < t.length; j += 7) rem = parseInt(String(rem) + t.substr(j, 7), 10) % 97; return rem === 1;
  }
  function luhn(n) { var s = 0, alt = false; for (var i = n.length - 1; i >= 0; i--) { var d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9; } s += d; alt = !alt; } return s % 10 === 0; }
  function brand(n) { n = digits(n); if (/^4/.test(n)) return 'Visa'; if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard'; if (/^3[47]/.test(n)) return 'Amex'; return ''; }
  var CA_BANKS = { '001': 'BMO', '002': 'Scotiabank', '003': 'RBC Royal Bank', '004': 'TD Canada Trust', '006': 'National Bank', '010': 'CIBC', '016': 'HSBC Canada', '030': 'Canadian Western Bank', '039': 'Laurentian Bank', '219': 'ATB Financial', '614': 'Tangerine', '815': 'Desjardins', '829': 'Desjardins' };
  var AU_BANKS = { '01': 'ANZ', '03': 'Westpac', '73': 'Westpac', '06': 'Commonwealth Bank', '08': 'NAB', '11': 'St.George', '30': 'Bankwest', '18': 'Macquarie', '92': 'ING' };

  /* ───────────── icons (vector) ───────────── */
  var IC = {
    BTC: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#F7931A"/><path d="M9.6 7.4h4a2.2 2.2 0 010 4.4h-4zm0 4.4h4.5a2.4 2.4 0 010 4.8H9.6zM11.6 5.6v1.8M11.6 16.6v1.8M13.6 5.6v1.8M13.6 16.6v1.8" fill="none" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    ETH: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#627EEA"/><path d="M12 4l-5.2 8.3L12 15.4l5.2-3.1z" fill="#fff" fill-opacity=".92"/><path d="M12 16.6l-5.2-3.1L12 20l5.2-6.5z" fill="#fff" fill-opacity=".7"/></svg>',
    USDT: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#26A17B"/><path d="M7.2 7.6h9.6M12 7.6v9.2" stroke="#fff" stroke-width="2" stroke-linecap="round"/><ellipse cx="12" cy="12.2" rx="5.6" ry="1.9" fill="none" stroke="#fff" stroke-width="1.2"/></svg>',
    USDC: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#2775CA"/><circle cx="12" cy="12" r="7.2" fill="none" stroke="#fff" stroke-width="1.3"/><text x="12" y="16" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="11" fill="#fff">$</text></svg>',
    CASH: '<svg viewBox="0 0 24 24"><defs><linearGradient id="wdpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34D399"/><stop offset="1" stop-color="#059669"/></linearGradient></defs><circle cx="12" cy="12" r="12" fill="url(#wdpg)"/><text x="12" y="16.6" text-anchor="middle" font-family="Arial,sans-serif" font-weight="800" font-size="13" fill="#fff">$</text></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-5 9 5v2H3zM5 11v7M9.5 11v7M14.5 11v7M19 11v7M3 20h18"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6 15h4"/></svg>',
    crypto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 8.5h3.2a1.7 1.7 0 010 3.4H9.5zm0 3.4h3.6a1.8 1.8 0 010 3.6H9.5zM11 7v1.5M11 15.5V17M13 7v1.5M13 15.5V17"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/></svg>',
    CA: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#e8112d"/><rect x="22.5" width="7.5" height="20" fill="#e8112d"/><path d="M15 3l1.6 3.2 2.2-.8-.9 4.4 2.1-1.3.4 1.5-3.2 2.9.3 1.1-3.4-.4v3.2h-.2v-3.2l-3.4.4.3-1.1-3.2-2.9.4-1.5 2.1 1.3-.9-4.4 2.2.8z" fill="#e8112d"/></svg>',
    AU: '<svg viewBox="0 0 30 20"><rect width="30" height="20" fill="#012169"/><path d="M0 0l15 10M15 0L0 10" stroke="#fff" stroke-width="2"/><path d="M7.5 0v10M0 5h15" stroke="#fff" stroke-width="3.4"/><path d="M7.5 0v10M0 5h15" stroke="#c8102e" stroke-width="2"/><g fill="#fff"><circle cx="7.5" cy="15.2" r="1.7"/><circle cx="22" cy="4.5" r="1"/><circle cx="26" cy="9" r="1"/><circle cx="22" cy="16" r="1.2"/><circle cx="18" cy="10" r="1"/></g></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="#04121a" stroke-width="1" stroke-linejoin="round"><path d="M9 3.5a1.5 1.5 0 013 0V10l2.2.5a2.6 2.6 0 011.9 1.7l1.2 4.2A5 5 0 0112.500 22h-1.700a5 5 0 01-3.900-1.900l-3-3.700a1.700 1.700 0 012.600-2.100L9 15.800z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>'
  };
  function coinIc(c) { return '<i class="wdp-ic">' + (IC[c] || IC.CASH) + '</i>'; }

  /* methods */
  var RAIL = {
    etransfer: { cur: 'CAD', flag: 'CA', name: 'Interac e-Transfer', sub: 'Email or mobile', eta: 'Usually within minutes after approval', color: '#FFD23F' },
    eft: { cur: 'CAD', flag: 'CA', name: 'Canadian bank', sub: 'Institution · transit · account', eta: '1–3 business days after approval', color: '#FF5D5D' },
    payid: { cur: 'AUD', flag: 'AU', name: 'PayID', sub: 'Email, mobile or ABN', eta: 'Usually within minutes after approval', color: '#2DD4BF' },
    bsb: { cur: 'AUD', flag: 'AU', name: 'Australian bank', sub: 'BSB + account number', eta: 'Same or next business day after approval', color: '#60A5FA' }
  };
  var STDM = { iban: { name: 'Bank transfer', sub: 'IBAN · SWIFT', ic: 'bank', eta: '1–3 business days' }, card: { name: 'Card payout', sub: 'Visa · Mastercard', ic: 'card', eta: '3–5 business days' }, crypto: { name: 'Crypto', sub: 'BTC · ETH · USDT', ic: 'crypto', eta: 'After approval' } };
  function isRail(m) { return !!RAIL[m]; }
  function limKey(m) { return m === 'crypto' ? 'crypto' : m === 'card' ? 'card' : 'bank'; }
  function userCountry() {
    var s = S(), v = s.verification, c = v && v.personalInfo && v.personalInfo.country; c = String(c || (s.user && s.user.country) || '').toUpperCase();
    if (c === 'CANADA') c = 'CA'; if (c === 'AUSTRALIA') c = 'AU';
    var cc = String(s.currency || '').toUpperCase(); return (c === 'CA' || c === 'AU') ? c : (cc === 'CAD' ? 'CA' : cc === 'AUD' ? 'AU' : '');
  }

  /* ───────────── state ───────────── */
  var X, root, open = false, broken = false, busy = false, payees = null, limits = null;
  function fresh() {
    var d = String(S().currency || 'USD').toUpperCase();
    X = { step: 1, src: 'CASH', cur: CURS.indexOf(d) > -1 ? d : 'USD', amt: '', method: 'iban', coin: 'ETH', net: 'ERC20', dest: 'external', pid: 'email', f: {}, save: false, err: '', limErr: '' };
    var s = S().user; if (s && (s.firstName || s.name)) { /* name prefill left empty on purpose: the recipient can be someone else */ }
  }
  function usdVal() { var v = num(X.amt); return X.src === 'CASH' ? v / rateOf(X.cur) : v * price(X.src); }
  function maxVal() { return X.src === 'CASH' ? floor2(cashAvail() * rateOf(X.cur)) : trunc(holding(X.src), dp(X.src)); }
  function usdFinal() { var u = round2(usdVal()); if (X.src === 'CASH' && u > cashAvail()) u = floor2(cashAvail()); return u; }
  function unit() { return X.src === 'CASH' ? X.cur : X.src; }
  function api(action, body) {
    return fetch(WORKER + '?action=' + action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok() }, body || {})) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: T('Connection error. Please try again.') }; });
  }

  /* ───────────── styles ───────────── */
  function cssText() {
    var s = { textContent: '' };
    s.textContent =
      ':host{all:initial}' +
      '#wdp{--bg:#0B1220;--pan:#111827;--pan2:#1A1F2E;--bd:rgba(255,255,255,.08);--tx:#F1F5F9;--mu:#94A3B8;--pri:#00E5FF;--pri2:#8B5CF6;--ok:#10B981;--bad:#F87171;--warn:#F59E0B;--fld:rgba(255,255,255,.05);position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,6,12,.72);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;animation:wdpF .2s ease}' +
      '#wdp[data-th="light"]{--bg:#F6F8FC;--pan:#FFFFFF;--pan2:#EEF2F8;--bd:rgba(15,23,42,.10);--tx:#0F172A;--mu:#64748B;--pri:#0891B2;--pri2:#7C3AED;--ok:#059669;--bad:#DC2626;--warn:#B45309;--fld:rgba(15,23,42,.04);background:rgba(15,23,42,.45)}' +
      '@keyframes wdpF{from{opacity:0}to{opacity:1}}@keyframes wdpU{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
      '#wdp *{box-sizing:border-box}#wdp button{font-family:inherit}' +
      '#wdp .sh{position:relative;width:100%;max-width:440px;height:min(790px,calc(100vh - 32px));height:min(790px,calc(100dvh - 32px));display:flex;flex-direction:column;background:radial-gradient(120% 55% at 50% -12%,rgba(0,229,255,.11),transparent 62%),radial-gradient(90% 50% at 100% 0,rgba(139,92,246,.10),transparent 60%),var(--bg);color:var(--tx);border:1px solid var(--bd);border-radius:28px;overflow:hidden;box-shadow:0 40px 120px rgba(0,0,0,.55);animation:wdpU .28s ease}' +
      '@media(max-width:560px){#wdp{padding:0;background:var(--bg)}#wdp .sh{max-width:none;height:100vh;height:100dvh;border-radius:0;border:0;box-shadow:none}}' +
      '#wdp .hd{display:flex;align-items:center;gap:10px;padding:16px 18px 8px;flex:none}#wdp .hd h2{flex:1;text-align:center;margin:0;font-size:16px;font-weight:700;letter-spacing:.2px}' +
      '#wdp .rb{width:38px;height:38px;border-radius:50%;border:1px solid var(--bd);background:var(--fld);color:var(--tx);display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none;transition:.15s}#wdp .rb:hover{background:var(--pan2)}#wdp .rb svg{width:18px;height:18px}#wdp .rb[hidden]{visibility:hidden;display:flex}' +
      '#wdp .pr{display:flex;gap:6px;padding:4px 22px 6px;flex:none}#wdp .pr i{flex:1;height:4px;border-radius:9px;background:var(--bd);transition:.3s}#wdp .pr i.d{background:linear-gradient(90deg,var(--pri),var(--pri2))}' +
      '#wdp .bd{flex:1;overflow-y:auto;overflow-x:hidden;padding:6px 20px 14px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}#wdp .ft{flex:none;padding:10px 20px calc(16px + env(safe-area-inset-bottom));border-top:1px solid transparent}' +
      '#wdp .lb{font-size:11px;letter-spacing:1.2px;font-weight:700;color:var(--mu);text-transform:uppercase;margin:16px 2px 8px}' +
      '#wdp .cta{width:100%;border:0;border-radius:99px;padding:16px;font-size:16px;font-weight:700;color:#04121a;cursor:pointer;background:linear-gradient(135deg,#00d4ff,#a855f7);box-shadow:0 10px 30px rgba(0,212,255,.22);transition:transform .15s,opacity .15s}#wdp .cta:active{transform:scale(.985)}#wdp .cta:disabled{opacity:.45;cursor:not-allowed;box-shadow:none}' +
      '#wdp .ic,#wdp .wdp-ic{display:inline-flex;width:30px;height:30px;flex:none}#wdp .wdp-ic svg{width:100%;height:100%;display:block;border-radius:50%}' +
      '#wdp .src{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;margin:0 -2px;scrollbar-width:none}#wdp .src::-webkit-scrollbar{display:none}' +
      '#wdp .chip{flex:none;display:flex;align-items:center;gap:9px;padding:9px 14px 9px 10px;border-radius:16px;border:1px solid var(--bd);background:var(--fld);color:var(--tx);cursor:pointer;text-align:left;transition:.15s}#wdp .chip b{display:block;font-size:13px}#wdp .chip small{display:block;color:var(--mu);font-size:11px;margin-top:1px;font-variant-numeric:tabular-nums}#wdp .chip.on{border-color:var(--pri);background:linear-gradient(135deg,rgba(0,229,255,.12),rgba(139,92,246,.12));box-shadow:0 0 0 1px var(--pri) inset}' +
      '#wdp .big{text-align:center;margin:14px 0 4px}#wdp .big .row{display:flex;align-items:baseline;justify-content:center;gap:8px}#wdp .amt{border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;height:auto!important;margin:0!important;width:100%;max-width:300px;text-align:center;background:none;border:0;outline:0;color:var(--tx);font-size:52px;font-weight:800;letter-spacing:-1.5px;font-variant-numeric:tabular-nums;padding:0;min-width:0}#wdp .amt::placeholder{color:var(--mu);opacity:.45}' +
      '#wdp .un{font-size:16px;font-weight:700;color:var(--mu)}#wdp .eq{min-height:20px;color:var(--mu);font-size:13px;font-variant-numeric:tabular-nums}#wdp .eq.bad{color:var(--bad)}' +
      '#wdp .cur{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:10px 0 2px}#wdp .cur button{padding:6px 11px;border-radius:99px;border:1px solid var(--bd);background:transparent;color:var(--mu);font-size:12px;font-weight:700;cursor:pointer}#wdp .cur button.on{background:var(--pri);border-color:var(--pri);color:#04121a}' +
      '#wdp .pc{display:flex;gap:8px;margin:14px 0 4px}#wdp .pc button{flex:1;padding:10px 0;border-radius:12px;border:1px solid var(--bd);background:var(--fld);color:var(--tx);font-size:13px;font-weight:700;cursor:pointer}#wdp .pc button:hover{border-color:var(--pri)}' +
      '#wdp .wav{display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding:13px 16px;border-radius:16px;background:var(--pan);border:1px solid var(--bd);font-size:13px;color:var(--mu)}#wdp .wav b{color:var(--tx);font-variant-numeric:tabular-nums}' +
      '#wdp .mg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#wdp .mg.two{grid-template-columns:1fr 1fr}#wdp .mt{position:relative;padding:12px 8px;border-radius:16px;border:1px solid var(--bd);background:var(--fld);color:var(--tx);cursor:pointer;text-align:center;transition:.15s;min-width:0}#wdp .mt:hover{border-color:var(--pri)}#wdp .mt svg{width:24px;height:24px;color:var(--pri)}#wdp .mt .fl{display:block;width:30px;height:20px;margin:2px auto 0;border-radius:4px;overflow:hidden}#wdp .mt .fl svg{width:100%;height:100%;color:inherit}' +
      '#wdp .mt b{display:block;font-size:12.5px;margin-top:6px}#wdp .mt small{display:block;font-size:10.5px;color:var(--mu);margin-top:2px}#wdp .mt.on{border-color:var(--pri);background:linear-gradient(135deg,rgba(0,229,255,.12),rgba(139,92,246,.12));box-shadow:0 0 0 1px var(--pri) inset}' +
      '#wdp .gh{display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:1.1px;font-weight:700;color:var(--mu);text-transform:uppercase;margin:16px 2px 8px}#wdp .gh .fl{width:20px;height:14px;border-radius:3px;overflow:hidden;display:inline-block}#wdp .gh .fl svg{width:100%;height:100%}' +
      '#wdp .f{position:relative;margin-top:10px}#wdp .f label{display:block;font-size:10.5px;letter-spacing:1px;font-weight:700;color:var(--mu);text-transform:uppercase;margin:0 0 5px 3px}#wdp .f input,#wdp .f select{width:100%;padding:14px 15px;border-radius:15px;border:1px solid var(--bd);background:var(--fld);color:var(--tx);font-size:16px;font-family:inherit;outline:0;transition:border-color .15s,box-shadow .15s;-webkit-appearance:none;appearance:none}' +
      '#wdp .f input:focus,#wdp .f select:focus{border-color:var(--pri);box-shadow:0 0 0 3px rgba(0,229,255,.14)}#wdp .f input.bad{border-color:var(--bad);box-shadow:0 0 0 3px rgba(248,113,113,.14)}#wdp .f input.ok{border-color:rgba(16,185,129,.6)}#wdp .f .hint{font-size:12px;color:var(--ok);margin:5px 3px 0;min-height:0}' +
      '#wdp .f select{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath d=\'M1 1l5 5 5-5\' fill=\'none\' stroke=\'%2394A3B8\' stroke-width=\'2\' stroke-linecap=\'round\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 15px center;padding-right:38px}#wdp .f select option{background:#111827;color:#F1F5F9}#wdp[data-th="light"] .f select option{background:#fff;color:#0F172A}' +
      '#wdp .r2{display:flex;gap:10px}#wdp .r2>*{flex:1;min-width:0}#wdp .pst{position:absolute;right:8px;bottom:8px;padding:7px 12px;border-radius:99px;border:0;background:rgba(0,229,255,.14);color:var(--pri);font-size:12px;font-weight:700;cursor:pointer}' +
      '#wdp .sv{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 4px;scrollbar-width:none}#wdp .sv::-webkit-scrollbar{display:none}#wdp .sv button{flex:none;padding:8px 13px;border-radius:99px;border:1px solid var(--bd);background:var(--fld);color:var(--tx);font-size:12.5px;font-weight:600;cursor:pointer}' +
      '#wdp .seg{display:flex;gap:6px}#wdp .seg button{flex:1;padding:10px 6px;border-radius:12px;border:1px solid var(--bd);background:var(--fld);color:var(--tx);font-size:12.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px}#wdp .seg button .wdp-ic{width:20px;height:20px}#wdp .seg button.on{border-color:var(--pri);background:rgba(0,229,255,.12);box-shadow:0 0 0 1px var(--pri) inset}' +
      '#wdp .cv{margin:12px 0 4px;border-radius:20px;padding:16px 18px;height:140px;position:relative;color:#fff;background:linear-gradient(135deg,#0b3b57,#3b2a7a 70%,#5b3aa8);box-shadow:0 14px 34px rgba(60,40,140,.35),inset 0 1px rgba(255,255,255,.2)}#wdp .cv .n{font-size:18px;letter-spacing:2px;margin-top:34px;font-weight:600;font-variant-numeric:tabular-nums}#wdp .cv .s{display:flex;justify-content:space-between;font-size:10.5px;color:#cbd5e1;margin-top:12px;text-transform:uppercase;letter-spacing:.5px}#wdp .cv .t{display:flex;justify-content:space-between;font-size:12px;font-weight:700;letter-spacing:1px}' +
      '#wdp .nt{margin-top:12px;padding:12px 14px;border-radius:14px;font-size:12.5px;line-height:1.45;background:rgba(0,229,255,.07);border:1px solid rgba(0,229,255,.2);color:var(--tx)}#wdp .nt.w{background:rgba(245,158,11,.09);border-color:rgba(245,158,11,.32)}#wdp .nt.e{background:rgba(248,113,113,.10);border-color:rgba(248,113,113,.4)}' +
      '#wdp .sm{margin-top:6px;border-radius:20px;background:var(--pan);border:1px solid var(--bd);padding:4px 16px}#wdp .sm div{display:flex;justify-content:space-between;gap:14px;padding:12px 0;font-size:13.5px;border-bottom:1px dashed var(--bd)}#wdp .sm div:last-child{border:0}#wdp .sm span{color:var(--mu);flex:none}#wdp .sm b{text-align:right;overflow-wrap:anywhere;font-weight:650;font-variant-numeric:tabular-nums}' +
      '#wdp .hero{text-align:center;margin:8px 0 6px}#wdp .hero .a{font-size:38px;font-weight:800;letter-spacing:-1px;font-variant-numeric:tabular-nums}#wdp .hero .s{color:var(--mu);font-size:13px;margin-top:2px}' +
      '#wdp .ck{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:13px;color:var(--tx);cursor:pointer;user-select:none}#wdp .ck input{width:18px;height:18px;accent-color:var(--pri)}' +
      '#wdp .sl{position:relative;height:60px;border-radius:99px;background:var(--pan2);border:1px solid var(--bd);overflow:hidden;user-select:none;touch-action:none}#wdp .sl .fl{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(90deg,rgba(0,212,255,.35),rgba(168,85,247,.35))}#wdp .sl .tx{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;color:var(--mu);pointer-events:none;padding-left:40px}' +
      '#wdp .sl .chv{display:inline-flex;margin-left:8px;letter-spacing:-2px}#wdp .sl .chv i{font-style:normal;font-size:22px;line-height:1;animation:wdpCh 1.4s infinite;opacity:.25}#wdp .sl .chv i:nth-child(2){animation-delay:.18s}#wdp .sl .chv i:nth-child(3){animation-delay:.36s}@keyframes wdpCh{0%,100%{opacity:.2}40%{opacity:1;color:var(--pri)}}' +
      '#wdp .sl .hn{animation:wdpNg 2.4s ease-in-out infinite}#wdp .sl.dr .hn,#wdp .sl.dn .hn{animation:none}@keyframes wdpNg{0%,55%,100%{transform:translateX(0)}70%{transform:translateX(16px)}85%{transform:translateX(4px)}}' +
      '#wdp .sl .hd2{position:absolute;top:30px;left:30px;width:34px;height:34px;pointer-events:none;opacity:0;color:var(--tx);filter:drop-shadow(0 4px 6px rgba(0,0,0,.35));animation:wdpHd 3.6s ease-in-out infinite;animation-delay:.6s}#wdp .sl .hd2 svg{width:100%;height:100%}#wdp .sl.dr .hd2,#wdp .sl.dn .hd2{display:none}' +
      '@keyframes wdpHd{0%{opacity:0;transform:translateX(0) scale(1)}10%{opacity:1;transform:translateX(0) scale(.92)}25%{opacity:1;transform:translateX(0) scale(1)}70%{opacity:1;transform:translateX(var(--wd,180px)) scale(1)}85%{opacity:0;transform:translateX(var(--wd,180px)) scale(1)}100%{opacity:0}}' +
      '#wdp .swh{margin:10px 4px 0;text-align:center;font-size:12.5px;color:var(--mu);transition:color .2s}#wdp .sl.tp~.swh{color:var(--warn);font-weight:700}#wdp .sl.tp .hn{animation:wdpSk .5s ease}@keyframes wdpSk{0%,100%{transform:translateX(0)}25%{transform:translateX(22px)}50%{transform:translateX(4px)}75%{transform:translateX(16px)}}' +
      '#wdp .sl .hn{position:absolute;top:5px;left:5px;width:50px;height:50px;border-radius:50%;background:linear-gradient(135deg,#00d4ff,#a855f7);color:#04121a;display:flex;align-items:center;justify-content:center;cursor:grab;touch-action:none;box-shadow:0 6px 18px rgba(0,212,255,.3)}#wdp .sl .hn svg{width:22px;height:22px}#wdp .sl.dis{opacity:.5;pointer-events:none}' +
      '#wdp .pcs{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:100%;padding:8px 0 4px;text-align:center}' +
      '#wdp .scn{position:relative;width:100%;max-width:380px;aspect-ratio:320/190;margin:0 auto}#wdp .scn svg.sc{position:absolute;inset:0;width:100%;height:100%;overflow:visible}' +
      '#wdp .scn .flow{stroke-dasharray:2 8;animation:wdpFl 1s linear infinite}@keyframes wdpFl{to{stroke-dashoffset:-20}}' +
      '#wdp .nd{position:absolute;top:50%;width:25%;max-width:92px;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--pan);border:1px solid var(--bd);box-shadow:0 12px 40px rgba(0,229,255,.18)}#wdp .nd.l{left:15%}#wdp .nd.r{left:85%}' +
      '#wdp .nd .wdp-ic{width:56%;height:56%}#wdp .nd .wdp-ic svg{border-radius:50%}#wdp .nd .mi{width:52%;height:52%;color:var(--pri)}#wdp .nd .mi svg{width:100%;height:100%}' +
      '#wdp .nd .rr{position:absolute;inset:-6px;border-radius:50%;border:2px solid var(--pri);opacity:0;animation:wdpRp 2.4s ease-out infinite}#wdp .nd .rr.b{animation-delay:.8s;border-color:var(--pri2)}#wdp .nd .rr.c{animation-delay:1.6s}@keyframes wdpRp{0%{transform:scale(.85);opacity:.7}100%{transform:scale(1.7);opacity:0}}' +
      '#wdp .nd.r .sp{position:absolute;inset:-5px;border-radius:50%;border:3px solid transparent;border-top-color:var(--pri);border-right-color:var(--pri2);animation:wdpS 1.1s linear infinite}' +
      '#wdp .tt{font-size:21px;font-weight:800;margin-top:10px}#wdp .ss{color:var(--mu);font-size:14px;margin-top:4px;font-variant-numeric:tabular-nums}' +
      '#wdp .pbar{width:100%;max-width:340px;height:8px;border-radius:9px;background:var(--bd);overflow:hidden;margin:20px auto 0}#wdp .pbar i{display:block;height:100%;width:0;border-radius:9px;background:linear-gradient(90deg,#00d4ff,#a855f7);transition:width .7s cubic-bezier(.3,.8,.3,1);box-shadow:0 0 14px rgba(0,212,255,.6)}#wdp .pct{font-size:13px;font-weight:700;color:var(--pri);margin-top:7px;font-variant-numeric:tabular-nums}' +
      '#wdp .sts{width:100%;max-width:340px;margin:20px auto 0}' +
      '#wdp .tl{margin:14px 2px 0;padding:6px 16px;border-radius:20px;background:var(--pan);border:1px solid var(--bd);text-align:left}#wdp .tl .h{font-size:11px;letter-spacing:1.2px;font-weight:700;color:var(--mu);text-transform:uppercase;padding:12px 0 4px}#wdp .ti{position:relative;display:flex;gap:14px;padding:10px 0 12px;color:var(--mu)}#wdp .ti:not(:last-child):after{content:"";position:absolute;left:11px;top:34px;bottom:-2px;width:2px;background:var(--bd)}#wdp .ti.done:not(:last-child):after{background:var(--ok)}' +
      '#wdp .ti i{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--bd);display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;font-weight:800}#wdp .ti b{display:block;font-size:14px;color:var(--tx)}#wdp .ti small{display:block;font-size:12px;margin-top:2px}#wdp .ti.pd b{color:var(--mu);font-weight:600}' +
      '#wdp .ti.done i{background:var(--ok);border-color:var(--ok);color:#fff}#wdp .ti.act i{border-color:var(--pri);position:relative}#wdp .ti.act i:before{content:"";position:absolute;inset:-2px;border-radius:50%;border:2px solid var(--pri);animation:wdpRp 1.8s ease-out infinite}#wdp .ti.act i:after{content:"";width:8px;height:8px;border-radius:50%;background:var(--pri)}' +
      '#wdp .rg{width:96px;height:96px;margin:0 auto 20px;position:relative}#wdp .rg svg{width:96px;height:96px;animation:wdpS 1.2s linear infinite}@keyframes wdpS{to{transform:rotate(360deg)}}#wdp .rg .wdp-ic,#wdp .rg .m{position:absolute;inset:0;margin:auto;width:40px;height:40px;display:flex;align-items:center;justify-content:center;color:var(--pri)}#wdp .rg .m svg{width:30px;height:30px}' +
      '#wdp .sts{display:flex;flex-direction:column;gap:11px;text-align:left;max-width:340px;width:100%;margin:20px auto 0}#wdp .sts div{display:flex;align-items:center;gap:11px;font-size:14px;color:var(--mu);transition:.3s}#wdp .sts div:before{content:"";width:16px;height:16px;border-radius:50%;border:2px solid currentColor;flex:none}#wdp .sts div.on{color:var(--tx)}#wdp .sts div.on:before{border-top-color:transparent;animation:wdpS .8s linear infinite}#wdp .sts div.ok{color:var(--ok)}#wdp .sts div.ok:before{background:var(--ok);border-color:var(--ok);box-shadow:inset 0 0 0 3px var(--bg)}' +
      '#wdp .okc{width:92px;height:92px;margin:10px auto 14px}#wdp .okc circle{stroke-dasharray:252;stroke-dashoffset:252;animation:wdpD .7s .05s ease forwards}#wdp .okc path{stroke-dasharray:60;stroke-dashoffset:60;animation:wdpD .45s .6s ease forwards}@keyframes wdpD{to{stroke-dashoffset:0}}' +
      '#wdp .cf{position:absolute;inset:0;pointer-events:none;overflow:hidden}#wdp .cf i{position:absolute;top:-12px;width:7px;height:12px;border-radius:2px;opacity:0;animation:wdpC 1.9s ease-in forwards}@keyframes wdpC{10%{opacity:1}100%{transform:translateY(780px) rotate(540deg);opacity:0}}' +
      '#wdp .pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700;background:rgba(245,158,11,.15);color:var(--warn)}' +
      '@media (prefers-reduced-motion:reduce){#wdp *{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}#wdp .okc circle,#wdp .okc path{stroke-dashoffset:0!important}}';
    return s.textContent;
  }
  function pageCss() {
    if (DOC('wdpCss')) return; var st = document.createElement('style'); st.id = 'wdpCss';
    st.textContent = 'html.wdp-on #withdrawModal,html.wdp-on #holSnow{display:none!important}html.wdp-lock,html.wdp-lock body{overflow:hidden!important}'; document.head.appendChild(st);
  }

  /* ───────────── pieces ───────────── */
  function fld(k, label, ph, extra) {
    var v = X.f[k] == null ? '' : X.f[k];
    return '<div class="f" data-fk="' + k + '"><label for="wdpf_' + k + '">' + T(label) + '</label><input id="wdpf_' + k + '" data-k="' + k + '" value="' + esc(v) + '" placeholder="' + esc(ph === 'Optional' ? T('Optional') : (ph || '')) + '" autocomplete="off" autocapitalize="off" spellcheck="false" ' + (extra || '') + '><div class="hint" id="wdph_' + k + '"></div></div>';
  }
  function head() {
    var dots = ''; for (var i = 1; i <= 3; i++) dots += '<i class="' + (i <= X.step ? 'd' : '') + '"></i>';
    var titles = { 1: 'Withdraw', 2: 'Recipient', 3: 'Review' };
    return '<div class="hd"><button class="rb" data-a="back" ' + (X.step > 1 ? '' : 'hidden') + ' aria-label="' + T('Back') + '">' + IC.back + '</button><h2>' + T(titles[X.step] || 'Withdraw') + '</h2><button class="rb" data-a="close" aria-label="' + T('Close') + '">' + IC.x + '</button></div><div class="pr" aria-label="' + T('Step') + ' ' + X.step + ' ' + T('of') + ' 3">' + dots + '</div>';
  }
  function srcChips() {
    var h = '<div class="src" role="tablist">' + '<button type="button" class="chip' + (X.src === 'CASH' ? ' on' : '') + '" data-src="CASH">' + coinIc('CASH') + '<span><b>' + T('Cash balance') + '</b><small>$' + nf(cashAvail()) + '</small></span></button>';
    COINS.forEach(function (c) { var hv = holding(c); if (hv > 0) h += '<button type="button" class="chip' + (X.src === c ? ' on' : '') + '" data-src="' + c + '">' + coinIc(c) + '<span><b>' + c + '</b><small>' + nf(trunc(hv, dp(c)), dp(c)) + '</small></span></button>'; });
    return h + '</div>';
  }
  function curRow() {
    if (X.src !== 'CASH') return '';
    return '<div class="cur">' + CURS.map(function (c) { return '<button type="button" data-cur="' + c + '" class="' + (X.cur === c ? 'on' : '') + '">' + c + '</button>'; }).join('') + '</div>';
  }

  /* ───────────── step 1: amount ───────────── */
  function s1() {
    var big = X.amt.length > 9 ? ' style="font-size:36px"' : '';
    return head() + '<div class="bd"><div class="lb" style="margin-top:6px">' + T('Pay from') + '</div>' + srcChips() +
      '<div class="big"><div class="row"><input class="amt" id="wdpAmt" inputmode="decimal" autocomplete="off" placeholder="0" value="' + esc(X.amt) + '" aria-label="' + T('Amount') + '"' + big + '><span class="un" id="wdpUn">' + esc(unit()) + '</span></div><div class="eq" id="wdpEq"></div></div>' + curRow() +
      '<div class="pc"><button type="button" data-pc="25">25%</button><button type="button" data-pc="50">50%</button><button type="button" data-pc="75">75%</button><button type="button" data-pc="100">' + T('Max') + '</button></div>' +
      '<div class="wav"><span>' + T('Available') + '</span><b id="wdpAv"></b></div><div class="nt e" id="wdpE" style="display:none"></div></div>' +
      '<div class="ft"><button class="cta" data-a="next1">' + T('Continue') + '</button></div>';
  }
  function patchAmt() {
    var eq = $('wdpEq'), av = $('wdpAv'); if (!eq) return;
    var v = num(X.amt), u = usdVal(), mx = maxVal();
    if (av) av.textContent = nf(mx, X.src === 'CASH' ? 2 : dp(X.src)) + ' ' + unit();
    var over = v > mx + 1e-9;
    if (!(v > 0)) { eq.className = 'eq'; eq.textContent = ' '; }
    else if (over) { eq.className = 'eq bad'; eq.textContent = T('Not enough balance'); }
    else { eq.className = 'eq'; eq.textContent = X.src === 'CASH' ? (X.cur === 'USD' ? '' : '≈ $' + nf(u)) : '≈ $' + nf(u); }
    var a = $('wdpAmt'); if (a) a.style.fontSize = X.amt.length > 9 ? '36px' : '';
  }

  /* ───────────── step 2: recipient ───────────── */
  function methodTiles() {
    var cashOnly = X.src === 'CASH', bh = !!(S().user && S().user.bankHidden), uc = userCountry(), h = '';
    function stdT(k) { var m = STDM[k]; return '<button type="button" class="mt' + (X.method === k ? ' on' : '') + '" data-m="' + k + '">' + IC[m.ic] + '<b>' + T(m.name) + '</b></button>'; }
    function railT(k) { var m = RAIL[k]; return '<button type="button" class="mt' + (X.method === k ? ' on' : '') + '" data-m="' + k + '"><span class="fl">' + IC[m.flag] + '</span><b>' + m.name + '</b><small>' + m.cur + '</small></button>'; }
    var std = '<div class="gh">' + T('Worldwide') + '</div><div class="mg">' + (bh ? '' : stdT('iban')) + stdT('card') + stdT('crypto') + '</div>';
    var ca = '<div class="gh"><span class="fl">' + IC.CA + '</span>Canada</div><div class="mg two">' + railT('etransfer') + railT('eft') + '</div>';
    var au = '<div class="gh"><span class="fl">' + IC.AU + '</span>Australia</div><div class="mg two">' + railT('payid') + railT('bsb') + '</div>';
    if (!cashOnly) return '<div class="gh">' + T('Worldwide') + '</div><div class="mg two" style="grid-template-columns:1fr">' + stdT('crypto') + '</div>';
    return uc === 'CA' ? ca + au + std : uc === 'AU' ? au + ca + std : std + ca + au;
  }
  function savedRow() {
    if (!payees || !payees.length) return '';
    var list = payees.filter(function (p) { return p.method === X.method && (p.method === 'iban' || p.method === 'crypto'); });
    if (!list.length) return '';
    return '<div class="lb">' + T('Saved recipients') + '</div><div class="sv">' + list.map(function (p, i) { return '<button type="button" data-pv="' + payees.indexOf(p) + '">' + esc(p.label) + '</button>'; }).join('') + '</div>';
  }
  function formHtml() {
    var m = X.method, h = '';
    if (m === 'iban') {
      h += fld('name', 'Account holder name', 'Alex Johansson', 'maxlength="70" autocomplete="name"') + fld('iban', 'IBAN', 'SE45 5000 0000 0583 9825 7466', 'maxlength="42" inputmode="text" autocapitalize="characters"') +
        '<div class="r2">' + fld('swift', 'SWIFT / BIC', 'ESSESESS', 'maxlength="11" autocapitalize="characters"') + fld('country', 'Country', 'Sweden', 'maxlength="40"') + '</div>' + fld('bank', 'Bank name', 'Optional', 'maxlength="60"');
    } else if (m === 'card') {
      var n = X.f.cardNumber || '', dn = digits(n), br = brand(n);
      var shown = (dn + '••••••••••••••••').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
      h += '<div class="cv" id="wdpCv"><div class="t"><span>NORDIC PAYOUT</span><span id="wdpBr">' + esc(br) + '</span></div><div class="n" id="wdpCn">' + esc(shown) + '</div><div class="s"><span id="wdpCh">' + esc(X.f.cardName || '—') + '</span><span id="wdpCe">' + esc(X.f.expiry || 'MM/YY') + '</span></div></div>' +
        fld('cardName', 'Card holder name', 'Alex Johansson', 'maxlength="70" autocomplete="cc-name"') + fld('cardNumber', 'Card number', '4539 1488 0343 1234', 'maxlength="19" inputmode="numeric" autocomplete="cc-number"') + fld('expiry', 'Expiry (MM/YY)', 'MM/YY', 'maxlength="5" inputmode="numeric" autocomplete="cc-exp"');
    } else if (m === 'crypto') {
      var asset = X.src !== 'CASH', c = asset ? X.src : X.coin;
      if (!asset) h += '<div class="lb">' + T('Receive as') + '</div><div class="seg" id="wdpCoins">' + COINS.map(function (k) { return '<button type="button" data-coin="' + k + '" class="' + (X.coin === k ? 'on' : '') + '">' + coinIc(k) + k + '</button>'; }).join('') + '</div>';
      var nets = NETS[c] || ['ERC20'];
      h += '<div class="lb">' + T('Network') + '</div><div class="seg" id="wdpNets" style="flex-wrap:wrap">' + nets.map(function (k) { return '<button type="button" data-net="' + k + '" class="' + (X.net === k ? 'on' : '') + '" style="flex:1 1 40%">' + esc(NETN[k]) + '</button>'; }).join('') + '</div>';
      h += '<div class="f" data-fk="address"><label for="wdpf_address">' + T('Wallet address') + '</label><input id="wdpf_address" data-k="address" value="' + esc(X.f.address || '') + '" placeholder="' + (X.net === 'BTC' ? 'bc1…' : X.net === 'TRC20' ? 'T…' : '0x…') + '" autocomplete="off" autocapitalize="off" spellcheck="false" style="padding-right:84px"><button type="button" class="pst" data-a="paste">' + T('Paste') + '</button><div class="hint" id="wdph_address"></div></div>' +
        '<div class="f"><label for="wdpDest">' + T('To') + '</label><select id="wdpDest">' + DESTS.map(function (d) { return '<option value="' + d[0] + '"' + (X.dest === d[0] ? ' selected' : '') + '>' + d[1] + '</option>'; }).join('') + '</select></div>' +
        ((X.dest !== 'external' || X.net === 'TON') ? fld('memo', 'Memo / Tag', 'Optional', 'maxlength="60"') : '');
    } else if (m === 'etransfer') {
      h += fld('name', 'Recipient full name', 'Alex Tremblay', 'maxlength="70"') + fld('contact', 'Email or mobile', 'name@email.ca or (416) 555-0199', 'inputmode="email" maxlength="100"') + fld('msg', 'Message (optional)', 'e.g. Rent', 'maxlength="40"');
    } else if (m === 'eft') {
      h += fld('name', 'Recipient full name', 'Alex Tremblay', 'maxlength="70"') + '<div class="r2">' + fld('institution', 'Institution', '004', 'inputmode="numeric" maxlength="3"') + fld('transit', 'Transit', '12345', 'inputmode="numeric" maxlength="5"') + '</div>' + fld('account', 'Account number', '1234567', 'inputmode="numeric" maxlength="12"');
    } else if (m === 'payid') {
      h += fld('name', 'Recipient full name', 'Jack Smith', 'maxlength="70"') + '<div class="lb">PayID</div><div class="seg" id="wdpPid">' + [['email', 'Email'], ['mobile', 'Mobile'], ['abn', 'ABN']].map(function (x) { return '<button type="button" data-pid="' + x[0] + '" class="' + (X.pid === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' + fld('payid', 'PayID', X.pid === 'email' ? 'name@email.com.au' : X.pid === 'mobile' ? '04XX XXX XXX' : '51 824 753 556', 'maxlength="100" inputmode="' + (X.pid === 'email' ? 'email' : 'numeric') + '"');
    } else if (m === 'bsb') {
      h += fld('name', 'Recipient full name', 'Jack Smith', 'maxlength="70"') + '<div class="r2">' + fld('bsb', 'BSB', '062-000', 'inputmode="numeric" maxlength="7"') + fld('account', 'Account number', '12345678', 'inputmode="numeric" maxlength="10"') + '</div>';
    }
    if (isRail(m)) { var R = RAIL[m]; h += '<div class="nt"><b>' + R.cur + '</b> · ' + T(R.eta) + '</div>'; }
    if (m === 'card') h += '<div class="nt w">' + IC.lock.replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px;margin-right:5px"') + T('Payouts go only to a card in your own name. We never ask for the CVV code.') + '</div>';
    if (window.NCDelay && window.NCDelay.active()) h += '<div class="nt w">' + esc(window.NCDelay.wdText()) + '</div>';
    if (m === 'iban' || m === 'crypto') h += '<label class="ck"><input type="checkbox" id="wdpSave"' + (X.save ? ' checked' : '') + '> ' + T('Save this recipient') + '</label>';
    return h;
  }
  function s2() {
    return head() + '<div class="bd">' + methodTiles() + '<div id="wdpSaved">' + savedRow() + '</div><div id="wdpForm">' + formHtml() + '</div><div class="nt e" id="wdpE" style="display:none"></div></div>' +
      '<div class="ft"><button class="cta" data-a="next2">' + T('Continue') + '</button></div>';
  }
  var FMT = {
    cardNumber: function (v) { return digits(v).slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); },
    expiry: function (v) { var d = digits(v).slice(0, 4); if (d.length >= 3) return d.slice(0, 2) + '/' + d.slice(2); if (d.length === 2 && v.length === 2) return d + '/'; return d; },
    bsb: function (v) { var d = digits(v).slice(0, 6); return d.length > 3 ? d.slice(0, 3) + '-' + d.slice(3) : d; },
    iban: function (v) { return v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 34).replace(/(.{4})/g, '$1 ').trim(); },
    swift: function (v) { return v.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 11); },
    institution: function (v) { return digits(v).slice(0, 3); }, transit: function (v) { return digits(v).slice(0, 5); }, account: function (v) { return digits(v).slice(0, 12); }
  };
  function formatField(k, v) {
    if (k === 'payid') { if (X.pid === 'abn') { var a = digits(v).slice(0, 11); return a.replace(/^(\d{2})(\d{0,3})(\d{0,3})(\d{0,3}).*/, function (_, p, q, r, s) { return [p, q, r, s].filter(Boolean).join(' '); }); } if (X.pid === 'mobile') { var p2 = digits(v).slice(0, 10); return p2.replace(/^(\d{4})(\d{0,3})(\d{0,3}).*/, function (_, a, b, c) { return [a, b, c].filter(Boolean).join(' '); }); } }
    return FMT[k] ? FMT[k](v) : v;
  }
  function hints(k) {
    var el = $('wdph_' + k), v = X.f[k] || '';
    if (k === 'institution' && CA_BANKS[digits(v)]) { var h = $('wdph_institution'); if (h) h.textContent = '✓ ' + CA_BANKS[digits(v)]; }
    else if (k === 'institution') { var h2 = $('wdph_institution'); if (h2) h2.textContent = ''; }
    if (k === 'bsb') { var d = digits(v); if (el) el.textContent = d.length >= 2 && AU_BANKS[d.slice(0, 2)] ? '✓ ' + AU_BANKS[d.slice(0, 2)] : ''; }
    if (k === 'address' && el) { var ok = v && addrOk(v.trim(), X.net); el.style.color = ok ? '' : 'var(--mu)'; el.textContent = ok ? '✓ ' + NETN[X.net] : ''; }
    if (k === 'iban' && el) { el.textContent = v && ibanOk(v) ? '✓ IBAN' : ''; }
    if (k === 'cardNumber') { var br = $('wdpBr'), cn = $('wdpCn'); if (br) br.textContent = brand(v); if (cn) cn.textContent = (digits(v) + '••••••••••••••••').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); }
    if (k === 'cardName') { var ch = $('wdpCh'); if (ch) ch.textContent = v || '—'; }
    if (k === 'expiry') { var ce = $('wdpCe'); if (ce) ce.textContent = v || 'MM/YY'; }
  }

  /* validation → { d: details, err: {k,msg} } */
  function validate() {
    var m = X.method, f = X.f, d = {}, bad = null;
    function need(k) { if (!bad) bad = k; }
    var name = String(f.name || '').trim();
    if (m === 'iban') {
      var iban = String(f.iban || '').trim(), sw = String(f.swift || '').trim();
      if (name.length < 2) need('name'); else if (!ibanOk(iban)) need('iban'); else if (sw.length < 6) need('swift');
      d = { name: name, iban: iban, swift: sw, bank: String(f.bank || '').trim(), country: String(f.country || '').trim() };
    } else if (m === 'card') {
      var cn = String(f.cardName || '').trim(), num = String(f.cardNumber || '').trim(), ex = String(f.expiry || '').trim(), dn = digits(num);
      if (cn.length < 2) need('cardName'); else if (dn.length < 15 || dn.length > 16 || !luhn(dn)) need('cardNumber');
      else { var mm = +ex.slice(0, 2), yy = +ex.slice(3), now = new Date(), cy = now.getFullYear() % 100, cmn = now.getMonth() + 1; if (!/^\d{2}\/\d{2}$/.test(ex) || mm < 1 || mm > 12 || yy < cy || (yy === cy && mm < cmn)) need('expiry'); }
      d = { cardName: cn, cardNumber: num, expiry: ex };
    } else if (m === 'crypto') {
      var addr = String(f.address || '').trim(); if (!addrOk(addr, X.net)) need('address');
      d = { address: addr, memo: String(f.memo || '').trim() };
    } else if (m === 'etransfer') {
      var ct = String(f.contact || '').trim(); d = { name: name, contact: ct, msg: String(f.msg || '').trim() };
      if (name.length < 2) need('name'); else if (ct.indexOf('@') > -1 ? !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(ct) : !/^1?[2-9]\d{9}$/.test(digits(ct))) need('contact');
    } else if (m === 'eft') {
      d = { name: name, institution: digits(f.institution), transit: digits(f.transit), account: digits(f.account) };
      if (name.length < 2) need('name'); else if (d.institution.length !== 3) need('institution'); else if (d.transit.length !== 5) need('transit'); else if (d.account.length < 7 || d.account.length > 12) need('account');
    } else if (m === 'payid') {
      var pv = String(f.payid || '').trim(), pd = digits(pv); d = { name: name, payidType: X.pid, payid: pv };
      if (name.length < 2) need('name'); else if (X.pid === 'email' ? !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(pv) : X.pid === 'mobile' ? !/^(04|614)\d{8,9}$/.test(pd) : pd.length !== 11) need('payid');
    } else if (m === 'bsb') {
      d = { name: name, bsb: digits(f.bsb), account: digits(f.account) };
      if (name.length < 2) need('name'); else if (d.bsb.length !== 6) need('bsb'); else if (d.account.length < 6 || d.account.length > 10) need('account');
    }
    return { d: d, bad: bad };
  }

  /* ───────────── step 3: review ───────────── */
  function destText() {
    var f = X.f, m = X.method;
    function mask(x) { x = String(x || ''); return x.length > 10 ? x.slice(0, 5) + '…' + x.slice(-4) : x; }
    if (m === 'iban') return mask(String(f.iban || '').replace(/\s/g, ''));
    if (m === 'card') return '•••• ' + digits(f.cardNumber).slice(-4);
    if (m === 'crypto') return mask(f.address);
    if (m === 'etransfer') return String(f.contact || '');
    if (m === 'eft') return digits(f.institution) + '-' + digits(f.transit) + ' · •••• ' + digits(f.account).slice(-4);
    if (m === 'payid') return String(f.payid || '');
    if (m === 'bsb') return f.bsb + ' · •••• ' + digits(f.account).slice(-4);
    return '';
  }
  function recvText() {
    var u = usdFinal(), m = X.method;
    if (m === 'crypto') { var c = X.src !== 'CASH' ? X.src : X.coin, p = price(c); if (X.src !== 'CASH') return nf(trunc(num(X.amt), dp(c)), dp(c)) + ' ' + c; var amt = p ? Math.floor(u / p * Math.pow(10, dp(c))) / Math.pow(10, dp(c)) : 0; return '≈ ' + nf(amt, dp(c)) + ' ' + c; }
    if (isRail(m)) return '≈ ' + RAIL[m].cur + ' ' + nf(u * rateOf(RAIL[m].cur));
    return (X.cur !== 'USD' ? '≈ ' + X.cur + ' ' + nf(u * rateOf(X.cur)) : '$' + nf(u));
  }
  function etaText() { var m = X.method; return T(isRail(m) ? RAIL[m].eta : (m === 'crypto' ? 'After approval' : STDM[m].eta)); }
  function s3() {
    var u = usdFinal(), name = X.f.name || X.f.cardName || '';
    var rows = '<div><span>' + T('You send') + '</span><b>' + (X.src === 'CASH' ? (X.cur === 'USD' ? '$' + nf(u) : nf(num(X.amt)) + ' ' + X.cur + ' (≈ $' + nf(u) + ')') : nf(num(X.amt), dp(X.src)) + ' ' + X.src + ' (≈ $' + nf(u) + ')') + '</b></div>' +
      '<div><span>' + T('Recipient gets') + '</span><b>' + esc(recvText()) + '</b></div>';
    if (name) rows += '<div><span>' + T('Recipient') + '</span><b>' + esc(name) + '</b></div>';
    rows += '<div><span>' + T('To') + '</span><b>' + esc(destText()) + '</b></div>';
    if (X.method === 'crypto') rows += '<div><span>' + T('Network') + '</span><b>' + esc(NETN[X.net]) + '</b></div>';
    rows += '<div><span>' + T('Method') + '</span><b>' + esc(isRail(X.method) ? RAIL[X.method].name : T(STDM[X.method].name)) + '</b></div>';
    rows += '<div><span>' + T('Estimated') + '</span><b>' + esc(etaText()) + '</b></div>';
    var lim = limits && limits[limKey(X.method)], left = '';
    if (lim && lim.maxDay > 0) left = '<div><span>' + T('Daily limit left') + '</span><b>$' + nf(Math.max(0, lim.maxDay - lim.usedAmount)) + '</b></div>';
    return head() + '<div class="bd"><div class="hero"><div class="a">' + esc(X.src === 'CASH' ? (X.cur === 'USD' ? '$' + nf(u) : nf(num(X.amt)) + ' ' + X.cur) : nf(num(X.amt), dp(X.src)) + ' ' + X.src) + '</div></div>' +
      '<div class="sm">' + rows + left + '</div><div class="nt w">' + T('First payout to new details may take up to 24 hours for a safety check.') + '</div>' + (window.NCDelay && window.NCDelay.active() ? '<div class="nt w">' + esc(window.NCDelay.wdText()) + '</div>' : '') +
      '<div class="nt e" id="wdpE" style="display:' + (X.err ? 'block' : 'none') + '">' + esc(X.err) + '</div></div>' +
      '<div class="ft"><div class="sl" id="wdpSl"><div class="fl" id="wdpFl"></div><div class="tx" id="wdpTx"><span>' + T('Swipe to confirm') + '</span><span class="chv"><i>›</i><i>›</i><i>›</i></span></div><div class="hn" id="wdpHn" role="button" tabindex="0" aria-label="' + T('Swipe to confirm') + '">' + IC.arrow + '</div><div class="hd2">' + IC.hand + '</div></div><div class="swh" id="wdpSwh">' + T('Swipe the arrow to the right to confirm') + '</div></div>';
  }

  /* ───────────── render + navigation ───────────── */
  function paint(html) { var sh = root.querySelector('.sh'); sh.innerHTML = html; }
  function render() {
    if (!root) return;
    paint(X.step === 1 ? s1() : X.step === 2 ? s2() : s3());
    if (X.step === 1) { patchAmt(); if (window.matchMedia && matchMedia('(hover:hover)').matches) { var a = $('wdpAmt'); if (a) a.focus(); } }
    if (X.step === 3) bindSlide();
  }
  function showErr(msg) { var e = $('wdpE'); if (e) { e.textContent = msg; e.style.display = 'block'; } }
  function clearErr() { var e = $('wdpE'); if (e) e.style.display = 'none'; X.err = ''; }
  function go(n) { X.step = n; X.err = ''; render(); var b = root.querySelector('.bd'); if (b) b.scrollTop = 0; }

  function next1() {
    var v = num(X.amt), mx = maxVal();
    if (!(v > 0)) return showErr(T('Enter an amount'));
    if (v > mx + 1e-9) return showErr(T('Not enough balance'));
    if (usdVal() < 1) return showErr(T('Minimum withdrawal is $1.00'));
    if (X.src !== 'CASH') { X.method = 'crypto'; X.coin = X.src; if ((NETS[X.src] || []).indexOf(X.net) < 0) X.net = NETS[X.src][0]; }
    else if (X.method === 'iban' && S().user && S().user.bankHidden) X.method = 'card';
    if (!payees) api('payeesList').then(function (r) { if (r && r.ok) { payees = r.payees || []; var sv = $('wdpSaved'); if (sv && X.step === 2) sv.innerHTML = savedRow(); } else payees = []; });
    go(2);
  }
  function limitCheck() {
    var lim = limits && limits[limKey(X.method)], u = usdFinal(); if (!lim) return '';
    if (lim.count <= 0) return T('Withdrawals are currently unavailable for this method');
    if (lim.maxTx > 0 && u > lim.maxTx) return T('This amount is above your limit') + ': $' + nf(lim.maxTx);
    if (lim.maxDay > 0 && lim.usedAmount + u > lim.maxDay) return T('Daily limit left') + ': $' + nf(Math.max(0, lim.maxDay - lim.usedAmount));
    return '';
  }
  function next2() {
    var r = validate();
    var all = root.querySelectorAll('#wdpForm input'); [].forEach.call(all, function (i) { i.classList.remove('bad'); });
    if (r.bad) { var el = $('wdpf_' + r.bad); if (el) { el.classList.add('bad'); try { el.focus(); } catch (e) {} } return showErr(T('Check the highlighted field')); }
    X.det = r.d; go(3);
  }

  /* ───────────── slide to confirm ───────────── */
  function bindSlide() {
    var sl = $('wdpSl'), hn = $('wdpHn'), fl = $('wdpFl'), tx = $('wdpTx'); if (!sl || !hn) return;
    var drag = false, x0 = 0, max = 0, x = 0, moved = 0, tpT;
    function measure() { max = Math.max(1, sl.clientWidth - hn.offsetWidth - 10); sl.style.setProperty('--wd', Math.max(40, max - 4) + 'px'); }
    function setX(v) { x = Math.max(0, Math.min(max, v)); hn.style.transform = 'translateX(' + x + 'px)'; fl.style.width = (x + 55) + 'px'; if (tx) tx.style.opacity = String(Math.max(0, 1 - x / (max * 0.6))); }
    function tapHint() { sl.classList.remove('tp'); void sl.offsetWidth; sl.classList.add('tp'); clearTimeout(tpT); tpT = setTimeout(function () { sl.classList.remove('tp'); }, 1800); }
    function end() {
      if (!drag) return; drag = false; sl.classList.remove('dr');
      if (x >= max * 0.85) { sl.classList.add('dn'); setX(max); confirm(); return; }
      hn.style.transition = 'transform .25s ease'; fl.style.transition = 'width .25s ease';
      var wasTap = moved < 8; setX(0);
      setTimeout(function () { hn.style.transition = ''; fl.style.transition = ''; }, 280);
      if (wasTap) tapHint();                              // a tap is NOT a confirmation: show how to swipe
    }
    measure();
    hn.addEventListener('pointerdown', function (e) { if (busy) return; measure(); drag = true; moved = 0; x0 = e.clientX - x; sl.classList.add('dr'); sl.classList.remove('tp'); try { hn.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
    hn.addEventListener('pointermove', function (e) { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientX - x0 - x)); setX(e.clientX - x0); });
    hn.addEventListener('pointerup', end); hn.addEventListener('pointercancel', end);
    sl.addEventListener('click', function (e) { if (e.target === hn || hn.contains(e.target)) return; tapHint(); });
    hn.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); measure(); sl.classList.add('dn'); setX(max); confirm(); } });
  }

  /* ───────────── submit ───────────── */
  function buildBody() {
    var u = usdFinal(), m = X.method, d = Object.assign({}, X.det), token = tok();
    if (m === 'crypto') {
      var asset = X.src !== 'CASH' ? X.src : '', c = asset || X.coin, p = price(c), dd = dp(c);
      var coinAmt = asset ? trunc(num(X.amt), dd) : (p ? Math.floor(u / p * Math.pow(10, dd)) / Math.pow(10, dd) : 0);
      var det = { destination: X.dest, network: X.net, coin: c, address: d.address, memo: d.memo || '', coinAmount: coinAmt.toFixed(dd), rate: round2(p), inputCurrency: asset || X.cur, inputAmount: String(num(X.amt)), payCurrency: asset ? 'USD' : X.cur };
      if (asset) det.source = asset;
      return { body: asset ? { token: token, amount: u, method: 'crypto', source: asset, assetAmount: coinAmt, details: det } : { token: token, amount: u, method: 'crypto', details: det }, coinAmt: coinAmt, coin: c };
    }
    if (!isRail(m) && X.cur !== 'USD') d.payCurrency = X.cur;
    return { body: { token: token, amount: u, method: m, details: d } };
  }
  function nodeIcons(coin) {
    var left = X.src === 'CASH' ? coinIc('CASH') : coinIc(X.src), right;
    if (X.method === 'crypto') right = coinIc(coin || X.coin);
    else if (isRail(X.method)) right = '<span class="mi">' + IC[RAIL[X.method].flag].replace('<svg', '<svg style="border-radius:5px"') + '</span>';
    else right = '<span class="mi">' + IC[STDM[X.method].ic] + '</span>';
    return { l: left, r: right };
  }
  function scene(coin) {
    var n = nodeIcons(coin), path = 'M48 95 C 110 20, 210 170, 272 95';
    return '<div class="scn"><svg class="sc" viewBox="0 0 320 190" aria-hidden="true"><defs><linearGradient id="wdpLg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#00d4ff"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs>' +
      '<path d="' + path + '" fill="none" stroke="url(#wdpLg)" stroke-width="2.5" stroke-linecap="round" class="flow" opacity=".9"/>' +
      [0, .55, 1.1, 1.65].map(function (d) { return '<circle r="5" fill="#fff" opacity="0"><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="2.2s" begin="' + d + 's" repeatCount="indefinite"/><animateMotion path="' + path + '" dur="2.2s" begin="' + d + 's" repeatCount="indefinite"/></circle>'; }).join('') +
      '</svg><div class="nd l"><i class="rr"></i>' + n.l + '</div><div class="nd r"><i class="rr b"></i><i class="rr c"></i><i class="sp"></i>' + n.r + '</div></div>';
  }
  function confirm() {
    if (busy) return; var lm = limitCheck(); if (lm) { X.err = lm; render(); return; }
    var B = buildBody(); if (!B.body.token) { X.err = T('Session expired. Please sign in again.'); render(); return; }
    busy = true; var u = usdFinal();
    var meth = isRail(X.method) ? RAIL[X.method].name : T(STDM[X.method].name);
    var steps = ['Checking details', 'Securing the payout', 'Sending to review', 'Request received'];
    paint('<div class="hd"><span class="rb" style="visibility:hidden"></span><h2>' + T('Processing') + '</h2><span class="rb" style="visibility:hidden"></span></div><div class="bd"><div class="pcs">' + scene(B.coin) +
      '<div class="tt">' + esc(meth) + '</div><div class="ss">' + esc(recvText()) + '</div>' +
      '<div class="pbar"><i id="wdpPb"></i></div><div class="pct" id="wdpPct">0%</div>' +
      '<div class="sts" id="wdpSts">' + steps.map(function (t) { return '<div>' + T(t) + '</div>'; }).join('') + '</div></div></div>');
    var rows = root.querySelectorAll('#wdpSts div');
    function mark(i) { for (var j = 0; j < rows.length; j++) rows[j].className = j < i ? 'ok' : (j === i ? 'on' : ''); }
    function prog(v) { var pb = $('wdpPb'), pc = $('wdpPct'); if (pb) pb.style.width = v + '%'; if (pc) pc.textContent = Math.round(v) + '%'; }
    mark(0); setTimeout(function () { prog(14); }, 30);
    var req = fetch(WORKER + '?action=withdraw', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(B.body) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: T('Connection error. Please try again.') }; });
    var minT = sleep(750).then(function () { mark(1); prog(45); return sleep(850); }).then(function () { mark(2); prog(78); return sleep(700); });
    Promise.all([req, minT]).then(function (res) {
      var r = res[0]; busy = false;
      if (!r || !r.ok) { X.err = (r && r.error) || T('Withdrawal failed'); X.step = 3; render(); return; }
      mark(3); prog(95);
      var wd = r.withdrawal, s = S(); if (!window.st) window.st = s = {}; if (!s.withdrawals) s.withdrawals = [];
      if (wd && !s.withdrawals.some(function (w) { return w.id === wd.id; })) s.withdrawals.unshift(wd);
      if (typeof r.usd === 'number') s.usd = r.usd;
      try { if (typeof window.render === 'function') window.render(); } catch (e) {}
      if (X.save && (X.method === 'iban' || X.method === 'crypto')) { var det = Object.assign({}, X.det); delete det.memo; if (X.method === 'crypto') { det.network = X.net; det.coin = B.coin; det.destination = X.dest; det.memo = X.det.memo || ''; } api('payeeSave', { label: (X.method === 'iban' ? (X.det.name || 'Bank') : (B.coin + ' wallet')).slice(0, 40), method: X.method, details: det }); }
      sleep(450).then(function () { for (var j = 0; j < rows.length; j++) rows[j].className = 'ok'; prog(100); return sleep(550); }).then(function () { success(wd, u, B); });
    });
  }
  function tlHtml(when) {
    var last = X.method === 'crypto' ? 'Sent to the network' : 'Sent to the recipient';
    function it(cls, mark, title, sub) { return '<div class="ti ' + cls + '"><i>' + mark + '</i><div><b>' + T(title) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div></div>'; }
    return '<div class="tl"><div class="h">' + T('What happens next') + '</div>' + it('done', '✓', 'Request received', esc(when)) + it('act', '', 'Compliance review', T('We will notify you when it is approved.')) + it('pd', '', 'Approved', '') + it('pd', '', last, esc(etaText())) + '</div>';
  }
  function success(wd, u, B) {
    var col = isRail(X.method) ? RAIL[X.method].color : '#00E5FF', ref = String((wd && wd.id) || '').slice(-8).toUpperCase(), when = new Date().toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    var rows = '<div><span>' + T('Recipient gets') + '</span><b>' + esc(recvText()) + '</b></div><div><span>' + T('To') + '</span><b>' + esc(destText()) + '</b></div><div><span>' + T('Debited') + '</span><b>' + (X.src === 'CASH' ? '$' + nf(u) : nf(num(X.amt), dp(X.src)) + ' ' + X.src) + '</b></div><div><span>' + T('Reference') + '</span><b>' + esc(ref || '—') + '</b></div>';
    paint('<div class="cf" id="wdpCf"></div><div class="hd"><span class="rb" style="visibility:hidden"></span><h2></h2><span class="rb" style="visibility:hidden"></span></div><div class="bd" style="text-align:center"><svg class="okc" viewBox="0 0 84 84" fill="none"><circle cx="42" cy="42" r="40" stroke="' + col + '" stroke-width="4" transform="rotate(-90 42 42)"/><path d="M26 43l11 11 21-24" stroke="var(--tx)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<div style="font-size:22px;font-weight:800">' + T('Withdrawal submitted') + '</div><div class="hero" style="margin-top:6px"><div class="a">' + esc(X.src === 'CASH' ? (X.cur === 'USD' ? '$' + nf(u) : nf(num(X.amt)) + ' ' + X.cur) : nf(num(X.amt), dp(X.src)) + ' ' + X.src) + '</div></div>' +
      tlHtml(when) + '<div class="sm" style="text-align:left;margin-top:12px">' + rows + '</div></div><div class="ft"><button class="cta" data-a="close">' + T('Done') + '</button></div>');
    var cf = $('wdpCf'), cols = [col, '#00E5FF', '#a855f7', '#FFD23F', '#34d399'];
    if (cf && !(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches)) for (var n = 0; n < 36; n++) { var e = document.createElement('i'); e.style.left = (Math.random() * 100) + '%'; e.style.background = cols[n % 5]; e.style.animationDelay = (Math.random() * .5) + 's'; cf.appendChild(e); }
    try { if (typeof window.playChime === 'function') window.playChime(); } catch (e2) {}
  }

  /* ───────────── events ───────────── */
  function onClick(e) {
    try {
      var t = e.target; if (busy) return;
      if (t === root) { return; }
      var el = t.closest && t.closest('[data-a],[data-src],[data-cur],[data-pc],[data-m],[data-coin],[data-net],[data-pid],[data-pv]'); if (!el) return;
      var a = el.getAttribute('data-a');
      if (a === 'close') return closeSheet();
      if (a === 'back') return go(Math.max(1, X.step - 1));
      if (a === 'next1') return next1();
      if (a === 'next2') return next2();
      if (a === 'paste') { if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (txt) { var i = $('wdpf_address'); if (i) { i.value = String(txt || '').trim(); X.f.address = i.value; hints('address'); } }).catch(function () {}); return; }
      if (el.hasAttribute('data-src')) { X.src = el.getAttribute('data-src'); X.amt = ''; clearErr(); return render(); }
      if (el.hasAttribute('data-cur')) { var old = X.cur; X.cur = el.getAttribute('data-cur'); var v = num(X.amt); if (v > 0) X.amt = String(round2(v / rateOf(old) * rateOf(X.cur))); return render(); }
      if (el.hasAttribute('data-pc')) { var p = +el.getAttribute('data-pc'), mx = maxVal(); X.amt = p === 100 ? String(mx) : String(X.src === 'CASH' ? floor2(mx * p / 100) : trunc(mx * p / 100, dp(X.src))); clearErr(); var ai = $('wdpAmt'); if (ai) ai.value = X.amt; return patchAmt(); }
      if (el.hasAttribute('data-m')) { X.method = el.getAttribute('data-m'); clearErr(); var sv = $('wdpSaved'), fm = $('wdpForm'); if (!sv || !fm) return render(); [].forEach.call(root.querySelectorAll('[data-m]'), function (b) { b.classList.toggle('on', b === el); }); sv.innerHTML = savedRow(); fm.innerHTML = formHtml(); return; }
      if (el.hasAttribute('data-coin')) { X.coin = el.getAttribute('data-coin'); if ((NETS[X.coin] || []).indexOf(X.net) < 0) X.net = NETS[X.coin][0]; X.f.address = ''; return refreshForm(); }
      if (el.hasAttribute('data-net')) { X.net = el.getAttribute('data-net'); return refreshForm(); }
      if (el.hasAttribute('data-pid')) { X.pid = el.getAttribute('data-pid'); X.f.payid = ''; return refreshForm(); }
      if (el.hasAttribute('data-pv')) { var pv = payees && payees[+el.getAttribute('data-pv')]; if (pv) applyPayee(pv); return; }
    } catch (err) { fail(err); }
  }
  function refreshForm() { var fm = $('wdpForm'); if (fm) fm.innerHTML = formHtml(); }
  function applyPayee(p) {
    var d = p.details || {};
    if (p.method === 'iban') { X.f.name = d.name || ''; X.f.iban = d.iban || ''; X.f.swift = d.swift || ''; X.f.bank = d.bank || ''; X.f.country = d.country || ''; }
    if (p.method === 'crypto') { if (d.network && NETS[X.src !== 'CASH' ? X.src : X.coin] && NETS[X.src !== 'CASH' ? X.src : X.coin].indexOf(d.network) > -1) X.net = d.network; X.f.address = d.address || ''; X.f.memo = d.memo || ''; if (d.destination) X.dest = d.destination; }
    refreshForm();
  }
  function onInput(e) {
    try {
      var t = e.target; if (t.id === 'wdpAmt') { var v = t.value.replace(/,/g, '.').replace(/[^0-9.]/g, ''); var i = v.indexOf('.'); if (i > -1) v = v.slice(0, i + 1) + v.slice(i + 1).replace(/\./g, ''); var dd = X.src === 'CASH' ? 2 : dp(X.src); if (i > -1) v = v.slice(0, i + 1 + dd); if (v !== t.value) t.value = v; X.amt = v; clearErr(); return patchAmt(); }
      var k = t.getAttribute && t.getAttribute('data-k'); if (!k) return;
      var nv = formatField(k, t.value); if (nv !== t.value) t.value = nv; X.f[k] = nv; t.classList.remove('bad'); clearErr(); hints(k);
    } catch (err) { fail(err); }
  }
  function onChange(e) { var t = e.target; if (t.id === 'wdpDest') { X.dest = t.value; refreshForm(); } if (t.id === 'wdpSave') X.save = t.checked; }
  function onKey(e) {
    if (!open) return;
    if (e.key === 'Escape' && !busy && !document.getElementById('ncOtpBox')) { e.preventDefault(); e.stopPropagation(); closeSheet(); }
    var tg = (e.composedPath && e.composedPath()[0]) || e.target; if (e.key === 'Enter' && !busy && tg && tg.tagName === 'INPUT' && tg.type !== 'checkbox') { e.preventDefault(); if (X.step === 1) next1(); else if (X.step === 2) next2(); }
  }

  /* ───────────── open / close / fallback ───────────── */
  function openSheet() {
    if (open || broken) return;
    pageCss(); fresh();
    host = document.createElement('div'); host.id = 'wdpHost'; host.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;z-index:100100';
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = '<style>' + cssText() + '</style><div id="wdp" role="dialog" aria-modal="true"><div class="sh"></div></div>';
    root = shadow.getElementById('wdp'); root.setAttribute('aria-label', T('Withdraw'));
    try { root.setAttribute('data-th', document.documentElement.getAttribute('data-theme') || (document.body.classList.contains('light') ? 'light' : '')); } catch (e) {}
    document.body.appendChild(host);
    root.addEventListener('click', onClick); root.addEventListener('input', onInput); root.addEventListener('change', onChange);
    root.addEventListener('mousedown', function (e) { if (e.target === root && !busy && window.innerWidth > 560) closeSheet(); });
    document.addEventListener('keydown', onKey, true);
    render();                                             // if this throws, the old window stays visible (class is added only after)
    open = true; document.documentElement.classList.add('wdp-on', 'wdp-lock');
    api('getLimits').then(function (r) { if (r && r.ok) { limits = r.limits; } });
  }
  function closeSheet(silent) {
    if (!open && !host) return; open = false; busy = false;
    document.removeEventListener('keydown', onKey, true);
    document.documentElement.classList.remove('wdp-on', 'wdp-lock');
    if (host) { host.remove(); host = null; shadow = null; }
    root = null;
    if (!silent) { try { if (typeof window.closeWithdraw === 'function') window.closeWithdraw(); } catch (e) { var m = DOC('withdrawModal'); if (m) m.style.display = 'none'; } }
  }
  function fail(err) {
    try { console.warn('[withdraw-pro] falling back to the classic window:', err); } catch (e) {}
    broken = true; closeSheet(true);
    var m = DOC('withdrawModal'); if (m && m.style.display === 'none') m.style.display = 'flex';
  }

  function watch() {
    var m = DOC('withdrawModal'); if (!m) return;
    new MutationObserver(function () {
      var shown = m.style.display === 'flex';
      if (shown && !open && !broken) { try { openSheet(); } catch (e) { fail(e); } }
      else if (!shown && open) { closeSheet(true); }
    }).observe(m, { attributes: true, attributeFilter: ['style'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  window.NCWdPro = { open: function () { try { openSheet(); } catch (e) { fail(e); } }, off: function () { try { localStorage.setItem('wdp_off', '1'); } catch (e) {} } };
})();

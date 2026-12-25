/* NordicCrypto — acct-review.js v1
   Account review: bank-style restriction, document request, document review and decision.
   • Staff (owner / agents): NCReview.open(email, name, {agent}) — form with live "as the client sees it" preview, case page, decisions.
   • Client: floating card + full screen "Account review" (upload documents, progress, appeal, withdraw window when closing).
   • Owner: small "Reviews" pill with the open queue. First-time intro card for owner and agents.
   Needs worker actions caseOpen/caseList/caseQueue/caseReview/caseDecide/caseDoc/caseNote/caseMine/caseUpload/caseAppeal.
   Everything lives in Shadow DOM, so no site CSS can break it. Any error leaves the site untouched. */
(function () {
  'use strict';
  if (window.__ncAr) return; window.__ncAr = 1;
  var BASE = window.WORKER_LOGIN_URL || window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de', 'nl'];
  function LS(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
  function SS(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { } return null; }
  function tok() { try { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : LS('session_token'); } catch (e) { return LS('session_token'); } }
  function post(a, b) {
    return fetch(BASE + '?action=' + a, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok() }, b || {})) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Connection error' }; });
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function light() { var t = document.documentElement.getAttribute('data-theme') || ''; return t === 'light'; }
  function toast(m) { try { if (typeof window.toast === 'function') window.toast(m); } catch (e) { } }
  function lang() { try { var l = window.NCI18N && window.NCI18N.lang; return LG.indexOf(l) > -1 ? l : 'en'; } catch (e) { return 'en'; } }

  /* ───────── client wording: en|da|fi|es|no|sv|fr|de|nl ───────── */
  var CT = {
    capT: 'What you can do right now|Hvad du kan lige nu|Mitä voit tehdä nyt|Qué puedes hacer ahora|Hva du kan gjøre nå|Vad du kan göra just nu|Ce que vous pouvez faire maintenant|Das ist jetzt möglich|Wat je nu kunt doen',
    capDep: 'Deposits|Indbetalinger|Talletukset|Depósitos|Innskudd|Insättningar|Dépôts|Einzahlungen|Stortingen',
    capEx: 'Exchange|Veksling|Vaihto|Cambio|Veksling|Växling|Échange|Umtausch|Wisselen',
    capWd: 'Withdrawals|Hævninger|Nostot|Retiradas|Uttak|Uttag|Retraits|Auszahlungen|Opnemen',
    capCard: 'Card|Kort|Kortti|Tarjeta|Kort|Kort|Carte|Karte|Kaart',
    stOk: 'Available|Tilgængelig|Käytettävissä|Disponible|Tilgjengelig|Tillgänglig|Disponible|Verfügbar|Beschikbaar',
    stNo: 'Paused|På pause|Keskeytetty|En pausa|På pause|Pausad|Suspendu|Pausiert|Gepauzeerd',
    stBank: 'Bank account only|Kun bankkonto|Vain pankkitili|Solo cuenta bancaria|Kun bankkonto|Endast bankkonto|Compte bancaire uniquement|Nur Bankkonto|Alleen bankrekening',
    topUp: 'Upload documents|Upload dokumenter|Lähetä asiakirjat|Subir documentos|Last opp dokumenter|Ladda upp dokument|Téléverser les documents|Dokumente hochladen|Documenten uploaden',
    topSee: 'View details|Se detaljer|Näytä tiedot|Ver detalles|Se detaljer|Visa detaljer|Voir les détails|Details ansehen|Details bekijken',
    topProg: '{a} of {b} documents received|{a} af {b} dokumenter modtaget|{a}/{b} asiakirjaa vastaanotettu|{a} de {b} documentos recibidos|{a} av {b} dokumenter mottatt|{a} av {b} dokument mottagna|{a} documents sur {b} reçus|{a} von {b} Dokumenten erhalten|{a} van {b} documenten ontvangen',
    topBy: 'Documents due by {d}|Dokumenter senest {d}|Asiakirjat viimeistään {d}|Documentos antes del {d}|Dokumenter innen {d}|Dokument senast {d}|Documents avant le {d}|Unterlagen bis {d}|Documenten vóór {d}',
    limLimited: 'Withdrawals only to your bank account|Hævning kun til din bankkonto|Nostot vain pankkitilillesi|Retiradas solo a tu cuenta bancaria|Uttak kun til bankkontoen din|Uttag endast till ditt bankkonto|Retraits uniquement vers votre compte bancaire|Auszahlungen nur auf Ihr Bankkonto|Opnemen alleen naar je bankrekening',
    limRestricted: 'Withdrawals, exchange and deposits are paused|Hævning, veksling og indbetaling er sat på pause|Nostot, vaihto ja talletukset on keskeytetty|Retiradas, cambios y depósitos en pausa|Uttak, veksling og innskudd er satt på pause|Uttag, växling och insättningar är pausade|Retraits, échanges et dépôts suspendus|Auszahlungen, Umtausch und Einzahlungen pausiert|Opnemen, wisselen en storten zijn gepauzeerd',
    limFrozen: 'Everything is paused, including your card|Alt er sat på pause, også dit kort|Kaikki on keskeytetty, myös korttisi|Todo está en pausa, incluida tu tarjeta|Alt er satt på pause, også kortet ditt|Allt är pausat, även ditt kort|Tout est suspendu, y compris votre carte|Alles ist pausiert, auch Ihre Karte|Alles is gepauzeerd, ook je kaart',
    title: 'Account review|Kontogennemgang|Tilin tarkistus|Revisión de la cuenta|Kontogjennomgang|Kontogranskning|Vérification du compte|Kontoprüfung|Accountcontrole',
    limited: 'Your account is limited|Din konto er begrænset|Tilisi on rajoitettu|Tu cuenta está limitada|Kontoen din er begrenset|Ditt konto är begränsat|Votre compte est limité|Ihr Konto ist eingeschränkt|Je account is beperkt',
    restricted: 'Some features are paused|Nogle funktioner er sat på pause|Jotkin toiminnot on keskeytetty|Algunas funciones están en pausa|Noen funksjoner er satt på pause|Vissa funktioner är pausade|Certaines fonctions sont suspendues|Einige Funktionen sind pausiert|Sommige functies zijn gepauzeerd',
    frozen: 'Your account is on hold|Din konto er sat på hold|Tilisi on pidossa|Tu cuenta está en espera|Kontoen din er satt på vent|Ditt konto är pausat|Votre compte est en attente|Ihr Konto ist vorübergehend gesperrt|Je account staat in de wacht',
    info: 'We need some information|Vi har brug for oplysninger|Tarvitsemme tietoja|Necesitamos información|Vi trenger informasjon|Vi behöver information|Nous avons besoin d’informations|Wir benötigen Angaben|We hebben informatie nodig',
    closing: 'We are closing your account|Vi lukker din konto|Suljemme tilisi|Vamos a cerrar tu cuenta|Vi stenger kontoen din|Vi stänger ditt konto|Nous clôturons votre compte|Wir schließen Ihr Konto|We sluiten je account',
    restored: 'Your account is active again|Din konto er aktiv igen|Tilisi on taas aktiivinen|Tu cuenta vuelve a estar activa|Kontoen din er aktiv igjen|Ditt konto är aktivt igen|Votre compte est de nouveau actif|Ihr Konto ist wieder aktiv|Je account is weer actief',
    done: 'Review finished|Gennemgang afsluttet|Tarkistus päättynyt|Revisión finalizada|Gjennomgang avsluttet|Granskningen är klar|Vérification terminée|Prüfung abgeschlossen|Controle afgerond',
    needAct: 'Action needed|Handling påkrævet|Toimenpiteitä tarvitaan|Se requiere acción|Handling kreves|Åtgärd krävs|Action requise|Handlung erforderlich|Actie vereist',
    cont: 'Continue|Fortsæt|Jatka|Continuar|Fortsett|Fortsätt|Continuer|Weiter|Doorgaan',
    why: 'Why we are asking|Hvorfor vi spørger|Miksi kysymme|Por qué lo pedimos|Hvorfor vi spør|Varför vi frågar|Pourquoi nous demandons|Warum wir fragen|Waarom we dit vragen',
    docs: 'Documents|Dokumenter|Asiakirjat|Documentos|Dokumenter|Dokument|Documents|Dokumente|Documenten',
    upload: 'Upload|Upload|Lähetä|Subir|Last opp|Ladda upp|Téléverser|Hochladen|Uploaden',
    reup: 'Upload again|Upload igen|Lähetä uudelleen|Subir de nuevo|Last opp på nytt|Ladda upp igen|Téléverser à nouveau|Erneut hochladen|Opnieuw uploaden',
    rec: 'Received|Modtaget|Vastaanotettu|Recibido|Mottatt|Mottaget|Reçu|Erhalten|Ontvangen',
    acc: 'Accepted|Godkendt|Hyväksytty|Aceptado|Godkjent|Godkänt|Accepté|Akzeptiert|Geaccepteerd',
    left: '{n} days left|{n} dage tilbage|{n} päivää jäljellä|Quedan {n} días|{n} dager igjen|{n} dagar kvar|{n} jours restants|Noch {n} Tage|Nog {n} dagen',
    today: 'Due today|Frist i dag|Määräaika tänään|Vence hoy|Frist i dag|Förfaller i dag|Échéance aujourd’hui|Heute fällig|Vandaag aflopend',
    over: 'Past the deadline. Please upload soon.|Fristen er overskredet. Upload snart.|Määräaika on ohi. Lähetä pian.|Plazo superado. Sube pronto.|Fristen er ute. Last opp snart.|Tidsfristen har gått ut. Ladda upp snart.|Délai dépassé. Téléversez bientôt.|Frist überschritten. Bitte bald hochladen.|Deadline verstreken. Upload snel.',
    safe: 'Your funds are safe.|Dine penge er i sikkerhed.|Varasi ovat turvassa.|Tus fondos están seguros.|Pengene dine er trygge.|Dina pengar är säkra.|Vos fonds sont en sécurité.|Ihr Guthaben ist sicher.|Je geld is veilig.',
    prog: 'Progress|Forløb|Eteneminen|Progreso|Forløp|Förlopp|Avancement|Verlauf|Voortgang',
    appeal: 'Disagree? Appeal this decision|Uenig? Anke afgørelsen|Eri mieltä? Valita päätöksestä|¿No estás de acuerdo? Apela la decisión|Uenig? Klag på avgjørelsen|Håller du inte med? Överklaga beslutet|Pas d’accord ? Contester la décision|Nicht einverstanden? Einspruch einlegen|Niet akkoord? Ga in beroep',
    appealPh: 'Tell us why you disagree|Fortæl os, hvorfor du er uenig|Kerro, miksi olet eri mieltä|Cuéntanos por qué no estás de acuerdo|Fortell oss hvorfor du er uenig|Berätta varför du inte håller med|Dites-nous pourquoi vous n’êtes pas d’accord|Sagen Sie uns, warum Sie nicht einverstanden sind|Vertel ons waarom je niet akkoord bent',
    send: 'Send|Send|Lähetä|Enviar|Send|Skicka|Envoyer|Senden|Verzenden',
    appealSent: 'Appeal sent. We will answer as soon as we can.|Anke sendt. Vi svarer hurtigst muligt.|Valitus lähetetty. Vastaamme mahdollisimman pian.|Apelación enviada. Responderemos lo antes posible.|Klage sendt. Vi svarer så snart vi kan.|Överklagan skickad. Vi svarar så snart vi kan.|Contestation envoyée. Nous répondrons dès que possible.|Einspruch gesendet. Wir antworten so bald wie möglich.|Beroep verstuurd. We antwoorden zo snel mogelijk.',
    usually: 'Usually 3–5 business days. We will let you know when there is news.|Normalt 3–5 hverdage. Vi giver besked, når der er nyt.|Yleensä 3–5 arkipäivää. Ilmoitamme, kun asiaan tulee uutta.|Normalmente 3–5 días hábiles. Te avisaremos cuando haya novedades.|Vanligvis 3–5 virkedager. Vi gir beskjed når det er nytt.|Vanligtvis 3–5 arbetsdagar. Vi hör av oss när det finns nytt.|En général 3 à 5 jours ouvrés. Nous vous préviendrons.|In der Regel 3–5 Werktage. Wir melden uns, sobald es Neuigkeiten gibt.|Meestal 3–5 werkdagen. We laten het weten zodra er nieuws is.',
    revTitle: 'We are reviewing your documents|Vi gennemgår dine dokumenter|Tarkistamme asiakirjasi|Estamos revisando tus documentos|Vi går gjennom dokumentene dine|Vi granskar dina dokument|Nous examinons vos documents|Wir prüfen Ihre Dokumente|We bekijken je documenten',
    closeBy: 'You can withdraw your funds until {d}.|Du kan hæve dine penge frem til {d}.|Voit nostaa varasi {d} asti.|Puedes retirar tus fondos hasta el {d}.|Du kan ta ut pengene dine frem til {d}.|Du kan ta ut dina pengar till och med {d}.|Vous pouvez retirer vos fonds jusqu’au {d}.|Sie können Ihr Guthaben bis {d} abheben.|Je kunt je geld opnemen tot {d}.',
    wd: 'Withdraw|Hæv|Nosta|Retirar|Ta ut|Ta ut|Retirer|Auszahlen|Opnemen',
    tips: 'Tips for a good photo|Tip til et godt foto|Vinkkejä hyvään kuvaan|Consejos para una buena foto|Tips for et godt bilde|Tips för ett bra foto|Conseils pour une bonne photo|Tipps für ein gutes Foto|Tips voor een goede foto',
    tipsL: 'All four corners visible · Sharp text, no glare · Issued in the last 3 months · PDF or photo, up to 10 MB|Alle fire hjørner synlige · Skarp tekst, ingen refleks · Udstedt inden for 3 måneder · PDF eller foto, op til 10 MB|Kaikki neljä kulmaa näkyvissä · Terävä teksti, ei heijastuksia · Annettu viimeisen 3 kk aikana · PDF tai kuva, enintään 10 Mt|Las cuatro esquinas visibles · Texto nítido, sin reflejos · Emitido en los últimos 3 meses · PDF o foto, hasta 10 MB|Alle fire hjørner synlige · Skarp tekst, ingen gjenskinn · Utstedt siste 3 måneder · PDF eller bilde, opptil 10 MB|Alla fyra hörn synliga · Skarp text, ingen reflex · Utfärdat senaste 3 månaderna · PDF eller foto, upp till 10 MB|Les quatre coins visibles · Texte net, sans reflet · Émis il y a moins de 3 mois · PDF ou photo, 10 Mo max|Alle vier Ecken sichtbar · Scharfer Text, keine Spiegelung · Nicht älter als 3 Monate · PDF oder Foto, bis 10 MB|Alle vier hoeken zichtbaar · Scherpe tekst, geen glans · Maximaal 3 maanden oud · PDF of foto, tot 10 MB',
    resTxt: 'All features are available again. Thank you for your patience.|Alle funktioner er tilgængelige igen. Tak for din tålmodighed.|Kaikki toiminnot ovat taas käytössäsi. Kiitos kärsivällisyydestäsi.|Todas las funciones vuelven a estar disponibles. Gracias por tu paciencia.|Alle funksjoner er tilgjengelige igjen. Takk for tålmodigheten.|Alla funktioner är tillgängliga igen. Tack för ditt tålamod.|Toutes les fonctions sont de nouveau disponibles. Merci de votre patience.|Alle Funktionen sind wieder verfügbar. Danke für Ihre Geduld.|Alle functies zijn weer beschikbaar. Bedankt voor je geduld.',
    close: 'Close|Luk|Sulje|Cerrar|Lukk|Stäng|Fermer|Schließen|Sluiten',
    fail: 'Could not complete. Please try again.|Kunne ikke gennemføres. Prøv igen.|Ei onnistunut. Yritä uudelleen.|No se pudo completar. Inténtalo de nuevo.|Kunne ikke fullføres. Prøv igjen.|Det gick inte. Försök igen.|Échec. Réessayez.|Nicht möglich. Bitte erneut versuchen.|Mislukt. Probeer het opnieuw.',
    reason: 'Reason|Årsag|Syy|Motivo|Årsak|Orsak|Motif|Grund|Reden',
    uploading: 'Uploading…|Uploader…|Lähetetään…|Subiendo…|Laster opp…|Laddar upp…|Téléversement…|Wird hochgeladen…|Uploaden…',
    tl1: 'Review started|Gennemgang startet|Tarkistus alkoi|Revisión iniciada|Gjennomgang startet|Granskning påbörjad|Vérification commencée|Prüfung gestartet|Controle gestart',
    tl2: 'Information requested|Oplysninger anmodet|Tietoja pyydetty|Información solicitada|Informasjon etterspurt|Information begärd|Informations demandées|Angaben angefordert|Informatie gevraagd',
    tl3: 'Documents received|Dokumenter modtaget|Asiakirjat vastaanotettu|Documentos recibidos|Dokumenter mottatt|Dokument mottagna|Documents reçus|Dokumente erhalten|Documenten ontvangen',
    tl4: 'Under review|Under gennemgang|Tarkistuksessa|En revisión|Under gjennomgang|Under granskning|En cours d’examen|In Prüfung|In behandeling',
    tl5: 'Decision|Afgørelse|Päätös|Decisión|Avgjørelse|Beslut|Décision|Entscheidung|Besluit'
  };
  function T(k, v) { var a = String(CT[k] || k).split('|'); var s = a[LG.indexOf(lang())] || a[0]; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }

  /* ───────── staff catalogs ───────── */
  var DOCS = {
    passport: ['Passport', 'Photo page, all corners visible'], idcard: ['ID card', 'Both sides'], selfie: ['Selfie with ID', 'Hold your ID next to your face'],
    address: ['Proof of address', 'Utility bill or bank letter, issued in the last 3 months'], bank: ['Bank statement', 'Shows the payment, last 3 months'],
    payslip: ['Payslips', 'Last 3 months'], contract: ['Sale / purchase contract', 'Shows the amount and both parties'], tax: ['Tax return', 'Latest year'],
    company: ['Company documents', 'Registration extract'], wallet: ['Wallet screenshot', 'Shows the address and your name, or a signed message'],
    letter: ['Explanation letter', 'A few lines in your own words'], invoice: ['Invoice / receipt', 'For the payment in question']
  };
  var REASONS = [
    { k: 'id', t: 'Identity verification needed', lv: 'info', docs: ['passport', 'selfie'], m: 'To keep your account safe, we need to confirm your identity again. Please upload the documents below. This is a standard check and does not mean you did anything wrong.' },
    { k: 'address', t: 'Proof of address needed', lv: 'info', docs: ['address'], m: 'We could not confirm the address on your account. Please upload a recent document that shows your name and address.' },
    { k: 'sof', t: 'Source of funds', lv: 'limited', docs: ['bank', 'address'], m: 'To keep your account safe, we need to confirm where your recent deposit comes from. This is a standard check and does not mean you did anything wrong. Please upload the documents below.' },
    { k: 'sow', t: 'Source of wealth', lv: 'limited', docs: ['tax', 'bank', 'payslip'], m: 'Because of the volume on your account, we need to understand how your funds were built up. Please upload the documents below.' },
    { k: 'activity', t: 'Unusual activity', lv: 'limited', docs: ['letter', 'invoice'], m: 'We noticed activity on your account that is different from your usual pattern. Please tell us more using the documents below.' },
    { k: 'sender', t: 'Payment sender mismatch', lv: 'limited', docs: ['bank'], m: 'The name on a recent payment does not match the name on your account. Please upload a statement that shows who sent the payment.' },
    { k: 'wallet', t: 'Wallet ownership', lv: 'limited', docs: ['wallet'], m: 'A crypto payment arrived from a wallet we do not know. Please confirm that the wallet belongs to you.' },
    { k: 'security', t: 'Suspected unauthorized access', lv: 'frozen', docs: ['idcard', 'selfie'], m: 'We paused your account because we saw sign-in activity that does not look like you. Please confirm your identity and change your password after we reopen your account.' },
    { k: 'dispute', t: 'Chargeback or dispute', lv: 'restricted', docs: ['invoice'], m: 'A payment on your account is being disputed. Please send us the documents below so we can finish the review.' },
    { k: 'official', t: 'Official request', lv: 'frozen', docs: [], m: 'We received an official request and have to pause your account. We are not able to share more details. Your funds are safe.' },
    { k: 'terms', t: 'Terms of service', lv: 'restricted', docs: ['letter'], m: 'We reviewed activity on your account against our terms of service. Please reply using the document below so we can finish the review.' },
    { k: 'dormant', t: 'Inactive account', lv: 'info', docs: ['idcard'], m: 'Your account has been inactive for a long time. Please confirm that you still want to keep it by uploading an ID document.' }
  ];
  var LEVELS = [
    { k: 'info', n: 'Request only', d: 'Nothing is blocked. The client gets a message and a document list.' },
    { k: 'limited', n: 'Limited', d: 'Deposits and swaps work. Withdrawals only to the client’s bank account.' },
    { k: 'restricted', n: 'Restricted', d: 'No deposits, swaps or withdrawals until the review is finished. Funds are safe.' },
    { k: 'frozen', n: 'Frozen', d: 'Everything is paused (security or legal hold). Client can still log in and upload documents.' }
  ];
  var QR = ['Blurry', 'Expired', 'Cropped', 'Wrong document', 'Older than 3 months', 'Name does not match'];
  var ICON = {
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', check: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    up: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>', out: '<path d="M7 17L17 7M9 7h8v8"/>', msg: '<path d="M4 5h16v11H9l-5 4z"/>'
  };
  function ic(k, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || '') + '</svg>'; }
  function fmtD(ts) { try { return new Date(ts).toLocaleDateString(lang() === 'en' ? 'en-GB' : lang(), { day: 'numeric', month: 'short' }); } catch (e) { return ''; } }
  function fmtDT(ts) { try { return new Date(ts).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

  /* ───────── shared CSS ───────── */
  var CSS = ':host{all:initial;font-family:-apple-system,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;color:var(--tx);--bg:#0B1220;--pan:#111827;--pan2:#1A1F2E;--bd:rgba(255,255,255,.09);--tx:#F1F5F9;--mu:#94A3B8;--pri:#00E5FF;--pri2:#8B5CF6;--ok:#10B981;--wr:#F59E0B;--bad:#F87171;--cta:linear-gradient(135deg,#00d4ff,#a855f7);--ct:#04121a}' +
    ':host([data-th=l]){--bg:#F4F6FB;--pan:#fff;--pan2:#EEF1F7;--bd:rgba(15,23,42,.1);--tx:#0F172A;--mu:#5B6472;--pri:#0891B2;--pri2:#7C3AED;--ok:#059669;--wr:#B45309;--bad:#DC2626;--cta:linear-gradient(135deg,#06b6d4,#8b5cf6);--ct:#fff}' +
    '*{box-sizing:border-box;margin:0;padding:0}button,input,textarea,select{font:inherit;color:inherit}button{cursor:pointer;border:0;background:none}' +
    '.mask{position:fixed;inset:0;background:rgba(3,7,18,.6);backdrop-filter:blur(3px);z-index:100200;display:flex;align-items:center;justify-content:center;animation:f .18s ease}@keyframes f{from{opacity:0}}' +
    '.sheet{background:var(--bg);border:1px solid var(--bd);border-radius:24px;width:min(1180px,calc(100vw - 32px));max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 90px rgba(0,0,0,.55);animation:u .22s cubic-bezier(.2,.9,.3,1)}@keyframes u{from{transform:translateY(14px);opacity:0}}' +
    '.sh{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid var(--bd);flex:none}.sh h2{font-size:18px;font-weight:800;letter-spacing:-.3px;flex:1;min-width:0}.sh small{display:block;font-size:12px;font-weight:500;color:var(--mu);margin-top:2px}' +
    '.x{width:36px;height:36px;border-radius:12px;background:var(--pan2);display:flex;align-items:center;justify-content:center;color:var(--mu);flex:none}.x:hover{color:var(--tx)}' +
    '.body{display:flex;gap:18px;padding:18px 20px;overflow:auto;flex:1;min-height:0}.col{flex:1.15;min-width:0}.col2{width:410px;flex:none}' +
    '.card{background:var(--pan);border:1px solid var(--bd);border-radius:18px;padding:16px;margin-bottom:12px}.card h3{font-size:13.5px;font-weight:800;margin-bottom:8px}' +
    '.lab{font-size:10.5px;letter-spacing:1.1px;font-weight:800;color:var(--mu);margin:14px 0 6px;text-transform:uppercase}.lab:first-child{margin-top:0}' +
    '.seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:var(--pan2);padding:4px;border-radius:14px}.seg button{padding:10px 4px;border-radius:10px;font-size:12.5px;font-weight:800;color:var(--mu);line-height:1.2}.seg button.on{background:var(--tx);color:var(--bg)}.seg button.on.l-limited{background:var(--wr);color:#1c1303}.seg button.on.l-restricted,.seg button.on.l-frozen{background:var(--bad);color:#2a0606}.seg button.on.l-info{background:var(--pri);color:#04121a}.seg button[disabled]{opacity:.35;cursor:not-allowed}' +
    '.hint{font-size:12px;color:var(--mu);margin-top:6px;line-height:1.45}.fld{width:100%;background:var(--pan2);border:1px solid var(--bd);border-radius:12px;padding:11px 13px;font-size:13.5px;outline:none}.fld:focus{border-color:var(--pri)}textarea.fld{min-height:104px;resize:vertical;line-height:1.5}' +
    '.dk{display:flex;align-items:center;gap:10px;padding:9px 2px;border-bottom:1px dashed var(--bd)}.dk:last-child{border:0}.dk input[type=checkbox]{width:19px;height:19px;accent-color:var(--pri);flex:none}.dk b{font-size:13px;display:block}.dk span{font-size:11.5px;color:var(--mu)}.dk .rq{margin-left:auto;font-size:11px;font-weight:800;color:var(--wr);cursor:pointer;padding:3px 8px;border-radius:99px;background:rgba(245,158,11,.12);white-space:nowrap}.dk .rq.off{color:var(--mu);background:var(--pan2)}' +
    '.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.pl{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:99px;font-size:11.5px;font-weight:800;background:var(--pan2);color:var(--mu);white-space:nowrap}.pl.ok{background:rgba(16,185,129,.15);color:var(--ok)}.pl.wr{background:rgba(245,158,11,.16);color:var(--wr)}.pl.bad{background:rgba(248,113,113,.15);color:var(--bad)}.pl.pri{background:rgba(0,229,255,.13);color:var(--pri)}.pl.pu{background:rgba(139,92,246,.18);color:#a78bfa}' +
    '.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;padding:13px 18px;font-weight:800;font-size:14px;background:var(--cta);color:var(--ct);min-height:46px;transition:transform .12s,filter .12s}.btn:hover{filter:brightness(1.07)}.btn:active{transform:scale(.98)}.btn.g{background:var(--pan2);color:var(--tx);border:1px solid var(--bd)}.btn.w{background:linear-gradient(135deg,#f59e0b,#f87171);color:#2a1103}.btn.ok{background:linear-gradient(135deg,#10b981,#34d399);color:#03130c}.btn.bad{background:rgba(248,113,113,.14);color:var(--bad);border:1px solid rgba(248,113,113,.3)}.btn[disabled]{opacity:.5;pointer-events:none}.btn.s{min-height:34px;padding:7px 12px;font-size:12.5px;border-radius:10px}' +
    '.err{color:var(--bad);font-size:12.5px;min-height:18px;margin-top:8px}.sw{display:none}.mini{font-size:11.5px;color:var(--mu)}' +
    '.tl{position:relative;padding-left:24px}.tl .s{position:relative;padding:0 0 14px}.tl .s:before{content:"";position:absolute;left:-17px;top:18px;bottom:-2px;width:2px;background:var(--bd)}.tl .s:last-child:before{display:none}.tl .s i{position:absolute;left:-24px;top:3px;width:15px;height:15px;border-radius:50%;background:var(--pan2);border:2px solid var(--bd)}.tl .s.d i{background:var(--ok);border-color:var(--ok)}.tl .s.n i{background:var(--bg);border-color:var(--pri);box-shadow:0 0 0 4px rgba(0,229,255,.16)}.tl .s b{font-size:13.5px;display:block}.tl .s span{font-size:12px;color:var(--mu)}' +
    '.ph{width:100%;border-radius:36px;background:var(--bg);border:8px solid #1b2234;overflow:hidden;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.4)}:host([data-th=l]) .ph{border-color:#cbd3e2}.ph:before{content:"";position:absolute;top:7px;left:50%;transform:translateX(-50%);width:90px;height:22px;background:#05080f;border-radius:16px;z-index:3}.ph .in{padding:44px 14px 16px;height:640px;overflow:auto;pointer-events:none}.ph.live .in{pointer-events:auto}' +
    '.pt{display:flex;gap:6px;margin-bottom:10px}.pt button{flex:1;padding:8px;border-radius:10px;font-size:12px;font-weight:800;background:var(--pan2);color:var(--mu)}.pt button.on{background:var(--tx);color:var(--bg)}' +
    /* client view */
    '.cv{display:flex;flex-direction:column;gap:12px;font-size:14px}.cv .hd{display:flex;gap:12px;align-items:center}.cv .ci{width:46px;height:46px;border-radius:15px;display:flex;align-items:center;justify-content:center;flex:none;background:rgba(0,229,255,.12);color:var(--pri)}.cv .ci.wr{background:rgba(245,158,11,.15);color:var(--wr)}.cv .ci.bad{background:rgba(248,113,113,.15);color:var(--bad)}.cv .ci.ok{background:rgba(16,185,129,.15);color:var(--ok)}.cv .ci.pu{background:rgba(139,92,246,.18);color:#a78bfa}' +
    '.cv h2{font-size:19px;font-weight:800;letter-spacing:-.3px;line-height:1.2}.cv .no{font-size:11.5px;color:var(--mu);margin-top:2px}.cv .msg{font-size:13.5px;line-height:1.55;color:var(--mu)}.cv .dc{display:flex;gap:10px;align-items:center;padding:12px;border-radius:16px;background:var(--pan);border:1px solid var(--bd)}.cv .dc .ci{width:38px;height:38px;border-radius:12px}.cv .dc b{font-size:13.5px;display:block}.cv .dc span.t{font-size:11.5px;color:var(--mu);display:block;margin-top:1px}.cv .rj{margin-top:6px;padding:8px 10px;border-radius:10px;background:rgba(248,113,113,.1);color:var(--bad);font-size:12.5px}' +
    '.cv .big{text-align:center;padding:22px 14px}.cv .big .ci{margin:0 auto 12px;width:60px;height:60px;border-radius:20px}.cv .tips{font-size:12px;color:var(--mu);line-height:1.6}.cv .tips b{display:block;color:var(--tx);font-size:12.5px;margin-bottom:2px}' +
    /* floating card + intro */
    '.fl{position:fixed;right:18px;bottom:22px;z-index:100150;width:min(340px,calc(100vw - 28px));animation:u .3s}.fl .c{background:var(--pan);border:1px solid rgba(245,158,11,.5);border-radius:20px;padding:14px;box-shadow:0 18px 50px rgba(0,0,0,.45);background-image:linear-gradient(160deg,rgba(245,158,11,.14),transparent 60%)}.fl .c.ok{border-color:rgba(16,185,129,.5);background-image:linear-gradient(160deg,rgba(16,185,129,.14),transparent 60%)}.fl .c.pu{border-color:rgba(139,92,246,.5);background-image:linear-gradient(160deg,rgba(139,92,246,.16),transparent 60%)}.fl .c.bad{border-color:rgba(248,113,113,.5);background-image:linear-gradient(160deg,rgba(248,113,113,.14),transparent 60%)}.fl b{font-size:14px}.fl p{font-size:12.5px;color:var(--mu);margin:3px 0 10px;line-height:1.45}.fl .x{width:28px;height:28px;border-radius:9px;position:absolute;top:10px;right:10px}' +
    '@media (max-width:900px){.fl{right:12px;left:12px;width:auto;bottom:calc(86px + env(safe-area-inset-bottom))}}' +
    '.pill{position:fixed;left:16px;bottom:18px;z-index:100140;display:flex;align-items:center;gap:8px;padding:10px 14px;border-radius:99px;background:var(--pan);border:1px solid var(--bd);box-shadow:0 10px 30px rgba(0,0,0,.4);font-size:13px;font-weight:800;color:var(--tx)}.pill i{font-style:normal;min-width:20px;height:20px;border-radius:99px;background:var(--bad);color:#2a0606;display:flex;align-items:center;justify-content:center;font-size:11.5px;padding:0 6px}' +
    '.intro{position:fixed;left:16px;bottom:70px;z-index:100145;width:min(360px,calc(100vw - 32px));background:var(--pan);border:1px solid rgba(0,229,255,.4);border-radius:20px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.5);background-image:linear-gradient(160deg,rgba(0,229,255,.12),rgba(139,92,246,.1));animation:u .3s}.intro h4{font-size:15px;margin:8px 0 4px}.intro p{font-size:12.5px;color:var(--mu);line-height:1.5;margin-bottom:12px}' +
    '@media (max-width:900px){.mask{align-items:flex-end}.sheet{width:100vw;max-height:94vh;border-radius:24px 24px 0 0;border-bottom:0}.body{flex-direction:column;padding:14px}.col2{width:100%}.ph .in{height:560px}.seg{grid-template-columns:repeat(2,1fr)}}' +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}';

  var host = null, root = null;
  function mount(id) {
    var h = document.getElementById(id); if (h) { h.setAttribute('data-th', light() ? 'l' : 'd'); return h.shadowRoot; }
    h = document.createElement('div'); h.id = id; h.setAttribute('data-nci18n', 'off'); h.className = 'nc-no-i18n'; h.setAttribute('data-th', light() ? 'l' : 'd');
    var r = h.attachShadow({ mode: 'open' }); r.innerHTML = '<style>' + CSS + TOPCSS + '</style><div id="m"></div>';
    document.body.appendChild(h); return r;
  }

  /* ───────── client view (used by the real client screen and by the staff preview) ───────── */
  function daysLeft(c) { return c.deadline ? Math.ceil((c.deadline - Date.now()) / 864e5) : null; }
  function levelTitle(c) { if (c.outcome === 'restored') return T('restored'); if (c.outcome === 'closed') return T('done'); var l = c.level; return T(l === 'info' ? 'info' : l === 'closing' ? 'closing' : l); }
  function levelCls(c) { if (c.outcome === 'restored') return 'ok'; var l = c.level; return l === 'closing' ? 'pu' : (l === 'frozen' || l === 'restricted') ? 'bad' : l === 'info' ? '' : 'wr'; }
  function steps(c) {
    var docs = c.docs || [], pend = docs.some(function (d) { return d.status === 'requested' || d.status === 'rejected'; }), fin = !!c.closedAt || c.outcome;
    var out = [{ t: T('tl1'), d: c.createdAt, s: 'd' }];
    if (docs.length) out.push({ t: T('tl2'), d: c.createdAt, s: 'd' }, { t: T('tl3'), d: 0, s: pend ? 'n' : 'd' });
    out.push({ t: T('tl4'), d: 0, s: fin ? 'd' : (!pend ? 'n' : '') }, { t: T('tl5'), d: c.closedAt || 0, s: fin ? 'd' : '' });
    return out;
  }
  function clientView(c, live) {
    var h = '<div class="cv">', fin = !!c.closedAt, rest = c.outcome === 'restored', cls = accent(c);
    var docs = c.docs || [], need = docs.filter(function (d) { return d.status === 'requested' || d.status === 'rejected'; }).length, got = docs.length - need;
    var icon = rest ? 'check' : c.level === 'closing' ? 'info' : (c.level === 'frozen' || c.level === 'restricted') ? 'lock' : c.level === 'limited' ? 'lock' : need ? 'doc' : 'shield';
    var chip = rest ? ic('check', 14) + esc(T('done')) : need ? ic('alert', 14) + esc(T('needAct')) : ic('clock', 14) + esc(T('revTitle'));
    h += '<div class="hero ' + cls + '"><div class="bi">' + ic(icon, 32) + '</div><span class="chip">' + chip + '</span><h2>' + esc(rest ? T('restored') : levelTitle(c)) + '</h2><div class="no">' + esc(T('title')) + ' · #' + esc(c.no) + (rest && c.closedAt ? ' · ' + esc(fmtD(c.closedAt)) : '') + '</div><div class="lm">' + esc(limText(c)) + '</div></div>';
    h += '<div class="cgw"><div class="stt">' + esc(T('capT')) + '</div><div class="cg">' + capsHtml(c, true) + '</div></div>';
    if (rest) return h + '</div>';
    if (c.message) h += '<div class="card" style="margin:0"><h3>' + esc(T('why')) + '</h3><div class="msg">' + esc(c.message).replace(/\n/g, '<br>') + '</div></div>';
    if (c.level === 'closing' && c.closeUntil) h += '<div class="card" style="margin:0;border-color:rgba(139,92,246,.4)"><div class="msg" style="color:var(--tx)">' + esc(T('closeBy', { d: fmtD(c.closeUntil) })) + '</div>' + (live ? '<button class="btn" style="margin-top:12px;width:100%" data-a="wd">' + ic('out') + esc(T('wd')) + '</button>' : '') + '</div>';
    if (docs.length) {
      var dl = daysLeft(c), chip2 = '';
      if (dl != null && !fin && need) chip2 = dl < 0 ? '<span class="pl bad">' + esc(T('over')) + '</span>' : dl === 0 ? '<span class="pl bad">' + esc(T('today')) + '</span>' : '<span class="pl ' + (dl <= 2 ? 'bad' : 'wr') + '">' + ic('clock', 13) + esc(T('left', { n: dl })) + '</span>';
      h += '<div class="row" style="justify-content:space-between"><b style="font-size:15px">' + esc(T('docs')) + '</b>' + chip2 + '</div>';
      h += '<div class="dp"><div class="pgb" style="--ac:var(--' + (cls === 'ok' ? 'ok' : 'pri') + ')"><i style="width:' + Math.round(got / docs.length * 100) + '%"></i></div><span>' + esc(T('topProg', { a: got, b: docs.length })) + '</span></div>';
      docs.forEach(function (d) {
        var st = d.status, nd = st === 'requested' || st === 'rejected', tag = st === 'approved' ? '<span class="pl ok">' + esc(T('acc')) + '</span>' : st === 'uploaded' ? '<span class="pl pri">' + esc(T('rec')) + '</span>' : '';
        var btn = nd && live && !fin ? '<button class="btn s" data-a="up" data-d="' + esc(d.id) + '">' + ic('up', 14) + esc(st === 'rejected' ? T('reup') : T('upload')) + '</button><input type="file" class="sw" data-f="' + esc(d.id) + '" accept=".pdf,.png,.jpg,.jpeg,.webp,.heic,.doc,.docx">' : nd && !live ? '<span class="pl pri">' + ic('up', 13) + esc(T('upload')) + '</span>' : '';
        h += '<div><div class="dc"><div class="ci ' + (st === 'approved' ? 'ok' : st === 'rejected' ? 'bad' : st === 'uploaded' ? '' : 'wr') + '">' + ic(st === 'approved' ? 'check' : 'doc', 18) + '</div><div style="flex:1;min-width:0"><b>' + esc(d.label) + '</b><span class="t">' + esc(d.hint || '') + '</span></div>' + tag + btn + '</div>' + (st === 'rejected' && d.rejReason ? '<div class="rj">' + esc(T('reason')) + ': ' + esc(d.rejReason) + '</div>' : '') + '</div>';
      });
      if (need) h += '<div class="card tips" style="margin:0"><b>' + esc(T('tips')) + '</b>' + esc(T('tipsL')) + '</div>';
    }
    if (!fin && !need && c.level !== 'closing') h += '<div class="card" style="margin:0;text-align:center"><div class="ci" style="margin:0 auto 10px;width:50px;height:50px;border-radius:16px">' + ic('shield', 24) + '</div><b>' + esc(T('revTitle')) + '</b><div class="msg" style="margin-top:4px">' + esc(T('usually')) + '</div></div>';
    h += '<div class="card" style="margin:0"><h3>' + esc(T('prog')) + '</h3><div class="tl">' + steps(c).map(function (x) { return '<div class="s ' + x.s + '"><i></i><b>' + esc(x.t) + '</b>' + (x.d ? '<span>' + esc(fmtD(x.d)) + '</span>' : '') + '</div>'; }).join('') + '</div></div>';
    h += '<div class="mini" style="text-align:center">' + ic('shield', 13) + ' ' + esc(T('safe')) + '</div>';
    if (live && c.appeal) h += '<div class="card" style="margin:0;text-align:center"><div class="msg">' + esc(T('appealSent')) + '</div></div>';
    else if (live && (c.level === 'closing' || (c.status === 'limited' && !fin))) h += '<div id="ap"><button class="btn g" style="width:100%" data-a="ap">' + esc(T('appeal')) + '</button></div>';
    return h + '</div>';
  }
  function bannerView(c) {
    var cls = levelCls(c), pend = (c.docs || []).some(function (d) { return d.status === 'requested' || d.status === 'rejected'; });
    return { cls: cls, t: c.outcome === 'restored' ? T('restored') : pend ? T('needAct') : levelTitle(c), p: c.outcome === 'restored' ? T('resTxt') : pend ? T('info') : T('usually') };
  }

  /* ───────── client side: floating card + sheet ───────── */
  var CUR = null, cliRoot = null, polling = 0, busy = false;
  function skipClient() { return !!SS('nc_agv') || !tok() || LS('user_role') === 'admin' || !!SS('nc_admin_view'); }
  function loadMine() {
    if (skipClient()) { CUR = null; paintCli(); return Promise.resolve(); }
    return post('caseMine', {}).then(function (r) { if (r && r.ok) { CUR = r.case || null; paintCli(); } });
  }

  /* ───────── capabilities (what works right now) ───────── */
  function caps(c) {
    var L = c.level, rest = c.outcome === 'restored';
    function q(a, b, d, e) { return [{ k: 'capDep', s: a }, { k: 'capEx', s: b }, { k: 'capWd', s: d }, { k: 'capCard', s: e }]; }
    if (rest || L === 'info') return q('ok', 'ok', 'ok', 'ok');
    if (L === 'limited') return q('ok', 'ok', 'part', 'ok');
    if (L === 'closing') return q('no', 'no', 'ok', 'no');
    return q('no', 'no', 'no', 'no');
  }
  function capsHtml(c, big) {
    return caps(c).map(function (x) { var st = x.s; return '<div class="cp ' + st + '"><i>' + ic(st === 'ok' ? 'check' : st === 'part' ? 'alert' : 'x', big ? 15 : 12) + '</i><span>' + esc(T(x.k)) + '</span>' + (big ? '<em>' + esc(T(st === 'ok' ? 'stOk' : st === 'part' ? 'stBank' : 'stNo')) + '</em>' : '') + '</div>'; }).join('');
  }
  function accent(c) {
    if (c.outcome === 'restored') return 'ok';
    var pend = (c.docs || []).some(function (d) { return d.status === 'requested' || d.status === 'rejected'; });
    if (c.level === 'info') return pend ? 'wr' : 'in';
    return levelCls(c) || 'in';
  }
  var AC = '.wr{--ac:#F59E0B}.bad{--ac:#F87171}.pu{--ac:#A78BFA}.ok{--ac:#10B981}.in{--ac:#00E5FF}';
  var TBM = '.tb .r{flex-direction:column;align-items:stretch;gap:12px;padding:16px 14px 14px 18px}.tb .ico{width:46px;height:46px;border-radius:15px}.tb .hd{gap:12px;align-items:flex-start}.tb .ac{min-width:0}.tb .go{min-height:54px;width:100%;font-size:16px}.tb .bar{flex:1 1 120px}.tb h2{font-size:18px}.tb{margin:10px 12px 2px;border-radius:18px}';
  var TOPCSS = ':host{display:block}.tbw{container-type:inline-size}.tb{margin:10px 16px 2px;border-radius:18px;background:var(--pan);border:1px solid var(--bd);position:relative;overflow:hidden;box-shadow:0 6px 20px rgba(0,0,0,.18);animation:u .35s}' +
    '.tb::before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--ac)}.tb::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,color-mix(in srgb,var(--ac) 14%,transparent),transparent 45%)}' + '.tb.wr,.hero.wr{--ac:#F59E0B}.tb.bad,.hero.bad{--ac:#F87171}.tb.pu,.hero.pu{--ac:#A78BFA}.tb.ok,.hero.ok{--ac:#10B981}.tb.in,.hero.in{--ac:#00E5FF}' +
    '.tb .r{position:relative;z-index:1;display:flex;align-items:center;gap:14px;padding:12px 16px 12px 20px}.tb .ico{width:44px;height:44px;border-radius:15px;display:flex;align-items:center;justify-content:center;flex:none;color:var(--ac);background:color-mix(in srgb,var(--ac) 16%,transparent)}' +
    '.tb .hd{display:flex;gap:16px;align-items:center;flex:1;min-width:0}.tb .tx{flex:1;min-width:0}.tb .chip{display:inline-flex;align-items:center;gap:6px;padding:2px 9px;border-radius:99px;font-size:11.5px;font-weight:800;color:var(--ac);background:color-mix(in srgb,var(--ac) 13%,transparent);margin-bottom:4px}' +
    '.tb h2{font-size:16.5px;line-height:1.25;font-weight:800;letter-spacing:-.2px;margin:0 0 3px}.tb .sb{font-size:14px;line-height:1.5;color:var(--mu)}.tb .sb b{color:var(--tx);font-weight:700}' +
    '.cps{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.cp{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border-radius:99px;font-size:12px;font-weight:700;background:var(--pan2);color:var(--tx)}.cp i{width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}.cp.ok i{background:rgba(16,185,129,.2);color:var(--ok)}.cp.no i{background:rgba(248,113,113,.2);color:var(--bad)}.cp.part i{background:rgba(245,158,11,.2);color:var(--wr)}' +
    '.tb .pg{margin-top:10px;display:flex;align-items:center;gap:10px;font-size:12.5px;color:var(--mu);font-weight:600;flex-wrap:wrap}.tb .bar,.pgb{flex:0 0 150px;max-width:100%;height:7px;border-radius:9px;background:rgba(148,163,184,.25);overflow:hidden}.tb .bar i,.pgb i{display:block;height:100%;border-radius:9px;background:var(--ac)}' +
    '.tb .ac{display:flex;flex-direction:column;gap:8px;flex:none;min-width:180px}.tb .go{min-height:44px;padding:0 22px;border-radius:15px;border:0;cursor:pointer;font-family:inherit;font-weight:800;font-size:15.5px;line-height:1;color:var(--ct);background:var(--cta);display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 8px 22px -8px rgba(0,212,255,.6)}.tb .go:focus-visible,.tb .sec:focus-visible,.tb .cl:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '.tb .sec{min-height:40px;border-radius:12px;border:1px solid var(--bd);background:transparent;color:var(--tx);font-family:inherit;font-weight:700;font-size:13.5px;line-height:1;cursor:pointer}.tb .cl{position:absolute;z-index:2;right:10px;top:10px;width:36px;height:36px;border-radius:11px;border:0;background:transparent;color:var(--mu);cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '@keyframes u{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}' +
    '@container (max-width:640px){' + TBM + '}' +
    '@supports not (container-type:inline-size){@media (max-width:760px){' + TBM + '}}' +
    '@media (prefers-reduced-motion:reduce){.tb{animation:none}}' +
    /* review page (hero + capability grid) */
    '.hero{position:relative;overflow:hidden;border-radius:24px;padding:22px 20px;border:1px solid color-mix(in srgb,var(--ac) 38%,var(--bd));background:linear-gradient(160deg,color-mix(in srgb,var(--ac) 22%,var(--pan)),var(--pan) 72%)}' +
    '.hero::after{content:"";position:absolute;right:-60px;top:-60px;width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--ac) 30%,transparent),transparent 70%);pointer-events:none}' +
    '.hero .bi{width:64px;height:64px;border-radius:22px;display:flex;align-items:center;justify-content:center;color:var(--ac);background:color-mix(in srgb,var(--ac) 18%,transparent);box-shadow:0 0 0 8px color-mix(in srgb,var(--ac) 9%,transparent);margin-bottom:16px;position:relative;z-index:1}' +
    '.hero .chip{display:inline-flex;align-items:center;gap:6px;padding:4px 11px;border-radius:99px;font-size:12px;font-weight:800;color:var(--ac);background:color-mix(in srgb,var(--ac) 16%,transparent);margin-bottom:10px;position:relative;z-index:1}' +
    '.hero h2{font-size:25px;line-height:1.15;font-weight:800;letter-spacing:-.5px;position:relative;z-index:1}.hero .no{font-size:12px;color:var(--mu);margin-top:6px;position:relative;z-index:1}.hero .lm{margin-top:14px;font-size:14.5px;line-height:1.5;font-weight:700;position:relative;z-index:1}' +
    '.cgw .stt{font-size:12px;letter-spacing:.08em;text-transform:uppercase;font-weight:800;color:var(--mu);margin:2px 2px 8px}.cg{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.cg .cp{flex-direction:column;align-items:flex-start;gap:10px;padding:14px;border-radius:18px;background:var(--pan);border:1px solid var(--bd)}.cg .cp i{width:30px;height:30px}.cg .cp span{font-size:14.5px;font-weight:800}.cg .cp em{font-style:normal;font-size:12.5px;color:var(--mu);font-weight:600;margin-top:-6px}' +
    '.cg .cp.no{border-color:rgba(248,113,113,.28)}.cg .cp.part{border-color:rgba(245,158,11,.3)}' +
    '.dp{display:flex;align-items:center;gap:10px;margin:2px 0 6px}.dp .pgb{flex:1}.dp span{font-size:12.5px;font-weight:700;color:var(--mu);white-space:nowrap}';
  var topRoot = null;
  function mountTop() {
    var main = document.getElementById('mainApp'), top = main && main.querySelector(':scope > .top'); if (!main) return null;
    var h = document.getElementById('ncArTop');
    if (!h) {
      h = document.createElement('div'); h.id = 'ncArTop'; h.setAttribute('data-nci18n', 'off'); h.className = 'nc-no-i18n';
      var r = h.attachShadow({ mode: 'open' }); r.innerHTML = '<style>' + CSS + TOPCSS + '</style><div id="m"></div>';
      r.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-a]'); if (!t) return; var a = t.getAttribute('data-a'); if (a === 'open') openSheet(); else if (a === 'dis' && CUR) { LS('nc_ar_done_' + CUR.id, '1'); paintTop(); } });
      topRoot = r;
    }
    h.setAttribute('data-th', light() ? 'l' : 'd'); topRoot = h.shadowRoot;
    if (top ? h.previousElementSibling !== top : h.parentNode !== main) { if (top) top.after(h); else main.insertBefore(h, main.firstChild); }
    return topRoot;
  }
  function fmtD(ts) { try { return new Date(ts).toLocaleDateString(({ en: 'en-GB', da: 'da-DK', fi: 'fi-FI', es: 'es-ES', no: 'nb-NO', sv: 'sv-SE', fr: 'fr-FR', de: 'de-DE', nl: 'nl-NL' })[lang()] || 'en-GB', { day: 'numeric', month: 'short' }); } catch (e) { return ''; } }
  function limText(c) { return c.outcome === 'restored' ? T('resTxt') : c.level === 'limited' ? T('limLimited') : c.level === 'restricted' ? T('limRestricted') : c.level === 'frozen' ? T('limFrozen') : c.level === 'closing' && c.closeUntil ? T('closeBy', { d: fmtD(c.closeUntil) }) : T('safe'); }
  function topInner(c) {
    var docs = c.docs || [], need = docs.filter(function (d) { return d.status === 'requested' || d.status === 'rejected'; }).length, got = docs.length - need;
    var rest = c.outcome === 'restored', cls = accent(c), dl = daysLeft(c), ddl = '';
    if (!rest && need && c.deadline) ddl = dl < 0 ? T('over') : dl === 0 ? T('today') : T('left', { n: dl });
    var chip = rest ? ic('check', 14) + esc(T('done')) : need ? ic('alert', 14) + esc(T('needAct')) : ic('clock', 14) + esc(T('revTitle'));
    var sub = '<span class="sb">' + (need && c.deadline && !rest ? '<b>' + esc(T('topBy', { d: fmtD(c.deadline) })) + '</b> · ' : '') + esc(limText(c)) + '</span>';
    var pg = (!rest && docs.length) ? '<div class="pg"><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + docs.length + '" aria-valuenow="' + got + '"><i style="width:' + Math.round(got / docs.length * 100) + '%"></i></div><span>' + esc(T('topProg', { a: got, b: docs.length })) + (ddl ? ' · ' + esc(ddl) : '') + '</span></div>' : '';
    var icn = rest ? 'check' : c.level === 'frozen' || c.level === 'restricted' ? 'lock' : need ? 'doc' : 'shield';
    var acts = rest ? '<button class="sec" data-a="open">' + esc(T('topSee')) + '</button>'
      : '<button class="go" data-a="open">' + (need ? ic('up', 18) + esc(T('topUp')) : esc(T('topSee')) + ' ' + ic('arrow', 18)) + '</button>' + '';
    return '<div class="tb ' + cls + '" role="alert" aria-live="polite"><div class="r"><div class="hd"><div class="ico">' + ic(icn, 26) + '</div><div class="tx"><span class="chip">' + chip + '</span><h2>' + esc(rest ? T('restored') : levelTitle(c)) + '</h2>' + sub + (rest || c.level === 'info' || c.level === 'limited' ? '' : '<div class="cps">' + capsHtml(c, false) + '</div>') + pg + '</div></div><div class="ac">' + acts + '</div></div>' + (rest ? '<button class="cl" data-a="dis" aria-label="' + esc(T('close')) + '">' + ic('x', 16) + '</button>' : '') + '</div>';
  }
  function paintTop() {
    if (skipClient()) { var x = document.getElementById('ncArTop'); if (x) x.remove(); return false; }
    var c = CUR, h0 = document.getElementById('ncArTop');
    if (!c || (c.outcome && LS('nc_ar_done_' + c.id)) || c.outcome === 'closed') { if (h0) h0.remove(); return false; }
    var r = mountTop(); if (!r) return false; var m = r.getElementById('m'); if (!m) return false;
    var sig = JSON.stringify([c.id, c.level, c.outcome, (c.docs || []).map(function (d) { return d.status; }), c.deadline, lang(), light() ? 'l' : 'd', Math.floor(Date.now() / 36e5)]); if (m.getAttribute('data-sig') === sig) return true; m.setAttribute('data-sig', sig);
    m.innerHTML = '<div class="tbw">' + topInner(c) + '</div>';
    return true;
  }
  setInterval(function () { try { if (CUR) paintTop(); } catch (e) { } }, 4000);
  /* shown right after login: strict levels re-open once per session, softer ones once per case */
  function autoOpen(c) {
    var k = 'nc_ar_seen_' + c.id + (c.outcome || ''); if (LS(k)) return; LS(k, '1');
    if (c.outcome) return;
    setTimeout(function () { if (!document.getElementById('ncArCl') || !document.getElementById('ncArCl').shadowRoot.getElementById('sheet')) openSheet(); }, 700);
  }
  /* toast when something changes while the client is in the app */
  var toastRoot = null, toastTm = 0;
  function toastCheck(c) {
    var sig = JSON.stringify([c.level, c.outcome || '', (c.docs || []).map(function (d) { return d.status; })]), k = 'nc_ar_sig_' + c.id, prev = LS(k);
    LS(k, sig); if (!prev || prev === sig) return;
    var restored = c.outcome === 'restored';
    var need = (c.docs || []).some(function (d) { return d.status === 'requested' || d.status === 'rejected'; });
    if (!restored && !need && prev.indexOf('"requested"') < 0 && prev.indexOf('"rejected"') < 0 && JSON.parse(prev)[0] === c.level) return;
    showToast(restored ? 'ok' : need ? 'wr' : 'in', restored ? T('restored') : levelTitle(c), limText(c));
  }
  function showToast(cls, title, sub) {
    var h = document.getElementById('ncArToast');
    if (!h) { h = document.createElement('div'); h.id = 'ncArToast'; h.className = 'nc-no-i18n'; h.setAttribute('data-nci18n', 'off'); var r = h.attachShadow({ mode: 'open' }); r.innerHTML = '<style>' + CSS + TOASTCSS + '</style><div id="m"></div>'; r.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-a]'); if (!t) return; var a = t.getAttribute('data-a'); hideToast(); if (a === 'open') openSheet(); }); document.body.appendChild(h); }
    h.setAttribute('data-th', light() ? 'l' : 'd'); var m = h.shadowRoot.getElementById('m');
    m.innerHTML = '<div class="ts ' + cls + '" role="status" aria-live="polite"><div class="ti">' + ic(cls === 'ok' ? 'check' : cls === 'wr' ? 'doc' : 'shield', 22) + '</div><div class="tt"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></div><button class="tb2" data-a="open">' + esc(T('topSee')) + '</button><button class="tx2" data-a="cl" aria-label="' + esc(T('close')) + '">' + ic('x', 14) + '</button></div>';
    clearTimeout(toastTm); toastTm = setTimeout(hideToast, 9000);
  }
  function hideToast() { var h = document.getElementById('ncArToast'); if (h) h.shadowRoot.getElementById('m').innerHTML = ''; }
  var TOASTCSS = ':host{position:fixed;left:0;right:0;top:10px;z-index:100300;display:flex;justify-content:center;pointer-events:none}#m{pointer-events:auto;width:min(480px,calc(100% - 20px))}' +
    '.ts{--ac:#00E5FF;display:flex;align-items:center;gap:12px;padding:12px 12px 12px 14px;border-radius:20px;background:var(--pan);border:1px solid color-mix(in srgb,var(--ac) 45%,var(--bd));box-shadow:0 20px 50px -12px rgba(0,0,0,.65);color:var(--tx);animation:tin .35s cubic-bezier(.2,.9,.3,1)}.ts.wr{--ac:#F59E0B}.ts.ok{--ac:#10B981}' +
    '@keyframes tin{from{transform:translateY(-16px);opacity:0}}.ts .ti{width:42px;height:42px;border-radius:14px;flex:none;display:flex;align-items:center;justify-content:center;color:var(--ac);background:color-mix(in srgb,var(--ac) 16%,transparent)}' +
    '.ts .tt{flex:1;min-width:0}.ts b{display:block;font-size:14.5px}.ts span{font-size:12.5px;color:var(--mu);display:block;line-height:1.35}' +
    '.tb2{flex:none;min-height:38px;padding:0 14px;border-radius:12px;border:0;cursor:pointer;font-family:inherit;font-weight:800;font-size:13px;line-height:1;color:var(--ct);background:var(--cta)}.tx2{flex:none;width:30px;height:30px;border:0;border-radius:9px;background:transparent;color:var(--mu);cursor:pointer;display:flex;align-items:center;justify-content:center}.tb2:focus-visible,.tx2:focus-visible{outline:3px solid #fff;outline-offset:2px}' +
    '@media (prefers-reduced-motion:reduce){.ts{animation:none}}';
  /* item for the bell panel: "Needs attention" */
  window.NCAcctReview = {
    attn: function () {
      var c = CUR; if (!c || c.outcome || skipClient()) return null;
      var need = (c.docs || []).some(function (d) { return d.status === 'requested' || d.status === 'rejected'; });
      return { title: levelTitle(c), sub: limText(c), cta: need ? T('topUp') : T('topSee'), go: openSheet };
    }
  };
  function paintCli() {
    cliRoot = cliRoot || mount('ncArCl'); var m = cliRoot.getElementById('m'); if (!m) return;
    var sheetOpen = !!cliRoot.getElementById('sheet');
    if (!CUR) { if (!sheetOpen) m.innerHTML = ''; try { paintTop(); } catch (e) { } return; }
    if (sheetOpen) { renderSheet(); return; }
    var c = CUR, key = 'nc_ar_x_' + c.id + (c.outcome || '');
    if (c.outcome && LS('nc_ar_done_' + c.id)) { m.innerHTML = ''; return; }
    if (SS(key)) { m.innerHTML = ''; return; }
    var b = bannerView(c);
    if (paintTop()) { m.innerHTML = ''; autoOpen(c); toastCheck(c); try { window.renderNotifications && window.renderNotifications(); } catch (e) { } return; }
    m.innerHTML = '<div class="fl"><div class="c ' + b.cls + '"><button class="x" data-a="dis" aria-label="' + esc(T('close')) + '">' + ic('x', 14) + '</button><b>' + esc(b.t) + '</b><p>' + esc(b.p) + '</p><button class="btn" style="width:100%" data-a="open">' + esc(T('cont')) + ' ' + ic('arrow', 16) + '</button></div></div>';
    if (!LS('nc_ar_seen_' + c.id)) { LS('nc_ar_seen_' + c.id, '1'); setTimeout(openSheet, 600); }
  }
  function openSheet() {
    cliRoot = cliRoot || mount('ncArCl'); cliRoot.getElementById('m').innerHTML = '<div class="mask" id="sheet"><div class="sheet" style="width:min(520px,100vw - 0px)"><div class="sh"><h2>' + esc(T('title')) + '</h2><button class="x" data-a="close" aria-label="' + esc(T('close')) + '">' + ic('x') + '</button></div><div class="body" style="display:block" id="cb"></div></div></div>';
    renderSheet();
  }
  function renderSheet() { var b = cliRoot.getElementById('cb'); if (b && CUR) { var sc = b.scrollTop; b.innerHTML = clientView(CUR, true); b.scrollTop = sc; } }
  function closeSheet() { if (CUR && CUR.outcome) LS('nc_ar_done_' + CUR.id, '1'); cliRoot.getElementById('m').innerHTML = ''; paintCli(); }
  function cliClick(e) {
    var t = e.target.closest('[data-a]'); if (!t) { if (e.target.id === 'sheet') closeSheet(); return; }
    var a = t.getAttribute('data-a');
    if (a === 'open') openSheet(); else if (a === 'close') closeSheet();
    else if (a === 'dis') { if (CUR) SS('nc_ar_x_' + CUR.id + (CUR.outcome || ''), '1'); cliRoot.getElementById('m').innerHTML = ''; }
    else if (a === 'wd') { closeSheet(); setTimeout(function () { var b = document.querySelector('#btnWithdrawV2'); if (b) b.click(); }, 250); }
    else if (a === 'up') { var f = cliRoot.querySelector('input[data-f="' + t.getAttribute('data-d') + '"]'); if (f) f.click(); }
    else if (a === 'ap') { var w = cliRoot.getElementById('ap'); w.innerHTML = '<textarea class="fld" id="apt" maxlength="1200" placeholder="' + esc(T('appealPh')) + '"></textarea><div class="err" id="ape"></div><button class="btn" style="width:100%" data-a="aps">' + esc(T('send')) + '</button>'; }
    else if (a === 'aps') {
      var v = cliRoot.getElementById('apt').value.trim(); if (v.length < 10) { cliRoot.getElementById('ape').textContent = T('appealPh'); return; }
      t.disabled = true; post('caseAppeal', { text: v }).then(function (r) { if (r && r.ok) { CUR = r.case; renderSheet(); } else { t.disabled = false; cliRoot.getElementById('ape').textContent = (r && r.error) || T('fail'); } });
    }
  }
  function cliChange(e) {
    var f = e.target.closest('input[data-f]'); if (!f || !f.files || !f.files[0]) return;
    var file = f.files[0], id = f.getAttribute('data-f'); f.value = '';
    if (file.size > 10 * 1024 * 1024) { toast('Max 10 MB'); return; }
    var btn = cliRoot.querySelector('button[data-d="' + id + '"]'); if (btn) { btn.disabled = true; btn.textContent = T('uploading'); }
    var fr = new FileReader();
    fr.onload = function () {
      post('caseUpload', { docId: id, fileName: file.name, mimeType: file.type, dataBase64: String(fr.result) }).then(function (r) {
        if (r && r.ok) { CUR = r.case; renderSheet(); } else { toast((r && r.error) || T('fail')); renderSheet(); }
      });
    };
    fr.onerror = function () { toast(T('fail')); renderSheet(); };
    fr.readAsDataURL(file);
  }
  function initClient() {
    cliRoot = mount('ncArCl'); cliRoot.addEventListener('click', cliClick); cliRoot.addEventListener('change', cliChange);
    loadMine(); clearInterval(polling); polling = setInterval(function () { if (!document.hidden) loadMine(); }, 75000);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) loadMine(); });
  }
  window.NCReviewClient = { refresh: loadMine, open: function () { if (CUR) openSheet(); } };

  /* ───────── staff side ───────── */
  var S = null, stRoot = null;
  function blankForm(agent) { var r = REASONS[2]; return { level: 'info', rk: '', msg: '', docs: {}, req: {}, custom: [], days: 7, note: '', pv: 'page' }; }
  function applyReason(f, rk) {
    var r = REASONS.filter(function (x) { return x.k === rk; })[0]; f.rk = rk; if (!r) return;
    f.level = r.lv; f.msg = r.m; f.docs = {}; f.req = {}; r.docs.forEach(function (d, i) { f.docs[d] = 1; if (i < 2) f.req[d] = 1; });
  }
  function formCase() {
    var f = S.form, r = REASONS.filter(function (x) { return x.k === f.rk; })[0], docs = [];
    Object.keys(DOCS).forEach(function (k) { if (f.docs[k]) docs.push({ id: k, label: DOCS[k][0], hint: DOCS[k][1], required: !!f.req[k], status: 'requested' }); });
    f.custom.forEach(function (l, i) { docs.push({ id: 'c' + i, label: l, hint: '', required: true, status: 'requested' }); });
    return { id: 'x', no: 'AR-XXXXX', level: f.level, reasonLabel: r ? r.t : 'Account review', message: f.msg, status: docs.length ? 'info_needed' : 'under_review', deadline: Date.now() + f.days * 864e5, createdAt: Date.now(), docs: docs, timeline: [] };
  }
  function previewHTML(c, bannerToo) {
    var b = bannerView(c);
    return '<div class="ph' + '"><div class="in">' + (S.form && S.form.pv === 'banner' ? '<div style="padding:26px 0 0"><div class="tbw">' + topInner(c) + '</div><div class="mini" style="margin:14px 2px 8px">Home screen</div><div style="background:var(--pan);border:1px solid var(--bd);border-radius:18px;padding:14px"><div style="font-size:22px;font-weight:800">$12,480.00</div><div class="mini">Total balance</div></div></div>' : clientView(c, false)) + '</div></div>';
  }
  function openStaff(email, name, opt) {
    stRoot = mount('ncArSt'); S = { email: String(email || '').toLowerCase(), name: name || '', agent: !!(opt && opt.agent), data: null, form: blankForm(), view: 'load', busy: false, err: '', rev: {}, msg: '' };
    stRoot.getElementById('m').innerHTML = '<div class="mask"><div class="sheet"><div class="sh"><h2>Account review<small>' + esc(name || email) + '</small></h2><button class="x" data-s="close">' + ic('x') + '</button></div><div class="body"><div class="mini">Loading…</div></div></div></div>';
    if (!stRoot.__b) { stRoot.__b = 1; stRoot.addEventListener('click', stClick); stRoot.addEventListener('input', stInput); stRoot.addEventListener('change', function (e) { var t = e.target; if (S && t.getAttribute && t.getAttribute('data-s') === 'reason') { applyReason(S.form, t.value); S.err = ''; stPaint(); } }); }
    post('caseList', { userEmail: S.email }).then(function (r) {
      if (!r || !r.ok) { S.view = 'err'; S.err = (r && r.error) || 'Could not load.'; } else { S.data = r; S.view = r.active ? 'case' : 'form'; }
      stPaint();
    });
  }
  function stClose() { if (stRoot) stRoot.getElementById('m').innerHTML = ''; S = null; scanDrawer(true); }
  function stPaint() {
    if (!S) return; var m = stRoot.getElementById('m'), keep = m.querySelector('.body'), sc = keep ? keep.scrollTop : 0, h = '';
    h += '<div class="mask"><div class="sheet"><div class="sh"><div class="ci" style="width:40px;height:40px;border-radius:13px;background:rgba(0,229,255,.12);color:var(--pri);display:flex;align-items:center;justify-content:center">' + ic('shield', 20) + '</div><h2>Account review<small>' + esc(S.name || S.email) + (S.name ? ' · ' + esc(S.email) : '') + '</small></h2><button class="x" data-s="close" aria-label="Close">' + ic('x') + '</button></div><div class="body">';
    if (S.view === 'err') h += '<div class="card" style="flex:1"><div class="err">' + esc(S.err) + '</div></div>';
    else if (S.view === 'form') h += formHTML();
    else if (S.view === 'case') h += caseHTML();
    h += '</div></div></div>'; m.innerHTML = h; var nb = m.querySelector('.body'); if (nb) nb.scrollTop = sc;
  }
  function pvTabs() { var pv = S.form.pv; return '<div class="pt"><button class="' + (pv === 'page' ? 'on' : '') + '" data-s="pv" data-v="page">Review page</button><button class="' + (pv === 'banner' ? 'on' : '') + '" data-s="pv" data-v="banner">Home banner</button></div>'; }
  function formHTML() {
    var f = S.form, h = '<div class="col">';
    if (S.data && S.data.history && S.data.history.length) h += '<div class="card"><h3>Earlier reviews</h3>' + S.data.history.map(function (x) { return '<div class="row mini" style="margin-bottom:4px"><span class="pl ' + (x.outcome === 'restored' ? 'ok' : 'pu') + '">' + esc(x.outcome || 'closed') + '</span>' + esc(x.reasonLabel) + ' · ' + esc(fmtD(x.closedAt)) + '</div>'; }).join('') + '</div>';
    h += '<div class="card"><div class="lab">1 · Reason</div><select class="fld" data-s="reason"><option value="">Choose a reason…</option>' + REASONS.map(function (r) { return '<option value="' + r.k + '"' + (f.rk === r.k ? ' selected' : '') + '>' + esc(r.t) + '</option>'; }).join('') + '</select>';
    h += '<div class="lab">2 · What is blocked</div><div class="seg">' + LEVELS.map(function (l) { var dis = false; return '<button class="l-' + l.k + (f.level === l.k ? ' on' : '') + '" data-s="level" data-v="' + l.k + '"' + (dis ? ' disabled' : '') + '>' + esc(l.n) + '</button>'; }).join('') + '</div>';
    h += '<div class="hint">' + esc((LEVELS.filter(function (l) { return l.k === f.level; })[0] || {}).d)  + '</div>';
    h += '<div class="lab">3 · Message the client sees (editable)</div><textarea class="fld" data-s="msg" maxlength="900" placeholder="Write in the client’s language if you can. Keep it calm and clear.">' + esc(f.msg) + '</textarea><div class="hint" id="mc">' + f.msg.length + ' / 900 · never ask for a fee or payment. The wording stays neutral for security cases.</div>';
    h += '<div class="lab">4 · Documents to request</div>' + Object.keys(DOCS).map(function (k) { return '<div class="dk"><input type="checkbox" data-s="doc" data-v="' + k + '"' + (f.docs[k] ? ' checked' : '') + '><div><b>' + esc(DOCS[k][0]) + '</b><span>' + esc(DOCS[k][1]) + '</span></div>' + (f.docs[k] ? '<span class="rq' + (f.req[k] ? '' : ' off') + '" data-s="req" data-v="' + k + '">' + (f.req[k] ? 'required' : 'optional') + '</span>' : '') + '</div>'; }).join('');
    h += f.custom.map(function (l, i) { return '<div class="dk"><input type="checkbox" checked disabled><div><b>' + esc(l) + '</b><span>Custom</span></div><span class="rq off" data-s="delc" data-v="' + i + '">remove</span></div>'; }).join('');
    h += '<div class="row" style="margin-top:8px"><input class="fld" id="cd" style="flex:1" maxlength="60" placeholder="Other document, e.g. “Marriage certificate”"><button class="btn g s" data-s="addc">Add</button></div>';
    h += '<div class="lab">5 · Deadline for the client</div><div class="seg" style="grid-template-columns:repeat(4,1fr)">' + [3, 7, 14, 30].map(function (d) { return '<button class="' + (f.days === d ? 'on' : '') + '" data-s="days" data-v="' + d + '">' + d + ' days</button>'; }).join('') + '</div>';
    h += '<div class="lab">Internal note (the client never sees this)</div><input class="fld" data-s="note" maxlength="600" placeholder="e.g. Deposit 6× higher than usual, new device on Dec 21" value="' + esc(f.note) + '">';
    h += '<div class="err" id="fe">' + esc(S.err) + '</div><div class="row" style="margin-top:6px"><button class="btn w" data-s="submit" style="flex:1.4">' + ic('lock', 17) + (f.level === 'info' ? 'Send request' : 'Apply & send to client') + '</button><button class="btn g" data-s="close" style="flex:1">Cancel</button></div></div></div>';
    h += '<div class="col2"><div class="lab" style="margin-top:0">How the client will see it</div>' + pvTabs() + previewHTML(formCase()) + '<div class="hint" style="text-align:center">Live preview. Updates as you type. Text is shown to the client in their language where we have it; your message is sent as written.</div></div>';
    return h;
  }
  function caseHTML() {
    var c = S.data.active, h = '<div class="col">', owner = true, isAg = !!S.agent;
    var lv = LEVELS.filter(function (l) { return l.k === c.level; })[0], lvn = c.level === 'closing' ? 'Closing' : lv ? lv.n : c.level;
    var stn = { info_needed: 'Waiting for the client', docs_received: 'Documents received', under_review: 'Under review', limited: 'Limited', closing: 'Closing' }[c.status] || c.status;
    h += '<div class="card"><div class="row" style="justify-content:space-between"><div><div class="mini">CASE #' + esc(c.no) + '</div><div style="font-size:18px;font-weight:800;margin-top:2px">' + esc(c.reasonLabel) + '</div></div><span class="pl ' + (c.status === 'docs_received' ? 'wr' : 'pri') + '">' + esc(stn) + '</span></div>';
    h += '<div class="row" style="margin-top:10px"><span class="pl ' + (c.level === 'info' ? 'pri' : c.level === 'limited' ? 'wr' : 'bad') + '">Level: ' + esc(lvn) + '</span>' + (c.deadline ? '<span class="pl">' + ic('clock', 13) + (daysLeft(c) < 0 ? 'deadline passed' : daysLeft(c) + ' days left') + '</span>' : '') + '<span class="pl">Opened by ' + esc(c.openedBy || '') + '</span></div>';
    if (c.appealText) h += '<div class="card" style="margin:12px 0 0;border-color:rgba(139,92,246,.5)"><h3>' + ic('msg', 15) + ' Client appeal</h3><div class="msg" style="font-size:13px;white-space:pre-wrap">' + esc(c.appealText) + '</div></div>';
    if (owner && c.level !== 'closing') h += '<div class="lab">Change level</div><div class="seg">' + LEVELS.map(function (l) { return '<button class="l-' + l.k + (c.level === l.k ? ' on' : '') + '" data-s="lvl" data-v="' + l.k + '">' + esc(l.n) + '</button>'; }).join('') + '</div>';
    h += '</div>';
    h += '<div class="card"><h3>Documents</h3>' + ((c.docs || []).length ? c.docs.map(function (d) {
      var st = d.status, chip = st === 'approved' ? '<span class="pl ok">Approved</span>' : st === 'uploaded' ? '<span class="pl wr">To review</span>' : st === 'rejected' ? '<span class="pl bad">Sent back</span>' : '<span class="pl">Waiting</span>';
      var rv = S.rev[d.id], row = '<div class="dk" style="flex-wrap:wrap"><div style="flex:1;min-width:150px"><b>' + esc(d.label) + (d.required ? '' : ' <span style="font-weight:500">(optional)</span>') + '</b><span>' + (d.fileName ? esc(d.fileName) + ' · ' + Math.round((d.size || 0) / 1024) + ' KB · ' + esc(fmtDT(d.uploadedAt)) : esc(d.hint || '')) + '</span></div>' + chip;
      if (d.fileName) row += '<button class="btn g s" data-s="view" data-v="' + esc(d.id) + '">' + ic('eye', 14) + 'Open</button>';
      if (st === 'uploaded') row += '<button class="btn ok s" data-s="ok" data-v="' + esc(d.id) + '">' + ic('check', 14) + 'Approve</button><button class="btn bad s" data-s="rej" data-v="' + esc(d.id) + '">Send back…</button>';
      row += '</div>';
      if (st === 'rejected' && d.rejReason) row += '<div class="mini" style="margin:-4px 0 8px 2px">Reason sent: ' + esc(d.rejReason) + '</div>';
      if (rv) row += '<div class="card" style="background:var(--pan2);margin-bottom:8px"><div class="row" style="margin-bottom:8px">' + QR.map(function (q) { return '<span class="pl" style="cursor:pointer" data-s="qr" data-v="' + esc(d.id) + '" data-q="' + esc(q) + '">' + esc(q) + '</span>'; }).join('') + '</div><div class="row"><input class="fld" id="rj_' + esc(d.id) + '" style="flex:1" maxlength="200" placeholder="Reason the client will see" value="' + esc(rv.q || '') + '"><button class="btn s" data-s="rejok" data-v="' + esc(d.id) + '">Send</button></div></div>';
      return row;
    }).join('') : '<div class="mini">No documents were requested.</div>') + '</div>';
    if (owner) {
      h += '<div class="card"><h3>Decision</h3><textarea class="fld" data-s="dmsg" style="min-height:70px" maxlength="600" placeholder="Optional message to the client">' + esc(S.msg) + '</textarea><div class="row" style="margin-top:10px">';
      h += '<button class="btn ok" data-s="dec" data-v="restore" data-arm="1">' + ic('check', 16) + 'Restore account</button>';
      if (c.level !== 'closing') h += '<button class="btn g" data-s="dec" data-v="keep" data-arm="1">Keep limited</button>' + (isAg ? '' : '<button class="btn bad" data-s="dec" data-v="close" data-arm="1">Start closure (30 days)</button>');
      else if (!isAg) h += '<button class="btn g" data-s="dec" data-v="finish" data-arm="1">Finish case</button>';
      if (c.status !== 'under_review' && c.level !== 'closing') h += '<button class="btn g" data-s="dec" data-v="review">Mark under review</button>';
      h += '</div><div class="hint">Restore sends the confirmation, lifts every limit and writes the case to the audit log. Closure gives the client a withdraw window.</div><div class="err" id="fe">' + esc(S.err) + '</div></div>';
    } else h += '<div class="card"><div class="hint">' + ic('lock', 14) + ' Only the owner can restore, limit or close an account. When documents are approved, tell the owner in the staff chat.</div><div class="err" id="fe">' + esc(S.err) + '</div></div>';
    h += '<div class="card"><h3>Internal note</h3><div class="row"><input class="fld" style="flex:1" data-s="note2" maxlength="600" value="' + esc(c.note || '') + '" placeholder="Visible to staff only"><button class="btn g s" data-s="savenote">Save</button></div></div>';
    h += '<div class="card"><h3>History</h3><div class="tl">' + (c.timeline || []).slice().reverse().map(function (t) { return '<div class="s d"><i></i><b>' + esc(t.t) + (t.pub ? '' : ' <span class="pl" style="margin-left:4px">internal</span>') + '</b><span>' + esc(fmtDT(t.ts)) + (t.by ? ' · ' + esc(t.by) : '') + (t.txt ? '<br>' + esc(t.txt) : '') + '</span></div>'; }).join('') + '</div></div></div>';
    h += '<div class="col2"><div class="lab" style="margin-top:0">What the client sees right now</div>' + previewHTML(c) + '</div>';
    return h;
  }
  function stInput(e) {
    var t = e.target; if (!S || !t.getAttribute) return; var k = t.getAttribute('data-s');
    if (k === 'msg') { S.form.msg = t.value; var mc = stRoot.getElementById('mc'); if (mc) mc.textContent = t.value.length + ' / 900 · never ask for a fee or payment. The wording stays neutral for security cases.'; livePv(); }
    else if (k === 'note') S.form.note = t.value; else if (k === 'dmsg') S.msg = t.value;
  }
  function livePv() { var ph = stRoot.querySelector('.col2 .ph'); if (ph && S.view === 'form') { var tmp = document.createElement('div'); tmp.innerHTML = previewHTML(formCase()); ph.innerHTML = tmp.firstChild.innerHTML; } }
  var armT = null;
  function stClick(e) {
    var t = e.target.closest('[data-s]'); if (!t || !S) { if (e.target.classList && e.target.classList.contains('mask') && S && S.view !== 'form') stClose(); return; }
    var k = t.getAttribute('data-s'), v = t.getAttribute('data-v'), f = S.form;
    if (t.tagName === 'SELECT' || t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' && k !== 'doc') return;
    if (k === 'close') return stClose();
    if (k === 'pv') { f.pv = v; return stPaint(); }
    if (k === 'level') { f.level = v; return stPaint(); }
    if (k === 'days') { f.days = Number(v); return stPaint(); }
    if (k === 'doc') { if (t.checked) f.docs[v] = 1; else { delete f.docs[v]; delete f.req[v]; } return stPaint(); }
    if (k === 'req') { if (f.req[v]) delete f.req[v]; else f.req[v] = 1; return stPaint(); }
    if (k === 'addc') { var i = stRoot.getElementById('cd'), s = i.value.trim(); if (s) { f.custom.push(s.slice(0, 60)); } return stPaint(); }
    if (k === 'delc') { f.custom.splice(Number(v), 1); return stPaint(); }
    if (k === 'submit') return submitForm(t);
    if (k === 'view') return viewDoc(v);
    if (k === 'ok') { t.disabled = true; return act('caseReview', { docId: v, verdict: 'approved' }); }
    if (k === 'rej') { S.rev[v] = { q: '' }; return stPaint(); }
    if (k === 'qr') { var inp = stRoot.getElementById('rj_' + v); if (inp) inp.value = t.getAttribute('data-q'); return; }
    if (k === 'rejok') { var r = stRoot.getElementById('rj_' + v).value.trim(); if (r.length < 3) { S.err = 'Choose or write the reason first.'; return stPaint(); } delete S.rev[v]; return act('caseReview', { docId: v, verdict: 'rejected', reason: r }); }
    if (k === 'lvl') return act('caseDecide', { decision: 'level', level: v });
    if (k === 'savenote') { var n = stRoot.querySelector('[data-s=note2]').value; return act('caseNote', { note: n }); }
    if (k === 'dec') {
      if (t.getAttribute('data-arm') && !t.getAttribute('data-armed')) { t.setAttribute('data-armed', '1'); var old = t.innerHTML; t.innerHTML = 'Tap again to confirm'; clearTimeout(armT); armT = setTimeout(function () { t.removeAttribute('data-armed'); t.innerHTML = old; }, 3500); return; }
      var body = { decision: v, message: S.msg }; if (v === 'close') body.closeDays = 30;
      if (v === 'keep') body.level = (S.data.active.level === 'info') ? 'limited' : S.data.active.level;
      return act('caseDecide', body, true);
    }
  }
  function submitForm(btn) {
    var f = S.form, c = formCase(), docs = c.docs;
    if (!f.rk) { S.err = 'Choose a reason first.'; return stPaint(); }
    if (f.msg.trim().length < 10) { S.err = 'Write the message the client will see.'; return stPaint(); }
    if (f.level === 'info' && !docs.length) { S.err = 'Choose at least one document, or pick a level that blocks something.'; return stPaint(); }
    btn.disabled = true; S.err = '';
    post('caseOpen', { userEmail: S.email, level: f.level, reason: f.rk, reasonLabel: c.reasonLabel, message: f.msg, docs: docs.map(function (d) { return { label: d.label, hint: d.hint, required: d.required }; }), deadlineDays: f.days, note: f.note }).then(function (r) {
      if (!r || !r.ok) { S.err = (r && r.error) || 'Could not send.'; return stPaint(); }
      S.data = { active: r.active, history: [] }; S.view = 'case'; toast('Review opened. The client sees it within a minute'); stPaint();
    });
  }
  function act(a, body, done) {
    S.err = ''; return post(a, Object.assign({ userEmail: S.email, caseId: S.data.active && S.data.active.id }, body)).then(function (r) {
      if (!r || !r.ok) { S.err = (r && r.error) || 'Could not save.'; return stPaint(); }
      if (done && r.done) { toast('Case closed'); S.data = { active: null, history: [] }; S.view = 'form'; S.form = blankForm(); S.msg = ''; return stPaint(); }
      if (r.active) S.data.active = r.active; else if (done) { return post('caseList', { userEmail: S.email }).then(function (q) { if (q && q.ok) { S.data = q; S.view = q.active ? 'case' : 'form'; } stPaint(); }); }
      if (done) { S.msg = ''; toast('Saved'); } stPaint();
    });
  }
  function viewDoc(id) {
    var w = window.open('', '_blank');
    post('caseDoc', { userEmail: S.email, caseId: S.data.active.id, docId: id }).then(function (r) {
      if (!r || !r.ok) { if (w) w.close(); S.err = (r && r.error) || 'Could not open the file.'; return stPaint(); }
      try {
        var bin = atob(r.dataBase64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        var ext = (r.name.split('.').pop() || '').toLowerCase(), mime = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' }[ext] || r.mime;
        var url = URL.createObjectURL(new Blob([u], { type: mime })); if (w) w.location = url; else window.location = url;
      } catch (e) { if (w) w.close(); }
    });
  }

  /* ───────── staff entry points: client drawer section, owner queue pill, first-time intro ───────── */
  function drawerBox() {
    var dr = document.querySelector('.ap-dr.on, .ap-dr'); if (!dr) return; var body = dr.querySelector('.ap-dr-b'); if (!body) return;
    var el = dr.querySelector('[data-e]'), em = el ? String(el.getAttribute('data-e') || '').toLowerCase() : ''; if (!em) return;
    var box = body.querySelector('#arBox');
    if (box && box.getAttribute('data-em') === em) return;
    if (!box) { box = document.createElement('div'); box.className = 'ap-sec'; box.id = 'arBox'; var n = body.querySelector('#ncaBox'); if (n && n.parentNode === body) body.insertBefore(box, n); else body.appendChild(box); }
    box.setAttribute('data-em', em);
    var h2 = dr.querySelector('.ap-dr-h h2'), nm = h2 ? h2.textContent.trim() : '';
    box.innerHTML = '<div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><div style="flex:1;min-width:160px"><b style="font-size:14px">Account review</b><div style="font-size:12px;opacity:.7" id="arSt">Checking…</div></div><button type="button" id="arGo" style="border:0;border-radius:12px;padding:10px 16px;font-weight:800;font-size:13px;cursor:pointer;background:linear-gradient(135deg,#00d4ff,#a855f7);color:#04121a">Open</button></div>';
    box.querySelector('#arGo').onclick = function () { openStaff(em, nm, { agent: false }); };
    post('caseList', { userEmail: em }).then(function (r) { var s = box.querySelector('#arSt'); if (!s) return; if (!r || !r.ok) { s.textContent = 'Restrict an account, request documents, decide.'; return; } var a = r.active; s.textContent = a ? '#' + a.no + ' · ' + a.reasonLabel + ' · ' + a.level + (a.docs.some(function (d) { return d.status === 'uploaded'; }) ? ' · documents to review' : '') : 'No open review. Restrict an account or request documents.'; });
  }
  var drawerT = 0;
  function scanDrawer(force) { clearTimeout(drawerT); drawerT = setTimeout(drawerBox, force ? 0 : 150); }
  function isAgentDesk() { var a = document.getElementById('agd'); return !!(a && a.offsetParent); }
  function isAdminPanel() { var a = document.getElementById('adminPanel'); return !!(a && a.offsetParent); }
  var qRoot = null, qN = 0;
  function pollQueue() {
    if (!tok() || LS('user_role') !== 'admin' || document.hidden || !isAdminPanel() || isAgentDesk()) { if (qRoot) qRoot.getElementById('m').innerHTML = ''; return; }
    post('caseQueue', {}).then(function (r) {
      if (!r || !r.ok) return; qRoot = qRoot || mount('ncArQ'); var m = qRoot.getElementById('m');
      var todo = r.cases.filter(function (c) { return c.docsToReview || c.appeal; }); qN = r.cases.length;
      window.__arQueue = r.cases;
      m.innerHTML = r.cases.length ? '<button class="pill" data-q="1" aria-label="Account reviews">' + ic('shield', 16) + 'Reviews' + (todo.length ? '<i>' + todo.length + '</i>' : '<span class="mini">' + r.cases.length + ' open</span>') + '</button>' : '';
      if (!qRoot.__b) { qRoot.__b = 1; qRoot.addEventListener('click', function (e) { if (e.target.closest('[data-q]')) queueSheet(); else if (e.target.closest('[data-qc]')) { var b = e.target.closest('[data-qc]'), mk = qRoot.getElementById('m').querySelector('.mask'); if (mk) mk.remove(); openStaff(b.getAttribute('data-qc'), b.getAttribute('data-n'), { agent: false }); } else if (e.target.closest('[data-qx]') || (e.target.classList && e.target.classList.contains('mask'))) { var m2 = qRoot.getElementById('m').querySelector('.mask'); if (m2) m2.remove(); } }); }
    });
  }
  function queueSheet() {
    var m = qRoot.getElementById('m'), list = (window.__arQueue || []).slice().sort(function (a, b) { return (b.appeal - a.appeal) || (b.docsToReview - a.docsToReview) || (b.createdAt - a.createdAt); });
    m.insertAdjacentHTML('beforeend', '<div class="mask"><div class="sheet" style="width:min(640px,calc(100vw - 32px))"><div class="sh"><h2>Open account reviews<small>' + list.length + ' open · appeals and new documents first</small></h2><button class="x" data-qx="1">' + ic('x') + '</button></div><div class="body" style="display:block">' + list.map(function (c) {
      return '<div class="card" style="cursor:pointer;margin-bottom:10px" data-qc="' + esc(c.email) + '" data-n="' + esc(c.name) + '"><div class="row" style="justify-content:space-between"><b>' + esc(c.name || c.email) + '</b><span class="pl ' + (c.appeal ? 'pu' : c.docsToReview ? 'wr' : 'pri') + '">' + (c.appeal ? 'Appeal' : c.docsToReview ? c.docsToReview + ' to review' : c.status.replace('_', ' ')) + '</span></div><div class="mini" style="margin-top:4px">#' + esc(c.no) + ' · ' + esc(c.reason) + ' · level ' + esc(c.level) + (c.deadline ? ' · due ' + esc(fmtD(c.deadline)) : '') + '</div></div>';
    }).join('') + '</div></div></div>');
  }
  function intro() {
    if (LS('nc_ar_intro') || !tok() || LS('user_role') !== 'admin') return;
    var ag = isAgentDesk(); if (!ag && !isAdminPanel()) return;
    var r = mount('ncArI'); if (r.getElementById('m').innerHTML) return;
    r.getElementById('m').innerHTML = '<div class="intro"><div class="pl pri">NEW</div><h4>' + (ag ? 'Account review is here' : 'Bank-style account review') + '</h4><p>' + (ag ? 'Open a client, tap “Account review” and ask for documents in two clicks: pick a reason, tick the documents, see exactly what the client will see, then send. You will see their uploads here and the owner makes the final decision.' : 'Restrict an account, ask for documents with a deadline, review every file and decide. The client gets a clear screen with a checklist. Open any client, then “Account review”. The “Reviews” button shows all open cases.') + '</p><div class="row"><button class="btn s" data-i="ok">Got it</button></div></div>';
    if (!r.__b) { r.__b = 1; r.addEventListener('click', function (e) { if (e.target.closest('[data-i]')) { LS('nc_ar_intro', '1'); r.getElementById('m').innerHTML = ''; } }); }
  }
  window.NCReview = { open: openStaff, queue: pollQueue };

  function boot() {
    try {
      initClient();
      new MutationObserver(function () { scanDrawer(); }).observe(document.body, { childList: true, subtree: true });
      setInterval(function () { try { pollQueue(); } catch (e) { } }, 60000); setTimeout(pollQueue, 4000);
      setInterval(function () { try { intro(); } catch (e) { } }, 4000);
    } catch (e) { try { console.warn('[acct-review]', e); } catch (x) { } }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

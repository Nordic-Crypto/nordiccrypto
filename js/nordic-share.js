/* ============================================================
   NORDIC CRYPTO · SHARE SCREEN  v1
   View-only screen sharing inside the support chat.
   - Agent (admin panel / agent desk): "Share screen" button in the chat bar -> consent request -> live view.
   - Customer: consent card, "you are sharing" banner with Stop, phone message.
   The agent can never click, type or control anything on the customer's device.
   Signalling goes through our own Worker (ssSignal / ssPoll / ssTurn); video is peer-to-peer (WebRTC).
   Text: 8 languages (en, da, fi, es, no, sv, fr, de).
   ============================================================ */
(function () {
  'use strict';
  if (window.NordicShare) return;

  var WORKER = window.WORKER_URL || window.WORKER_LOGIN_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var SRC = (document.currentScript && document.currentScript.src) || '';
  var KIT_URL = SRC ? SRC.replace(/nordic-share\.js(\?.*)?$/, 'screenshare-kit.js') + '?v=1' : 'js/screenshare-kit.js?v=1';

  /* ---------- text ---------- */
  var TX = {
    brandSub: ['Share Screen', 'Skærmdeling', 'Näytön jako', 'Compartir pantalla', 'Skjermdeling', 'Skärmdelning', 'Partage d’écran', 'Bildschirmfreigabe'],
    secure: ['Secure session', 'Sikker session', 'Suojattu istunto', 'Sesión segura', 'Sikker økt', 'Säker session', 'Session sécurisée', 'Sichere Sitzung'],
    cardTitle: ['{n} from Nordic Crypto Support would like to see your screen', '{n} fra Nordic Crypto Support vil gerne se din skærm', '{n} Nordic Crypto -tuesta haluaa nähdä näyttösi', '{n} de Nordic Crypto Support quiere ver tu pantalla', '{n} fra Nordic Crypto Support ber om å se skjermen din', '{n} från Nordic Crypto Support vill se din skärm', '{n} du support Nordic Crypto souhaite voir votre écran', '{n} vom Nordic Crypto Support möchte Ihren Bildschirm sehen'],
    cardTitle0: ['Nordic Crypto Support would like to see your screen', 'Nordic Crypto Support vil gerne se din skærm', 'Nordic Crypto -tuki haluaa nähdä näyttösi', 'Nordic Crypto Support quiere ver tu pantalla', 'Nordic Crypto Support ber om å se skjermen din', 'Nordic Crypto Support vill se din skärm', 'Le support Nordic Crypto souhaite voir votre écran', 'Der Nordic Crypto Support möchte Ihren Bildschirm sehen'],
    reasonL: ['Reason', 'Årsag', 'Syy', 'Motivo', 'Årsak', 'Orsak', 'Motif', 'Grund'],
    reasonDef: ['To help you with your request', 'For at hjælpe dig med din henvendelse', 'Auttaaksemme sinua pyynnössäsi', 'Para ayudarte con tu consulta', 'For å hjelpe deg med henvendelsen din', 'För att hjälpa dig med ditt ärende', 'Pour vous aider avec votre demande', 'Um Ihnen bei Ihrer Anfrage zu helfen'],
    p1t: ['View only', 'Kun visning', 'Vain katselu', 'Solo visualización', 'Kun visning', 'Endast visning', 'Lecture seule', 'Nur Ansicht'],
    p1: ['The agent cannot click, type or control anything on your device.', 'Medarbejderen kan ikke klikke, skrive eller styre noget på din enhed.', 'Asiantuntija ei voi klikata, kirjoittaa tai ohjata mitään laitteellasi.', 'El agente no puede hacer clic, escribir ni controlar nada en tu dispositivo.', 'Medarbeideren kan ikke klikke, skrive eller styre noe på enheten din.', 'Medarbetaren kan inte klicka, skriva eller styra något på din enhet.', 'L’agent ne peut ni cliquer, ni saisir, ni contrôler quoi que ce soit sur votre appareil.', 'Der Mitarbeiter kann auf Ihrem Gerät nichts anklicken, eingeben oder steuern.'],
    p2t: ['You choose what to share', 'Du vælger, hvad der deles', 'Sinä valitset, mitä jaat', 'Tú eliges qué compartir', 'Du velger hva som deles', 'Du väljer vad som delas', 'Vous choisissez ce que vous partagez', 'Sie wählen, was geteilt wird'],
    p2: ['In the next window pick “Entire screen” so we can help you faster.', 'Vælg “Hele skærmen” i næste vindue, så kan vi hjælpe hurtigere.', 'Valitse seuraavassa ikkunassa “Koko näyttö”, niin voimme auttaa nopeammin.', 'En la siguiente ventana elige “Pantalla completa” para ayudarte más rápido.', 'Velg “Hele skjermen” i neste vindu, så kan vi hjelpe raskere.', 'Välj “Hela skärmen” i nästa fönster så kan vi hjälpa dig snabbare.', 'Dans la fenêtre suivante, choisissez « Écran entier » pour que nous puissions vous aider plus vite.', 'Wählen Sie im nächsten Fenster „Gesamter Bildschirm“, damit wir schneller helfen können.'],
    p3t: ['Stop at any moment', 'Stop når som helst', 'Lopeta milloin tahansa', 'Detén cuando quieras', 'Stopp når som helst', 'Avbryt när som helst', 'Arrêtez à tout moment', 'Jederzeit beenden'],
    p3: ['A banner stays visible while you share, with a Stop button.', 'Et banner er synligt, mens du deler, med en Stop-knap.', 'Banneri pysyy näkyvissä jakamisen ajan ja siinä on Lopeta-painike.', 'Un banner permanece visible mientras compartes, con un botón de Detener.', 'Et banner er synlig mens du deler, med en Stopp-knapp.', 'En banner visas medan du delar, med en Stoppa-knapp.', 'Une bannière reste visible pendant le partage, avec un bouton Arrêter.', 'Während der Freigabe bleibt ein Banner mit Stopp-Schaltfläche sichtbar.'],
    warnT: ['Stay safe', 'Hold dig sikker', 'Pysy turvassa', 'Mantente seguro', 'Hold deg trygg', 'Var säker', 'Restez en sécurité', 'Bleiben Sie sicher'],
    warn: ['Only share your screen if you are chatting inside the official Nordic Crypto app or website. Nordic Crypto will never ask you to show passwords, PINs, full card numbers or one-time codes. Close anything private before you start.', 'Del kun din skærm, hvis du chatter i den officielle Nordic Crypto-app eller hjemmeside. Nordic Crypto vil aldrig bede dig vise adgangskoder, PIN-koder, fulde kortnumre eller engangskoder. Luk alt privat, før du starter.', 'Jaa näyttösi vain, jos keskustelet virallisessa Nordic Crypto -sovelluksessa tai verkkosivustolla. Nordic Crypto ei koskaan pyydä sinua näyttämään salasanoja, PIN-koodeja, täydellisiä korttinumeroita tai kertakäyttökoodeja. Sulje kaikki yksityinen ennen aloittamista.', 'Comparte tu pantalla solo si estás chateando en la app o web oficial de Nordic Crypto. Nordic Crypto nunca te pedirá que muestres contraseñas, PIN, números de tarjeta completos ni códigos de un solo uso. Cierra todo lo privado antes de empezar.', 'Del skjermen bare hvis du chatter i den offisielle Nordic Crypto-appen eller nettsiden. Nordic Crypto vil aldri be deg vise passord, PIN-koder, fullstendige kortnumre eller engangskoder. Lukk alt privat før du starter.', 'Dela bara din skärm om du chattar i den officiella Nordic Crypto-appen eller webbplatsen. Nordic Crypto ber dig aldrig visa lösenord, PIN-koder, fullständiga kortnummer eller engångskoder. Stäng allt privat innan du börjar.', 'Ne partagez votre écran que si vous discutez dans l’application ou le site officiel de Nordic Crypto. Nordic Crypto ne vous demandera jamais de montrer des mots de passe, codes PIN, numéros de carte complets ou codes à usage unique. Fermez tout ce qui est privé avant de commencer.', 'Geben Sie Ihren Bildschirm nur frei, wenn Sie in der offiziellen Nordic-Crypto-App oder -Website chatten. Nordic Crypto fragt Sie nie nach Passwörtern, PINs, vollständigen Kartennummern oder Einmalcodes. Schließen Sie alles Private, bevor Sie beginnen.'],
    share: ['Share my screen', 'Del min skærm', 'Jaa näyttöni', 'Compartir mi pantalla', 'Del skjermen min', 'Dela min skärm', 'Partager mon écran', 'Meinen Bildschirm teilen'],
    decline: ['Decline', 'Afvis', 'Hylkää', 'Rechazar', 'Avslå', 'Avböj', 'Refuser', 'Ablehnen'],
    connecting: ['Connecting…', 'Opretter forbindelse…', 'Yhdistetään…', 'Conectando…', 'Kobler til…', 'Ansluter…', 'Connexion…', 'Verbindung wird hergestellt…'],
    sharing: ['You are sharing your screen with Nordic Crypto Support', 'Du deler din skærm med Nordic Crypto Support', 'Jaat näyttösi Nordic Crypto -tuen kanssa', 'Estás compartiendo tu pantalla con Nordic Crypto Support', 'Du deler skjermen din med Nordic Crypto Support', 'Du delar din skärm med Nordic Crypto Support', 'Vous partagez votre écran avec le support Nordic Crypto', 'Sie teilen Ihren Bildschirm mit dem Nordic Crypto Support'],
    stop: ['Stop sharing', 'Stop deling', 'Lopeta jakaminen', 'Dejar de compartir', 'Stopp deling', 'Sluta dela', 'Arrêter le partage', 'Freigabe beenden'],
    entire: ['Share entire screen', 'Del hele skærmen', 'Jaa koko näyttö', 'Compartir pantalla completa', 'Del hele skjermen', 'Dela hela skärmen', 'Partager l’écran entier', 'Gesamten Bildschirm teilen'],
    onlyWin: ['Only one window is shared', 'Kun ét vindue deles', 'Vain yksi ikkuna on jaettu', 'Solo se comparte una ventana', 'Kun ett vindu deles', 'Bara ett fönster delas', 'Une seule fenêtre est partagée', 'Nur ein Fenster wird geteilt'],
    onlyTab: ['Only one browser tab is shared', 'Kun én browserfane deles', 'Vain yksi selainvälilehti on jaettu', 'Solo se comparte una pestaña del navegador', 'Kun én nettleserfane deles', 'Bara en webbläsarflik delas', 'Un seul onglet du navigateur est partagé', 'Nur ein Browser-Tab wird geteilt'],
    endedT: ['Screen sharing ended', 'Skærmdeling er afsluttet', 'Näytön jako päättyi', 'Se terminó el uso compartido de pantalla', 'Skjermdeling er avsluttet', 'Skärmdelningen avslutades', 'Le partage d’écran est terminé', 'Bildschirmfreigabe beendet'],
    cancelledT: ['The screen share request was cancelled', 'Anmodningen om skærmdeling blev annulleret', 'Näytön jakopyyntö peruttiin', 'Se canceló la solicitud para compartir pantalla', 'Forespørselen om skjermdeling ble avbrutt', 'Begäran om skärmdelning avbröts', 'La demande de partage d’écran a été annulée', 'Die Anfrage zur Bildschirmfreigabe wurde abgebrochen'],
    failT: ['Could not start screen sharing. Please try again.', 'Skærmdeling kunne ikke startes. Prøv igen.', 'Näytön jakoa ei voitu aloittaa. Yritä uudelleen.', 'No se pudo iniciar. Inténtalo de nuevo.', 'Kunne ikke starte skjermdeling. Prøv igjen.', 'Det gick inte att starta skärmdelningen. Försök igen.', 'Impossible de démarrer le partage. Réessayez.', 'Die Freigabe konnte nicht gestartet werden. Bitte erneut versuchen.'],
    unsT: ['Screen sharing isn’t available here', 'Skærmdeling er ikke tilgængelig her', 'Näytön jako ei ole käytettävissä täällä', 'Compartir pantalla no está disponible aquí', 'Skjermdeling er ikke tilgjengelig her', 'Skärmdelning är inte tillgänglig här', 'Le partage d’écran n’est pas disponible ici', 'Bildschirmfreigabe ist hier nicht verfügbar'],
    unsMobile: ['Phone and tablet browsers can’t share the screen. Open Nordic Crypto on a computer to share your screen, or keep chatting with us here.', 'Browsere på telefon og tablet kan ikke dele skærmen. Åbn Nordic Crypto på en computer for at dele din skærm, eller fortsæt med at chatte her.', 'Puhelimen ja tabletin selaimet eivät voi jakaa näyttöä. Avaa Nordic Crypto tietokoneella jakaaksesi näytön tai jatka keskustelua täällä.', 'Los navegadores de móvil y tablet no pueden compartir la pantalla. Abre Nordic Crypto en un ordenador o sigue chateando con nosotros aquí.', 'Nettlesere på telefon og nettbrett kan ikke dele skjermen. Åpne Nordic Crypto på en datamaskin for å dele skjermen, eller fortsett å chatte her.', 'Webbläsare på mobil och surfplatta kan inte dela skärmen. Öppna Nordic Crypto på en dator för att dela din skärm, eller fortsätt chatta här.', 'Les navigateurs de téléphone et de tablette ne peuvent pas partager l’écran. Ouvrez Nordic Crypto sur un ordinateur ou continuez à discuter ici.', 'Browser auf Handy und Tablet können den Bildschirm nicht teilen. Öffnen Sie Nordic Crypto an einem Computer oder chatten Sie hier weiter mit uns.'],
    unsBrowser: ['This browser can’t share the screen. Please use a recent version of Chrome, Edge, Firefox or Safari on a computer.', 'Denne browser kan ikke dele skærmen. Brug en nyere version af Chrome, Edge, Firefox eller Safari på en computer.', 'Tämä selain ei voi jakaa näyttöä. Käytä tietokoneella Chromen, Edgen, Firefoxin tai Safarin uudempaa versiota.', 'Este navegador no puede compartir la pantalla. Usa una versión reciente de Chrome, Edge, Firefox o Safari en un ordenador.', 'Denne nettleseren kan ikke dele skjermen. Bruk en nyere versjon av Chrome, Edge, Firefox eller Safari på en datamaskin.', 'Den här webbläsaren kan inte dela skärmen. Använd en aktuell version av Chrome, Edge, Firefox eller Safari på en dator.', 'Ce navigateur ne peut pas partager l’écran. Utilisez une version récente de Chrome, Edge, Firefox ou Safari sur un ordinateur.', 'Dieser Browser kann den Bildschirm nicht teilen. Nutzen Sie an einem Computer eine aktuelle Version von Chrome, Edge, Firefox oder Safari.'],
    ok: ['OK', 'OK', 'OK', 'Entendido', 'OK', 'OK', 'OK', 'OK'],
    /* agent */
    agBtn: ['Share screen', 'Skærmdeling', 'Näytön jako', 'Compartir pantalla', 'Skjermdeling', 'Skärmdelning', 'Partage d’écran', 'Bildschirmfreigabe'],
    agBtnTip: ['Ask the client to share their screen (view only)', 'Bed kunden om at dele skærmen (kun visning)', 'Pyydä asiakasta jakamaan näyttönsä (vain katselu)', 'Pide al cliente que comparta su pantalla (solo visualización)', 'Be kunden om å dele skjermen (kun visning)', 'Be kunden dela sin skärm (endast visning)', 'Demander au client de partager son écran (lecture seule)', 'Kunden bitten, den Bildschirm zu teilen (nur Ansicht)'],
    agT: ['Request screen share', 'Anmod om skærmdeling', 'Pyydä näytön jakoa', 'Solicitar compartir pantalla', 'Be om skjermdeling', 'Begär skärmdelning', 'Demander le partage d’écran', 'Bildschirmfreigabe anfragen'],
    agSub: ['{c} will see a consent card and must accept first. View only — you cannot control their device.', '{c} får et samtykkekort og skal først acceptere. Kun visning — du kan ikke styre deres enhed.', '{c} näkee suostumuskortin ja hänen on hyväksyttävä ensin. Vain katselu — et voi ohjata hänen laitettaan.', '{c} verá una tarjeta de consentimiento y debe aceptar primero. Solo visualización: no puedes controlar su dispositivo.', '{c} får et samtykkekort og må godta først. Kun visning — du kan ikke styre enheten deres.', '{c} får ett medgivandekort och måste först acceptera. Endast visning — du kan inte styra deras enhet.', '{c} verra une carte de consentement et doit d’abord accepter. Lecture seule — vous ne pouvez pas contrôler son appareil.', '{c} sieht eine Einwilligungskarte und muss zuerst zustimmen. Nur Ansicht — Sie können das Gerät nicht steuern.'],
    agReason: ['Reason shown to the client (optional)', 'Årsag vist til kunden (valgfrit)', 'Asiakkaalle näytettävä syy (valinnainen)', 'Motivo mostrado al cliente (opcional)', 'Årsak vist til kunden (valgfritt)', 'Orsak som visas för kunden (valfritt)', 'Motif affiché au client (facultatif)', 'Dem Kunden angezeigter Grund (optional)'],
    agSend: ['Send request', 'Send anmodning', 'Lähetä pyyntö', 'Enviar solicitud', 'Send forespørsel', 'Skicka begäran', 'Envoyer la demande', 'Anfrage senden'],
    agCancel: ['Cancel', 'Annuller', 'Peruuta', 'Cancelar', 'Avbryt', 'Avbryt', 'Annuler', 'Abbrechen'],
    agWait: ['Waiting for {c} to accept…', 'Venter på, at {c} accepterer…', 'Odotetaan, että {c} hyväksyy…', 'Esperando a que {c} acepte…', 'Venter på at {c} godtar…', 'Väntar på att {c} ska acceptera…', 'En attente de l’acceptation de {c}…', 'Warten, bis {c} zustimmt…'],
    agWaitS: ['The client sees a consent card in their app right now.', 'Kunden ser et samtykkekort i sin app lige nu.', 'Asiakas näkee suostumuskortin sovelluksessaan juuri nyt.', 'El cliente ve ahora una tarjeta de consentimiento en su app.', 'Kunden ser et samtykkekort i appen sin akkurat nå.', 'Kunden ser just nu ett medgivandekort i sin app.', 'Le client voit en ce moment une carte de consentement dans son application.', 'Der Kunde sieht gerade eine Einwilligungskarte in seiner App.'],
    agConn: ['Connecting to the screen of {c}…', 'Opretter forbindelse til {c}s skærm…', 'Yhdistetään käyttäjän {c} näyttöön…', 'Conectando con la pantalla de {c}…', 'Kobler til skjermen til {c}…', 'Ansluter till {c}s skärm…', 'Connexion à l’écran de {c}…', 'Verbindung zum Bildschirm von {c}…'],
    agLive: ['Live view', 'Live visning', 'Suora näkymä', 'Vista en vivo', 'Direkte visning', 'Live-visning', 'Vue en direct', 'Live-Ansicht'],
    viewOnly: ['View only', 'Kun visning', 'Vain katselu', 'Solo visualización', 'Kun visning', 'Endast visning', 'Lecture seule', 'Nur Ansicht'],
    sMon: ['Entire screen', 'Hele skærmen', 'Koko näyttö', 'Pantalla completa', 'Hele skjermen', 'Hela skärmen', 'Écran entier', 'Gesamter Bildschirm'],
    sWin: ['Window', 'Vindue', 'Ikkuna', 'Ventana', 'Vindu', 'Fönster', 'Fenêtre', 'Fenster'],
    sTab: ['Browser tab', 'Browserfane', 'Selainvälilehti', 'Pestaña del navegador', 'Nettleserfane', 'Webbläsarflik', 'Onglet du navigateur', 'Browser-Tab'],
    full: ['Full screen', 'Fuld skærm', 'Koko näyttö', 'Pantalla completa', 'Fullskjerm', 'Helskärm', 'Plein écran', 'Vollbild'],
    agStop: ['Stop', 'Stop', 'Lopeta', 'Detener', 'Stopp', 'Stoppa', 'Arrêter', 'Beenden'],
    agDecl: ['{c} declined the request.', '{c} afviste anmodningen.', '{c} hylkäsi pyynnön.', '{c} rechazó la solicitud.', '{c} avslo forespørselen.', '{c} avböjde begäran.', '{c} a refusé la demande.', '{c} hat die Anfrage abgelehnt.'],
    agBusy: ['{c} is already in a screen share.', '{c} er allerede i en skærmdeling.', '{c} on jo näytön jaossa.', '{c} ya está en un uso compartido de pantalla.', '{c} er allerede i en skjermdeling.', '{c} är redan i en skärmdelning.', '{c} est déjà en partage d’écran.', '{c} ist bereits in einer Bildschirmfreigabe.'],
    agUnsM: ['{c} is on a phone or tablet browser, which can’t share its screen. Continue in chat.', '{c} bruger en telefon- eller tabletbrowser, som ikke kan dele skærmen. Fortsæt i chatten.', '{c} käyttää puhelimen tai tabletin selainta, joka ei voi jakaa näyttöä. Jatka chatissa.', '{c} usa un navegador de móvil o tablet, que no puede compartir la pantalla. Continúa en el chat.', '{c} bruker en nettleser på telefon eller nettbrett, som ikke kan dele skjermen. Fortsett i chatten.', '{c} använder en webbläsare på mobil eller surfplatta som inte kan dela skärmen. Fortsätt i chatten.', '{c} utilise un navigateur de téléphone ou de tablette, qui ne peut pas partager l’écran. Continuez dans le chat.', '{c} nutzt einen Handy- oder Tablet-Browser, der den Bildschirm nicht teilen kann. Im Chat fortfahren.'],
    agUnsB: ['The browser of {c} can’t share the screen.', 'Browseren hos {c} kan ikke dele skærmen.', 'Käyttäjän {c} selain ei voi jakaa näyttöä.', 'El navegador de {c} no puede compartir la pantalla.', 'Nettleseren til {c} kan ikke dele skjermen.', '{c}s webbläsare kan inte dela skärmen.', 'Le navigateur de {c} ne peut pas partager l’écran.', 'Der Browser von {c} kann den Bildschirm nicht teilen.'],
    agFail: ['Could not connect. The network may block direct connections — make sure TURN is set up.', 'Kunne ikke oprette forbindelse. Netværket blokerer måske direkte forbindelser — sørg for, at TURN er sat op.', 'Yhteyttä ei voitu muodostaa. Verkko voi estää suorat yhteydet — varmista, että TURN on määritetty.', 'No se pudo conectar. La red puede bloquear conexiones directas: comprueba que TURN esté configurado.', 'Kunne ikke koble til. Nettverket kan blokkere direkte tilkoblinger — sørg for at TURN er satt opp.', 'Det gick inte att ansluta. Nätverket kan blockera direkta anslutningar — kontrollera att TURN är konfigurerat.', 'Connexion impossible. Le réseau bloque peut-être les connexions directes — vérifiez que TURN est configuré.', 'Verbindung fehlgeschlagen. Das Netzwerk blockiert eventuell direkte Verbindungen — TURN muss eingerichtet sein.'],
    agEnd: ['Screen sharing ended.', 'Skærmdeling er afsluttet.', 'Näytön jako päättyi.', 'Terminó el uso compartido de pantalla.', 'Skjermdeling er avsluttet.', 'Skärmdelningen avslutades.', 'Le partage d’écran est terminé.', 'Bildschirmfreigabe beendet.'],
    again: ['Request again', 'Anmod igen', 'Pyydä uudelleen', 'Solicitar de nuevo', 'Be igjen', 'Begär igen', 'Redemander', 'Erneut anfragen'],
    close: ['Close', 'Luk', 'Sulje', 'Cerrar', 'Lukk', 'Stäng', 'Fermer', 'Schließen'],
    noClient: ['Open a client conversation first', 'Åbn først en kundesamtale', 'Avaa ensin asiakaskeskustelu', 'Abre primero una conversación con un cliente', 'Åpne først en kundesamtale', 'Öppna först en kundkonversation', 'Ouvrez d’abord une conversation client', 'Öffnen Sie zuerst eine Kundenunterhaltung'],
    offline: ['Connection problem — retrying…', 'Forbindelsesproblem — prøver igen…', 'Yhteysongelma — yritetään uudelleen…', 'Problema de conexión: reintentando…', 'Tilkoblingsproblem — prøver igjen…', 'Anslutningsproblem — försöker igen…', 'Problème de connexion — nouvelle tentative…', 'Verbindungsproblem — neuer Versuch…']
  };
  function lang() { try { var l = window.NCI18N && window.NCI18N.lang; return LG.indexOf(l) > -1 ? l : 'en'; } catch (e) { return 'en'; } }
  function T(k, v) {
    var a = TX[k]; var s = (a && (a[LG.indexOf(lang())] || a[0])) || k;
    if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]);
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function token() { try { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : lsGet('session_token'); } catch (e) { return lsGet('session_token'); } }
  function isAdmin() { return lsGet('user_role') === 'admin'; }
  function $(s, r) { return (r || document).querySelector(s); }
  function sound() { try { if (window.NCSound && window.NCSound.notify) window.NCSound.notify(); } catch (e) { } }

  /* ---------- icons ---------- */
  var IC = {
    monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8 21h8M12 17v4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.2-7.5 9.5-4.4-1.3-7.5-4.9-7.5-9.5V6L12 3z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    pick: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2.2"/><path d="M8 20h8M10 16l-1 4M14 16l1 4"/><path d="M9.5 10l2 2 3.5-3.6"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5l9.5 16.5h-19L12 3.5z"/><path d="M12 10v4.5M12 17.5v.01"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>'
  };
  var LOGO = '<span class="nss-logo" aria-hidden="true">N</span>';

  /* ---------- styles ---------- */
  function css() {
    if ($('#nssCss')) return;
    var st = document.createElement('style'); st.id = 'nssCss';
    st.textContent =
      '.nss-logo{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#a6fbe2,#2fbf98);color:#03251b;font:900 17px/1 system-ui,-apple-system,Segoe UI,Arial,sans-serif;box-shadow:0 6px 16px -6px rgba(95,227,191,.7)}' +
      '.nss-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(3,9,10,.72);backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);animation:nssFade .25s ease both;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#e8f3f0}' +
      '.nss-card{position:relative;width:100%;max-width:460px;max-height:calc(100dvh - 24px);overflow:auto;border-radius:26px;background:linear-gradient(180deg,#10201f 0%,#0b1415 100%);border:1px solid rgba(98,232,194,.22);box-shadow:0 40px 90px -30px rgba(0,0,0,.85),0 0 0 1px rgba(255,255,255,.03) inset;animation:nssPop .38s cubic-bezier(.2,1.15,.3,1) both}' +
      '.nss-card:before{content:"";position:absolute;left:0;right:0;top:0;height:140px;background:radial-gradient(120% 100% at 50% -10%,rgba(98,232,194,.18),transparent 70%);pointer-events:none;border-radius:26px 26px 0 0}' +
      '.nss-top{position:relative;display:flex;align-items:center;gap:10px;padding:20px 22px 0}.nss-top .nm{font-weight:800;font-size:13px;letter-spacing:.2px;color:#cfe9e2}.nss-top .nm i{font-style:normal;color:#62e8c2}' +
      '.nss-sec{margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:700;color:#8ff0d6;background:rgba(98,232,194,.1);border:1px solid rgba(98,232,194,.25);padding:5px 10px;border-radius:999px}.nss-sec svg{width:14px;height:14px}' +
      '.nss-hero{position:relative;display:grid;place-items:center;margin:20px auto 4px;width:84px;height:84px}.nss-hero .ic{position:relative;z-index:2;width:64px;height:64px;border-radius:20px;display:grid;place-items:center;background:linear-gradient(145deg,#173a35,#0e2623);border:1px solid rgba(98,232,194,.4);color:#8ff0d6;box-shadow:0 14px 30px -14px rgba(98,232,194,.6)}.nss-hero .ic svg{width:32px;height:32px}' +
      '.nss-hero:before,.nss-hero:after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid rgba(98,232,194,.35);animation:nssRing 2.4s ease-out infinite}.nss-hero:after{animation-delay:1.2s}' +
      '.nss-body{position:relative;padding:10px 24px 24px}.nss-h{margin:10px 0 6px;text-align:center;font-size:19px;line-height:1.3;font-weight:800;color:#fff}' +
      '.nss-reason{margin:0 auto 14px;text-align:center;font-size:13px;color:#9fb8b1}.nss-reason b{color:#d6ece6}' +
      '.nss-pts{display:grid;gap:9px;margin:14px 0}.nss-pt{display:flex;gap:12px;align-items:flex-start;padding:11px 13px;border-radius:15px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07)}.nss-pt .pi{flex:none;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:rgba(98,232,194,.12);color:#8ff0d6}.nss-pt .pi svg{width:18px;height:18px}.nss-pt b{display:block;font-size:13.5px;color:#f1faf7}.nss-pt span{display:block;font-size:12.5px;line-height:1.4;color:#97aea8;margin-top:1px}' +
      '.nss-warn{display:flex;gap:11px;margin:14px 0 18px;padding:13px 14px;border-radius:15px;background:rgba(251,191,36,.09);border:1px solid rgba(251,191,36,.32)}.nss-warn svg{flex:none;width:22px;height:22px;color:#fbbf24;margin-top:1px}.nss-warn b{display:block;font-size:13px;color:#fcd34d;margin-bottom:2px}.nss-warn span{font-size:12.5px;line-height:1.45;color:#e8dcc0}' +
      '.nss-acts{display:grid;gap:9px}.nss-btn{width:100%;box-sizing:border-box;appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:15px;padding:15px 18px;border-radius:15px;display:flex;align-items:center;justify-content:center;gap:9px;transition:transform .15s,box-shadow .2s,background .2s,opacity .2s}.nss-btn svg{width:19px;height:19px}.nss-btn:active{transform:scale(.98)}.nss-btn:disabled{opacity:.55;cursor:default}' +
      '.nss-btn.pri{background:linear-gradient(135deg,#a6fbe2,#45cfa8);color:#03251b;box-shadow:0 14px 30px -14px rgba(95,227,191,.8)}.nss-btn.pri:hover{box-shadow:0 18px 34px -14px rgba(95,227,191,1)}.nss-btn.ghost{background:rgba(255,255,255,.06);color:#c3d6d0;border:1px solid rgba(255,255,255,.1)}.nss-btn.ghost:hover{background:rgba(255,255,255,.1)}.nss-btn.red{background:linear-gradient(135deg,#ff8a8a,#e5484d);color:#fff;box-shadow:0 14px 30px -16px rgba(229,72,77,.9)}' +
      '.nss-bar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483100;display:flex;align-items:center;gap:12px;max-width:calc(100vw - 20px);padding:9px 10px 9px 15px;border-radius:18px;background:rgba(14,22,22,.96);border:1px solid rgba(239,68,68,.55);box-shadow:0 18px 44px -14px rgba(0,0,0,.85),0 0 0 4px rgba(239,68,68,.12);color:#fff;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;animation:nssDrop .35s cubic-bezier(.2,1.1,.3,1) both}' +
      '.nss-dot{flex:none;width:11px;height:11px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 0 rgba(239,68,68,.7);animation:nssPulse 1.6s infinite}.nss-bar.conn .nss-dot{background:#fbbf24;box-shadow:0 0 0 0 rgba(251,191,36,.6)}.nss-bar.conn{border-color:rgba(251,191,36,.5)}' +
      '.nss-bar .tx{font-size:13px;font-weight:700;line-height:1.25}.nss-bar .tx small{display:block;font-weight:600;font-size:11.5px;color:#fbbf24;margin-top:1px}.nss-bar .bt{display:flex;gap:7px;flex:none}.nss-bar button{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:12.5px;padding:9px 13px;border-radius:12px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.nss-bar button svg{width:15px;height:15px}.nss-bar .sw{background:rgba(255,255,255,.1);color:#fff}.nss-bar .sw:hover{background:rgba(255,255,255,.18)}.nss-bar .st{background:#e5484d;color:#fff}.nss-bar .st:hover{background:#f0575c}' +
      '.nss-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483200;max-width:calc(100vw - 28px);padding:12px 18px;border-radius:14px;background:rgba(14,26,25,.97);border:1px solid rgba(98,232,194,.4);color:#e8f3f0;font:600 13.5px/1.35 Inter,system-ui,sans-serif;box-shadow:0 18px 40px -16px rgba(0,0,0,.8);animation:nssDrop .3s ease both}.nss-toast.bad{border-color:rgba(239,68,68,.5)}' +
      /* agent viewer */
      '.nss-ag{position:fixed;inset:0;z-index:2147482900;display:flex;flex-direction:column;background:#050a0b;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#e8f3f0;animation:nssFade .25s ease both}' +
      '.nss-agh{flex:none;display:flex;align-items:center;gap:12px;padding:10px 14px;background:linear-gradient(180deg,#10201f,#0b1415);border-bottom:1px solid rgba(98,232,194,.18)}.nss-agh .tt{display:flex;flex-direction:column;min-width:0}.nss-agh .tt b{font-size:14px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nss-agh .tt span{font-size:12px;color:#8fa9a2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nss-agh .sp{flex:1}' +
      '.nss-pill{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;padding:6px 11px;border-radius:999px;background:rgba(98,232,194,.12);color:#8ff0d6;border:1px solid rgba(98,232,194,.3);white-space:nowrap}.nss-pill i{width:8px;height:8px;border-radius:50%;background:#62e8c2;animation:nssPulseG 1.6s infinite}.nss-pill.wait{background:rgba(251,191,36,.1);color:#fcd34d;border-color:rgba(251,191,36,.35)}.nss-pill.wait i{background:#fbbf24;animation:nssPulseY 1.4s infinite}.nss-pill.bad{background:rgba(239,68,68,.1);color:#fca5a5;border-color:rgba(239,68,68,.35)}.nss-pill.bad i{background:#ef4444;animation:none}.nss-pill.vo{background:rgba(255,255,255,.06);color:#c3d6d0;border-color:rgba(255,255,255,.14)}.nss-pill.vo svg{width:13px;height:13px}.nss-pill.sf{background:rgba(255,255,255,.06);color:#c3d6d0;border-color:rgba(255,255,255,.14)}' +
      '.nss-ib{appearance:none;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#d6e7e2;cursor:pointer;font:inherit;font-weight:800;font-size:13px;padding:9px 13px;border-radius:12px;display:inline-flex;align-items:center;gap:7px}.nss-ib svg{width:16px;height:16px}.nss-ib:hover{background:rgba(255,255,255,.12)}.nss-ib.red{background:#e5484d;border-color:#e5484d;color:#fff}.nss-ib.red:hover{background:#f0575c}' +
      '.nss-stage{position:relative;flex:1;min-height:0;display:grid;place-items:center;background:radial-gradient(90% 70% at 50% 40%,#0d1b1b,#050a0b)}.nss-stage video{width:100%;height:100%;object-fit:contain;background:#000;display:none}.nss-stage.live video{display:block}.nss-stage.live .nss-msg{display:none}' +
      '.nss-msg{max-width:440px;text-align:center;padding:24px}.nss-msg .hero{margin:0 auto 18px}.nss-msg h3{margin:0 0 6px;font-size:19px;color:#fff}.nss-msg p{margin:0 0 18px;font-size:13.5px;line-height:1.5;color:#93aaa4}.nss-msg .row{display:flex;gap:9px;justify-content:center;flex-wrap:wrap}' +
      '.nss-msg .big{width:68px;height:68px;margin:0 auto 16px;border-radius:22px;display:grid;place-items:center}.nss-msg .big svg{width:34px;height:34px}.nss-msg .big.bad{background:rgba(239,68,68,.12);color:#fca5a5;border:1px solid rgba(239,68,68,.35)}.nss-msg .big.neu{background:rgba(255,255,255,.06);color:#c3d6d0;border:1px solid rgba(255,255,255,.14)}' +
      '.nss-dlg{max-width:430px}.nss-dlg .nss-body{padding-top:14px}.nss-dlg h3{margin:4px 0 6px;font-size:19px;font-weight:800;color:#fff;text-align:center}.nss-dlg p{margin:0 0 14px;text-align:center;font-size:13px;line-height:1.5;color:#93aaa4}.nss-in{width:100%;box-sizing:border-box;margin:0 0 14px;padding:13px 14px;border-radius:13px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);color:#fff;font:inherit;font-size:14px;outline:none}.nss-in:focus{border-color:rgba(98,232,194,.7)}' +
      '.ncd-bb.nss-bb{display:inline-flex;align-items:center;gap:7px}.ncd-bb.nss-bb svg{width:16px;height:16px}' +
      '@keyframes nssFade{from{opacity:0}to{opacity:1}}@keyframes nssPop{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}@keyframes nssDrop{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}@keyframes nssRing{0%{transform:scale(.75);opacity:.8}100%{transform:scale(1.5);opacity:0}}' +
      '@keyframes nssPulse{0%{box-shadow:0 0 0 0 rgba(239,68,68,.7)}70%{box-shadow:0 0 0 10px rgba(239,68,68,0)}100%{box-shadow:0 0 0 0 rgba(239,68,68,0)}}@keyframes nssPulseG{0%{box-shadow:0 0 0 0 rgba(98,232,194,.7)}70%{box-shadow:0 0 0 8px rgba(98,232,194,0)}100%{box-shadow:0 0 0 0 rgba(98,232,194,0)}}@keyframes nssPulseY{0%{box-shadow:0 0 0 0 rgba(251,191,36,.7)}70%{box-shadow:0 0 0 8px rgba(251,191,36,0)}100%{box-shadow:0 0 0 0 rgba(251,191,36,0)}}' +
      '@media (max-width:560px){.nss-ov{align-items:flex-end;padding:0}.nss-card{max-width:none;border-radius:26px 26px 0 0;max-height:94dvh}.nss-body{padding:8px 18px 22px}.nss-bar{flex-wrap:wrap;justify-content:center;top:6px;border-radius:16px}.nss-bar .tx{flex:1 1 200px}.nss-agh{flex-wrap:wrap}.nss-agh .sp{display:none}.nss-ib span{display:none}.nss-h{font-size:17.5px}}' +
      '@media (prefers-reduced-motion:reduce){.nss-ov,.nss-card,.nss-bar,.nss-hero:before,.nss-hero:after,.nss-dot,.nss-pill i,.nss-toast{animation:none!important}}';
    document.head.appendChild(st);
  }

  /* ---------- transport (our Worker) ---------- */
  var iceCache = null, iceAt = 0;
  function getIce() {
    if (iceCache && Date.now() - iceAt < 25 * 60000) return Promise.resolve(iceCache);
    return fetch(WORKER + '?action=ssTurn', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token() }) })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok && d.iceServers && d.iceServers.length) { iceCache = d.iceServers; iceAt = Date.now(); } return iceCache || [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }]; })
      .catch(function () { return iceCache || [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }]; });
  }
  function makeChannel(getEmail, onError) {
    var chain = Promise.resolve();
    return {
      send: function (msg) {
        var em = getEmail();
        var body = JSON.stringify({ token: token(), email: em, msg: msg });
        var keep = msg.type === 'ss/stop';
        chain = chain.then(function () {
          return fetch(WORKER + '?action=ssSignal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: keep })
            .then(function (r) { return r.json(); })
            .then(function (d) { if (d && !d.ok && onError) onError(d.error || '', msg); })
            .catch(function () { return fetch(WORKER + '?action=ssSignal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: keep }).catch(function () { }); });
        });
      }
    };
  }
  function toast(msg, bad) {
    css();
    var old = $('.nss-toast'); if (old) old.remove();
    var t = document.createElement('div'); t.className = 'nss-toast' + (bad ? ' bad' : ''); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.remove(); }, 4200);
  }

  var kitP = null;
  function kit() { return kitP || (kitP = import(KIT_URL)); }

  /* ============================================================
     CUSTOMER SIDE
     ============================================================ */
  var C = { client: null, after: 0, sid: null, timer: null, busy: false, surface: 'unknown', card: null, bar: null, polling: false, lastSid: '' };

  function cEmail() { return String(lsGet('user_email') || '').trim().toLowerCase(); }
  function cPoll() {
    clearTimeout(C.timer);
    var active = C.client && ['requested', 'connecting', 'sharing'].indexOf(C.client.state) > -1;
    var delay = active ? 650 : (document.visibilityState === 'visible' ? 3000 : 6000);
    if (C.busy) { C.timer = setTimeout(cPoll, delay); return; }
    if (!token() || isAdmin() || window.adminViewingEmail) { C.timer = setTimeout(cPoll, 6000); return; }
    C.busy = true; var reqCSid = C.sid;
    fetch(WORKER + '?action=ssPoll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), email: cEmail(), after: C.after, sid: C.sid }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) return;
        if (reqCSid !== C.sid) return;
        if (d.sid && d.sid !== C.sid) { C.sid = d.sid; C.after = 0; }
        var chain = Promise.resolve();
        (d.msgs || []).forEach(function (m) {
          if (m.n <= C.after) return;
          C.after = Math.max(C.after, m.n);
          chain = chain.then(function () { return cHandle(m); });
        });
        return chain;
      })
      .catch(function () { })
      .then(function () { C.busy = false; C.timer = setTimeout(cPoll, delay); });
  }
  function cHandle(m) {
    if (m.type === 'ss/request') {
      return Promise.all([kit(), getIce()]).then(function (a) {
        if (C.client && ['connecting', 'sharing'].indexOf(C.client.state) > -1) { return C.client.handleSignal(m); }
        C.sid = m.sid;
        C.client = makeClient(a[0], a[1]);
        return C.client.handleSignal(m);
      });
    }
    return C.client ? C.client.handleSignal(m) : null;
  }
  function makeClient(K, ice) {
    var ch = makeChannel(cEmail, function () { });
    return K.createScreenShareClient({
      iceServers: ice,
      sendSignal: ch.send,
      onRequest: function (info) { cShowCard(info); sound(); },
      onStateChange: cState,
      onSurfaceChange: function (s) { C.surface = s; cBar(); },
      onError: function (e) { if (e && e.message === 'ice-failed') toast(T('failT'), true); }
    });
  }
  function cState(s) {
    if (s === 'connecting') { cCloseCard(); cBar(); }
    else if (s === 'sharing') { cCloseCard(); cBar(); }
    else if (s === 'ended') { var wasReq = !!C.card; cCloseCard(); cBar(); toast(wasReq ? T('cancelledT') : T('endedT')); }
    else if (s === 'idle') { cCloseCard(); cBar(); }
  }
  function cCloseCard() { if (C.card) { C.card.remove(); C.card = null; } }
  function cShowCard(info) {
    css(); cCloseCard();
    var ov = document.createElement('div'); ov.className = 'nss-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    var name = String(info.agentName || '').trim();
    var generic = !name || /^(admin|administrator|root|support|agent|staff|user)\b/i.test(name) || name.indexOf('@') > -1;
    var head = '<div class="nss-top">' + LOGO + '<div class="nm">Nordic Crypto <i>·</i> ' + esc(T('brandSub')) + '</div><div class="nss-sec">' + IC.shield + esc(T('secure')) + '</div></div>';
    if (!info.supported) {
      var mobile = false; try { mobile = window.NordicShare && window.NordicShare._mobile(); } catch (e) { }
      ov.innerHTML = '<div class="nss-card">' + head + '<div class="nss-body"><div class="nss-hero"><div class="ic" style="color:#fca5a5;border-color:rgba(239,68,68,.4)">' + IC.hand + '</div></div><div class="nss-h">' + esc(T('unsT')) + '</div><p class="nss-reason">' + esc(T(mobile ? 'unsMobile' : 'unsBrowser')) + '</p><div class="nss-acts"><button type="button" class="nss-btn pri" data-a="ok">' + esc(T('ok')) + '</button></div></div></div>';
      document.body.appendChild(ov); C.card = ov;
      ov.addEventListener('click', function (e) { if (e.target === ov || (e.target.closest && e.target.closest('[data-a="ok"]'))) { cCloseCard(); if (C.client) { C.client = null; } } });
      return;
    }
    var reason = info.reason ? esc(info.reason) : esc(T('reasonDef'));
    ov.innerHTML = '<div class="nss-card">' + head + '<div class="nss-body"><div class="nss-hero"><div class="ic">' + IC.monitor + '</div></div>' +
      '<div class="nss-h">' + esc(generic ? T('cardTitle0') : T('cardTitle', { n: name })) + '</div><div class="nss-reason"><b>' + esc(T('reasonL')) + ':</b> ' + reason + '</div>' +
      '<div class="nss-pts">' +
      '<div class="nss-pt"><div class="pi">' + IC.eye + '</div><div><b>' + esc(T('p1t')) + '</b><span>' + esc(T('p1')) + '</span></div></div>' +
      '<div class="nss-pt"><div class="pi">' + IC.pick + '</div><div><b>' + esc(T('p2t')) + '</b><span>' + esc(T('p2')) + '</span></div></div>' +
      '<div class="nss-pt"><div class="pi">' + IC.hand + '</div><div><b>' + esc(T('p3t')) + '</b><span>' + esc(T('p3')) + '</span></div></div></div>' +
      '<div class="nss-warn">' + IC.warn + '<div><b>' + esc(T('warnT')) + '</b><span>' + esc(T('warn')) + '</span></div></div>' +
      '<div class="nss-acts"><button type="button" class="nss-btn pri" data-a="go">' + IC.monitor + esc(T('share')) + '</button><button type="button" class="nss-btn ghost" data-a="no">' + esc(T('decline')) + '</button></div></div></div>';
    document.body.appendChild(ov); C.card = ov;
    ov.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]'); if (!b || !C.client) return;
      if (b.getAttribute('data-a') === 'go') {
        /* must run straight from the click */
        b.disabled = true;
        C.client.accept().then(function (ok) { if (!ok && C.card) { var g = C.card.querySelector('[data-a="go"]'); if (g) g.disabled = false; } });
      } else if (b.getAttribute('data-a') === 'no') { C.client.decline(); cCloseCard(); }
    });
  }
  function cBar() {
    css();
    var s = C.client ? C.client.state : 'idle';
    var show = s === 'connecting' || s === 'sharing';
    if (!show) { if (C.bar) { C.bar.remove(); C.bar = null; } return; }
    if (!C.bar) {
      C.bar = document.createElement('div'); C.bar.className = 'nss-bar'; C.bar.setAttribute('role', 'status');
      C.bar.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-a]'); if (!b || !C.client) return;
        if (b.getAttribute('data-a') === 'stop') C.client.stop();
        if (b.getAttribute('data-a') === 'sw') C.client.switchSource();
      });
      document.body.appendChild(C.bar);
    }
    var conn = s === 'connecting';
    var partial = !conn && C.surface && C.surface !== 'monitor' && C.surface !== 'unknown';
    var warn = partial ? (C.surface === 'browser' ? T('onlyTab') : T('onlyWin')) : '';
    C.bar.className = 'nss-bar' + (conn ? ' conn' : '');
    C.bar.innerHTML = '<span class="nss-dot"></span><div class="tx">' + esc(conn ? T('connecting') : T('sharing')) + (warn ? '<small>' + esc(warn) + '</small>' : '') + '</div><div class="bt">' +
      (partial ? '<button type="button" class="sw" data-a="sw">' + IC.monitor + esc(T('entire')) + '</button>' : '') +
      '<button type="button" class="st" data-a="stop">' + IC.stop + esc(T('stop')) + '</button></div>';
  }

  /* ============================================================
     AGENT SIDE
     ============================================================ */
  var A = { agent: null, email: '', after: 0, timer: null, busy: false, ov: null, st: 'idle', detail: '', surface: 'unknown', sid: null, video: null };

  function clientLabel(em) { return em; }
  function aPoll() {
    clearTimeout(A.timer);
    if (!A.agent || ['idle', 'ended', 'declined', 'unsupported', 'failed'].indexOf(A.st) > -1) { return; }
    if (A.busy) { A.timer = setTimeout(aPoll, 600); return; }
    A.busy = true; var reqSid = A.sid;
    fetch(WORKER + '?action=ssPoll', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), email: A.email, after: A.after, sid: A.sid }) })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || reqSid !== A.sid) return;
        var chain = Promise.resolve();
        (d.msgs || []).forEach(function (m) {
          if (m.sid !== A.sid) return;
          if (m.n <= A.after) return;
          A.after = Math.max(A.after, m.n);
          chain = chain.then(function () { return A.agent && A.agent.handleSignal(m); });
        });
        return chain;
      })
      .catch(function () { })
      .then(function () { A.busy = false; A.timer = setTimeout(aPoll, 600); });
  }
  function aOpenDialog(email) {
    css();
    if (A.ov) return;
    var ov = document.createElement('div'); ov.className = 'nss-ov';
    ov.innerHTML = '<div class="nss-card nss-dlg"><div class="nss-top">' + LOGO + '<div class="nm">Nordic Crypto <i>·</i> ' + esc(T('brandSub')) + '</div></div><div class="nss-body">' +
      '<div class="nss-hero"><div class="ic">' + IC.monitor + '</div></div><h3>' + esc(T('agT')) + '</h3><p>' + esc(T('agSub', { c: email })) + '</p>' +
      '<input class="nss-in" type="text" maxlength="120" placeholder="' + esc(T('agReason')) + '" value="" aria-label="' + esc(T('agReason')) + '">' +
      '<div class="nss-acts"><button type="button" class="nss-btn pri" data-a="go">' + esc(T('agSend')) + '</button><button type="button" class="nss-btn ghost" data-a="x">' + esc(T('agCancel')) + '</button></div></div></div>';
    document.body.appendChild(ov); A.ov = ov;
    var inp = ov.querySelector('.nss-in'); setTimeout(function () { try { inp.focus(); } catch (e) { } }, 60);
    function close() { ov.remove(); A.ov = null; }
    ov.addEventListener('click', function (e) {
      if (e.target === ov) return close();
      var b = e.target.closest && e.target.closest('[data-a]'); if (!b) return;
      if (b.getAttribute('data-a') === 'x') return close();
      var reason = inp.value.trim(); close(); aStart(email, reason);
    });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var r = inp.value.trim(); close(); aStart(email, r); } if (e.key === 'Escape') close(); });
  }
  function aStart(email, reason) {
    Promise.all([kit(), getIce()]).then(function (a) {
      var K = a[0];
      A.email = email; A.after = 0; A.surface = 'unknown'; A.detail = '';
      var ch = makeChannel(function () { return A.email; }, function (err) {
        if (!err) return;
        toast(err, true); if (A.agent) { try { A.agent.cancel(); } catch (e) { } }
        aClose();
      });
      var nm = lsGet('user_name') || 'Support';
      A.agent = K.createScreenShareAgent({
        iceServers: a[1], sendSignal: ch.send, agentName: nm,
        onStream: function (stream) { aVideo(stream); },
        onStateChange: function (s, d) { A.st = s; A.detail = d || ''; aRender(); if (s === 'requesting' || s === 'connecting') { clearTimeout(A.timer); aPoll(); } },
        onSurfaceChange: function (s) { A.surface = s; aRender(); }
      });
      A.sid = A.agent.requestShare(reason || '');
      A.st = 'requesting';
      aShell(); aRender(); aPoll();
    });
  }
  function aShell() {
    css();
    if (A.ov) { A.ov.remove(); A.ov = null; }
    var ov = document.createElement('div'); ov.className = 'nss-ag'; ov.setAttribute('role', 'dialog');
    ov.innerHTML = '<div class="nss-agh">' + LOGO + '<div class="tt"><b>Nordic Crypto · ' + esc(T('brandSub')) + '</b><span class="cl"></span></div><span class="sp"></span><span class="nss-pill st"></span><span class="nss-pill vo">' + IC.eye + esc(T('viewOnly')) + '</span><span class="nss-pill sf" style="display:none"></span>' +
      '<button type="button" class="nss-ib fs" data-a="fs" style="display:none">' + IC.full + '<span>' + esc(T('full')) + '</span></button>' +
      '<button type="button" class="nss-ib red" data-a="stop">' + IC.stop + '<span>' + esc(T('agStop')) + '</span></button></div>' +
      '<div class="nss-stage"><video autoplay playsinline muted></video><div class="nss-msg"></div></div>';
    document.body.appendChild(ov); A.ov = ov; A.video = ov.querySelector('video');
    ov.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'stop' || a === 'close') aClose(true);
      else if (a === 'fs') { var el = ov.querySelector('.nss-stage'); try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (x) { } }
      else if (a === 'again') { var em = A.email; aClose(false); aOpenDialog(em); }
    });
    document.addEventListener('keydown', aKey);
  }
  function aKey(e) { if (e.key === 'Escape' && A.ov && !document.fullscreenElement && A.ov.classList.contains('nss-ag')) aClose(true); }
  function aVideo(stream) {
    if (!A.video) return;
    A.video.srcObject = stream;
    var p = A.video.play && A.video.play(); if (p && p.catch) p.catch(function () { });
  }
  function aRender() {
    var ov = A.ov; if (!ov || !ov.classList.contains('nss-ag')) return;
    var c = A.email, st = A.st, pill = ov.querySelector('.nss-pill.st'), msg = ov.querySelector('.nss-msg'), stage = ov.querySelector('.nss-stage'), sf = ov.querySelector('.nss-pill.sf'), fs = ov.querySelector('.fs'), stopB = ov.querySelector('[data-a="stop"]');
    ov.querySelector('.cl').textContent = c;
    var live = st === 'viewing';
    stage.classList.toggle('live', live);
    fs.style.display = live ? '' : 'none';
    var surf = A.surface === 'monitor' ? T('sMon') : A.surface === 'window' ? T('sWin') : A.surface === 'browser' ? T('sTab') : '';
    sf.style.display = live && surf ? '' : 'none'; sf.innerHTML = IC.monitor.replace('<svg', '<svg style="width:13px;height:13px"') + esc(surf);
    var hero = '<div class="nss-hero hero"><div class="ic">' + IC.monitor + '</div></div>';
    var pillCls = 'nss-pill st', pillTx = '', html = '';
    if (st === 'requesting') { pillCls += ' wait'; pillTx = T('agWait', { c: c }); html = hero + '<h3>' + esc(T('agWait', { c: c })) + '</h3><p>' + esc(T('agWaitS')) + '</p><div class="row"><button type="button" class="nss-ib" data-a="stop">' + esc(T('agCancel')) + '</button></div>'; }
    else if (st === 'connecting') { pillCls += ' wait'; pillTx = T('connecting'); html = hero + '<h3>' + esc(T('agConn', { c: c })) + '</h3>'; }
    else if (st === 'viewing') { pillTx = T('agLive'); }
    else {
      pillCls += ' bad';
      var big = 'neu', txt = '', sub = '';
      if (st === 'declined') { txt = A.detail === 'busy' ? T('agBusy', { c: c }) : T('agDecl', { c: c }); }
      else if (st === 'unsupported') { txt = T(A.detail === 'mobile' ? 'agUnsM' : 'agUnsB', { c: c }); }
      else if (st === 'failed') { txt = T('agFail'); big = 'bad'; }
      else { txt = T('agEnd'); pillCls = 'nss-pill st vo'; }
      pillTx = T('endedT');
      html = '<div class="big ' + (st === 'failed' ? 'bad' : 'neu') + '">' + (st === 'ended' ? IC.monitor : IC.hand) + '</div><h3>' + esc(txt) + '</h3><div class="row"><button type="button" class="nss-ib" data-a="again">' + esc(T('again')) + '</button><button type="button" class="nss-ib red" data-a="close">' + esc(T('close')) + '</button></div>';
      stopB.style.display = 'none';
    }
    if (['requesting', 'connecting', 'viewing'].indexOf(st) > -1) stopB.style.display = st === 'requesting' ? 'none' : '';
    pill.className = pillCls; pill.innerHTML = '<i></i>' + esc(pillTx);
    if (html || !live) msg.innerHTML = html;
  }
  function aClose(stopIt) {
    try { if (A.agent && stopIt !== false) { if (A.st === 'requesting') A.agent.cancel(); else A.agent.stop(); } } catch (e) { }
    clearTimeout(A.timer);
    if (A.video) { try { A.video.srcObject = null; } catch (e) { } }
    if (A.ov) { A.ov.remove(); A.ov = null; }
    document.removeEventListener('keydown', aKey);
    if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) { } }
    A.agent = null; A.st = 'idle'; A.sid = null;
  }
  window.addEventListener('pagehide', function () { try { if (A.agent && (A.st === 'connecting' || A.st === 'viewing' || A.st === 'requesting')) { if (A.st === 'requesting') A.agent.cancel(); else A.agent.stop(); } } catch (e) { } });

  /* ---------- agent button in every staff chat bar ---------- */
  var STRICT = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  function staffEmailFor(bar) {
    var host = bar.closest ? bar.closest('.ncd-staff') : null;
    var e = host && host.getAttribute('data-email');
    return e && STRICT.test(e) ? e.toLowerCase() : '';
  }
  function mountButtons() {
    if (!isAdmin()) return;
    [].forEach.call(document.querySelectorAll('.ncd-staff .ncd-bar'), function (bar) {
      if (bar.querySelector('.nss-bb')) return;
      css();
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ncd-bb nss-bb'; b.setAttribute('data-nss', '1'); b.title = T('agBtnTip');
      b.innerHTML = IC.monitor + '<span>' + esc(T('agBtn')) + '</span>';
      bar.appendChild(b);
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-nss]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var em = staffEmailFor(b);
    if (!em) { toast(T('noClient'), true); return; }
    if (A.ov || A.agent) return;
    aOpenDialog(em);
  }, true);

  function isMobile() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || (navigator.userAgentData && navigator.userAgentData.mobile) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }

  window.NordicShare = { _mobile: isMobile, T: T, request: function (email) { if (isAdmin() && email) aOpenDialog(String(email).toLowerCase()); }, state: function () { return { client: C.client && C.client.state, agent: A.st }; } };

  setInterval(mountButtons, 700);
  css();
  setTimeout(cPoll, 2500);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { clearTimeout(C.timer); C.timer = setTimeout(cPoll, 200); } });
})();

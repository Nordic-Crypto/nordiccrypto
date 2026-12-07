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

  var PCS = [];
  try { var OrigPC = window.RTCPeerConnection; if (OrigPC && !OrigPC.__ncs) { var WPC = function (a, b) { var pc = new OrigPC(a, b); PCS.push(pc); if (PCS.length > 6) PCS.shift(); return pc; }; WPC.prototype = OrigPC.prototype; Object.setPrototypeOf(WPC, OrigPC); WPC.__ncs = 1; window.RTCPeerConnection = WPC; } } catch (e) { }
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
    warnSeed: ['Nordic Crypto will never ask for your seed phrase or private keys. If anyone asks for them, stop sharing — it is a scam.', 'Nordic Crypto vil aldrig bede om din seed phrase eller dine private nøgler. Hvis nogen gør, så stop delingen – det er svindel.', 'Nordic Crypto ei koskaan pyydä seed-lausettasi tai yksityisiä avaimiasi. Jos joku pyytää, lopeta jakaminen – se on huijaus.', 'Nordic Crypto nunca te pedirá tu frase semilla ni tus claves privadas. Si alguien las pide, deja de compartir: es una estafa.', 'Nordic Crypto vil aldri be om seed-frasen eller de private nøklene dine. Hvis noen gjør det, stopp delingen – det er svindel.', 'Nordic Crypto kommer aldrig att be om din seed-fras eller dina privata nycklar. Om någon gör det, avbryt delningen – det är bedrägeri.', 'Nordic Crypto ne vous demandera jamais votre phrase secrète ni vos clés privées. Si quelqu’un le fait, arrêtez le partage : c’est une arnaque.', 'Nordic Crypto fragt nie nach Ihrer Seed-Phrase oder Ihren privaten Schlüsseln. Wenn jemand danach fragt, beenden Sie die Freigabe – das ist Betrug.'],
    unsAndroid: ['Screen sharing from a phone works only in the Nordic Crypto Android app. Get the app, or continue on a computer.', 'Skærmdeling fra en telefon virker kun i Nordic Crypto Android-appen. Hent appen, eller fortsæt på en computer.', 'Näytön jako puhelimelta toimii vain Nordic Crypto Android -sovelluksessa. Hanki sovellus tai jatka tietokoneella.', 'Compartir la pantalla desde un teléfono solo funciona en la app de Android de Nordic Crypto. Descarga la app o continúa en un ordenador.', 'Skjermdeling fra en telefon fungerer bare i Nordic Crypto Android-appen. Last ned appen, eller fortsett på en datamaskin.', 'Skärmdelning från en telefon fungerar bara i Nordic Crypto Android-appen. Hämta appen eller fortsätt på en dator.', 'Le partage d’écran depuis un téléphone ne fonctionne que dans l’application Android Nordic Crypto. Téléchargez l’application ou continuez sur un ordinateur.', 'Bildschirmfreigabe vom Handy funktioniert nur in der Nordic-Crypto-Android-App. Laden Sie die App herunter oder machen Sie am Computer weiter.'],
    unsIos: ['Screen sharing is available on computers and in our Android app. It is not available on iPhone yet. Please continue on a computer, or keep chatting with us here.', 'Skærmdeling er tilgængelig på computere og i vores Android-app. Den er endnu ikke tilgængelig på iPhone. Fortsæt på en computer, eller skriv til os her.', 'Näytön jako on käytettävissä tietokoneilla ja Android-sovelluksessamme. Se ei ole vielä käytettävissä iPhonella. Jatka tietokoneella tai chattaa kanssamme täällä.', 'Compartir pantalla está disponible en ordenadores y en nuestra app de Android. Aún no está disponible en iPhone. Continúa en un ordenador o sigue chateando aquí.', 'Skjermdeling er tilgjengelig på datamaskiner og i Android-appen vår. Den er ikke tilgjengelig på iPhone ennå. Fortsett på en datamaskin, eller chat med oss her.', 'Skärmdelning finns på datorer och i vår Android-app. Den finns inte på iPhone än. Fortsätt på en dator eller chatta med oss här.', 'Le partage d’écran est disponible sur ordinateur et dans notre application Android. Il n’est pas encore disponible sur iPhone. Continuez sur un ordinateur ou discutez avec nous ici.', 'Die Bildschirmfreigabe ist am Computer und in unserer Android-App verfügbar. Auf dem iPhone ist sie noch nicht verfügbar. Bitte machen Sie am Computer weiter oder schreiben Sie hier weiter mit uns.'],
    getApp: ['Get the Android app', 'Hent Android-appen', 'Hanki Android-sovellus', 'Descargar app Android', 'Last ned Android-appen', 'Hämta Android-appen', 'Télécharger l’app Android', 'Android-App laden'],
    bDesk: ['Computer — can share', 'Computer — kan dele', 'Tietokone — voi jakaa', 'Ordenador — puede compartir', 'Datamaskin — kan dele', 'Dator — kan dela', 'Ordinateur — peut partager', 'Computer — kann teilen'],
    bApp: ['Android app — can share', 'Android-app — kan dele', 'Android-sovellus — voi jakaa', 'App Android — puede compartir', 'Android-app — kan dele', 'Android-app — kan dela', 'App Android — peut partager', 'Android-App — kann teilen'],
    bAndB: ['Android browser — ask to open the app', 'Android-browser — bed om at åbne appen', 'Android-selain — pyydä avaamaan sovellus', 'Navegador Android — pide abrir la app', 'Android-nettleser — be om å åpne appen', 'Android-webbläsare — be om att öppna appen', 'Navigateur Android — demandez d’ouvrir l’app', 'Android-Browser — App öffnen lassen'],
    bIos: ['iPhone — cannot share', 'iPhone — kan ikke dele', 'iPhone — ei voi jakaa', 'iPhone — no puede compartir', 'iPhone — kan ikke dele', 'iPhone — kan inte dela', 'iPhone — ne peut pas partager', 'iPhone — kann nicht teilen'],
    bMob: ['Phone browser — cannot share', 'Telefonbrowser — kan ikke dele', 'Puhelimen selain — ei voi jakaa', 'Navegador móvil — no puede compartir', 'Mobilnettleser — kan ikke dele', 'Mobilwebbläsare — kan inte dela', 'Navigateur mobile — ne peut pas partager', 'Handy-Browser — kann nicht teilen'],
    bBrw: ['Browser cannot share', 'Browser kan ikke dele', 'Selain ei voi jakaa', 'El navegador no puede compartir', 'Nettleseren kan ikke dele', 'Webbläsaren kan inte dela', 'Le navigateur ne peut pas partager', 'Browser kann nicht teilen'],
    tipAndB: ['Ask the customer to open the Nordic Crypto Android app or use a computer.', 'Bed kunden om at åbne Nordic Crypto Android-appen eller bruge en computer.', 'Pyydä asiakasta avaamaan Nordic Crypto Android -sovellus tai käyttämään tietokonetta.', 'Pide al cliente que abra la app de Android de Nordic Crypto o use un ordenador.', 'Be kunden åpne Nordic Crypto Android-appen eller bruke en datamaskin.', 'Be kunden öppna Nordic Crypto Android-appen eller använda en dator.', 'Demandez au client d’ouvrir l’application Android Nordic Crypto ou d’utiliser un ordinateur.', 'Bitten Sie den Kunden, die Nordic-Crypto-Android-App zu öffnen oder einen Computer zu nutzen.'],
    tipIos: ['iPhone cannot share its screen yet. Ask the customer to use a computer or the Android app.', 'iPhone kan endnu ikke dele skærmen. Bed kunden bruge en computer eller Android-appen.', 'iPhone ei vielä voi jakaa näyttöä. Pyydä asiakasta käyttämään tietokonetta tai Android-sovellusta.', 'El iPhone aún no puede compartir la pantalla. Pide al cliente usar un ordenador o la app de Android.', 'iPhone kan ikke dele skjermen ennå. Be kunden bruke en datamaskin eller Android-appen.', 'iPhone kan inte dela skärmen än. Be kunden använda en dator eller Android-appen.', 'L’iPhone ne peut pas encore partager l’écran. Demandez au client d’utiliser un ordinateur ou l’application Android.', 'Das iPhone kann den Bildschirm noch nicht teilen. Bitten Sie den Kunden, einen Computer oder die Android-App zu nutzen.'],
    tipNo: ['This browser cannot share its screen. Ask the customer to use a computer.', 'Denne browser kan ikke dele skærmen. Bed kunden bruge en computer.', 'Tämä selain ei voi jakaa näyttöä. Pyydä asiakasta käyttämään tietokonetta.', 'Este navegador no puede compartir pantalla. Pide al cliente usar un ordenador.', 'Denne nettleseren kan ikke dele skjermen. Be kunden bruke en datamaskin.', 'Den här webbläsaren kan inte dela skärmen. Be kunden använda en dator.', 'Ce navigateur ne peut pas partager l’écran. Demandez au client d’utiliser un ordinateur.', 'Dieser Browser kann den Bildschirm nicht teilen. Bitten Sie den Kunden, einen Computer zu nutzen.'],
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
    chatNote: ['Support asked to share your screen', 'Support har bedt om at dele din skærm', 'Tuki pyysi näytön jakoa', 'Soporte ha pedido compartir tu pantalla', 'Support har bedt om å dele skjermen din', 'Support har begärt att du delar din skärm', 'Le support a demandé le partage de votre écran', 'Der Support hat um Ihre Bildschirmfreigabe gebeten'],
    chatNoteBtn: ['Review', 'Se anmodning', 'Katso', 'Revisar', 'Se forespørsel', 'Visa', 'Voir', 'Ansehen'],
    chatNoteDone: ['Screen share ended', 'Skærmdeling afsluttet', 'Näytön jako päättyi', 'Uso compartido finalizado', 'Skjermdeling avsluttet', 'Skärmdelning avslutad', 'Partage terminé', 'Freigabe beendet'],
    chatNoteDecl: ['You declined the screen share', 'Du afviste skærmdeling', 'Hylkäsit näytön jaon', 'Rechazaste compartir pantalla', 'Du avslo skjermdeling', 'Du avböjde skärmdelning', 'Vous avez refusé le partage', 'Sie haben die Freigabe abgelehnt'],
    titleReq: ['Screen share request', 'Anmodning om skærmdeling', 'Näytön jakopyyntö', 'Solicitud de pantalla', 'Forespørsel om skjermdeling', 'Begäran om skärmdelning', 'Demande de partage', 'Freigabe-Anfrage'],
    hintFrom: ['Message from Support', 'Besked fra Support', 'Viesti tuelta', 'Mensaje de Soporte', 'Melding fra Support', 'Meddelande från Support', 'Message du support', 'Nachricht vom Support'],
    shotToast: ['Support saved a screenshot of your shared screen', 'Support har gemt et skærmbillede af din delte skærm', 'Tuki tallensi kuvakaappauksen jakamastasi näytöstä', 'Soporte guardó una captura de tu pantalla compartida', 'Support har lagret et skjermbilde av den delte skjermen', 'Support har sparat en skärmbild av din delade skärm', 'Le support a enregistré une capture de votre écran partagé', 'Der Support hat einen Screenshot Ihres geteilten Bildschirms gespeichert'],
    agShot: ['Screenshot', 'Skærmbillede', 'Kuvakaappaus', 'Captura', 'Skjermbilde', 'Skärmbild', 'Capture', 'Screenshot'],
    agShotDone: ['Screenshot saved', 'Skærmbillede gemt', 'Kuvakaappaus tallennettu', 'Captura guardada', 'Skjermbilde lagret', 'Skärmbild sparad', 'Capture enregistrée', 'Screenshot gespeichert'],
    agHint: ['Hint', 'Tip', 'Vihje', 'Pista', 'Tips', 'Tips', 'Indice', 'Hinweis'],
    agHintPh: ['Type a short hint for the client…', 'Skriv et kort tip til kunden…', 'Kirjoita asiakkaalle lyhyt vihje…', 'Escribe una pista breve para el cliente…', 'Skriv et kort tips til kunden…', 'Skriv ett kort tips till kunden…', 'Écrivez un court indice pour le client…', 'Kurzen Hinweis für den Kunden eingeben…'],
    agHintSend: ['Send', 'Send', 'Lähetä', 'Enviar', 'Send', 'Skicka', 'Envoyer', 'Senden'],
    agHintSent: ['Hint sent', 'Tip sendt', 'Vihje lähetetty', 'Pista enviada', 'Tips sendt', 'Tips skickat', 'Indice envoyé', 'Hinweis gesendet'],
    hq1: ['Please open the “Cards” page', 'Åbn siden “Kort”', 'Avaa “Kortit”-sivu', 'Abre la página “Tarjetas”', 'Åpne siden “Kort”', 'Öppna sidan “Kort”', 'Ouvrez la page « Cartes »', 'Öffnen Sie die Seite „Karten“'],
    hq2: ['Please open “Settings”', 'Åbn “Indstillinger”', 'Avaa “Asetukset”', 'Abre “Ajustes”', 'Åpne “Innstillinger”', 'Öppna “Inställningar”', 'Ouvrez « Paramètres »', 'Öffnen Sie „Einstellungen“'],
    hq3: ['Please scroll down a little', 'Rul lidt ned', 'Vieritä hieman alas', 'Desplázate un poco hacia abajo', 'Rull litt ned', 'Skrolla ned lite', 'Faites défiler un peu vers le bas', 'Scrollen Sie etwas nach unten'],
    hist: ['Log', 'Log', 'Loki', 'Registro', 'Logg', 'Logg', 'Journal', 'Protokoll'],
    histT: ['Screen share log', 'Log over skærmdeling', 'Näytön jaon loki', 'Registro de pantalla compartida', 'Logg over skjermdeling', 'Logg över skärmdelning', 'Journal des partages d’écran', 'Protokoll der Bildschirmfreigaben'],
    histThis: ['This client', 'Denne kunde', 'Tämä asiakas', 'Este cliente', 'Denne kunden', 'Den här kunden', 'Ce client', 'Dieser Kunde'],
    histAll: ['All clients', 'Alle kunder', 'Kaikki asiakkaat', 'Todos los clientes', 'Alle kunder', 'Alla kunder', 'Tous les clients', 'Alle Kunden'],
    histAgents: ['All agents', 'Alle medarbejdere', 'Kaikki asiantuntijat', 'Todos los agentes', 'Alle medarbeidere', 'Alla medarbetare', 'Tous les agents', 'Alle Mitarbeiter'],
    histNone: ['No screen share activity yet', 'Ingen skærmdeling endnu', 'Ei vielä näytön jakoa', 'Aún no hay actividad', 'Ingen skjermdeling ennå', 'Ingen skärmdelning ännu', 'Aucune activité pour l’instant', 'Noch keine Aktivität'],
    histNote: ['Add a note about this client…', 'Tilføj en note om kunden…', 'Lisää muistiinpano asiakkaasta…', 'Añade una nota sobre el cliente…', 'Legg til et notat om kunden…', 'Lägg till en anteckning om kunden…', 'Ajouter une note sur le client…', 'Notiz zum Kunden hinzufügen…'],
    histSave: ['Save note', 'Gem note', 'Tallenna muistiinpano', 'Guardar nota', 'Lagre notat', 'Spara anteckning', 'Enregistrer', 'Notiz speichern'],
    oReq: ['Requested', 'Anmodet', 'Pyydetty', 'Solicitado', 'Forespurt', 'Begärd', 'Demandé', 'Angefragt'],
    oDecl: ['Declined', 'Afvist', 'Hylätty', 'Rechazado', 'Avslått', 'Avböjd', 'Refusé', 'Abgelehnt'],
    oCanc: ['Cancelled', 'Annulleret', 'Peruttu', 'Cancelado', 'Avbrutt', 'Avbruten', 'Annulé', 'Abgebrochen'],
    oUns: ['Not supported', 'Ikke understøttet', 'Ei tuettu', 'No compatible', 'Ikke støttet', 'Stöds inte', 'Non pris en charge', 'Nicht unterstützt'],
    oBusy: ['Busy', 'Optaget', 'Varattu', 'Ocupado', 'Opptatt', 'Upptagen', 'Occupé', 'Besetzt'],
    oShared: ['Shared for {d}', 'Delt i {d}', 'Jaettu {d}', 'Compartido {d}', 'Delt i {d}', 'Delad i {d}', 'Partagé {d}', 'Geteilt {d}'],
    oNote: ['Note', 'Note', 'Muistiinpano', 'Nota', 'Notat', 'Anteckning', 'Note', 'Notiz'],
    oShots: ['screenshots', 'skærmbilleder', 'kuvakaappausta', 'capturas', 'skjermbilder', 'skärmbilder', 'captures', 'Screenshots'],
    oHints: ['hints', 'tips', 'vihjettä', 'pistas', 'tips', 'tips', 'indices', 'Hinweise'],
    oBy: ['by', 'af', '/', 'por', 'av', 'av', 'par', 'von'],
    qGood: ['Good connection', 'God forbindelse', 'Hyvä yhteys', 'Buena conexión', 'God tilkobling', 'Bra anslutning', 'Bonne connexion', 'Gute Verbindung'],
    qFair: ['Fair connection', 'Middel forbindelse', 'Kohtalainen yhteys', 'Conexión regular', 'Middels tilkobling', 'Okej anslutning', 'Connexion moyenne', 'Mittlere Verbindung'],
    qPoor: ['Weak connection', 'Svag forbindelse', 'Heikko yhteys', 'Conexión débil', 'Svak tilkobling', 'Svag anslutning', 'Connexion faible', 'Schwache Verbindung'],
    qNone: ['No signal', 'Intet signal', 'Ei signaalia', 'Sin señal', 'Ingen signal', 'Ingen signal', 'Aucun signal', 'Kein Signal'],
    toggleLog: ['Screen share log', 'Log over skærmdeling', 'Näytön jaon loki', 'Registro de pantalla compartida', 'Logg over skjermdeling', 'Logg över skärmdelning', 'Journal des partages d’écran', 'Protokoll der Bildschirmfreigaben'],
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
  function sound() { chime(); buzz(); }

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
  IC.cam = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5A2.5 2.5 0 016.5 6h1.2l1.3-2h6l1.3 2h1.2A2.5 2.5 0 0120 8.5v8a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 014 16.5v-8z"/><circle cx="12" cy="12.5" r="3.4"/></svg>';
  IC.msg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 016.5 3h11A2.5 2.5 0 0120 5.5v8A2.5 2.5 0 0117.5 16H10l-4.5 4v-4A2.5 2.5 0 014 13.5v-8z"/><path d="M8.5 8.5h7M8.5 11.5h4"/></svg>';
  IC.log = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>';
  function rm(el, cb) { if (!el) return; el.classList.add('out'); setTimeout(function () { if (el.parentNode) el.remove(); if (cb) cb(); }, 230); }
  function fmtT(ms) { var t = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), x = t % 60; function z(n) { return (n < 10 ? '0' : '') + n; } return (h ? h + ':' + z(m) : z(m)) + ':' + z(x); }
  var actx = null;
  function chime() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
      [[660, 0], [880, 0.16], [1175, 0.32]].forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + n[1];
        o.type = 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.18, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
        o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 0.34);
      });
    } catch (e) { }
  }
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p || [180, 90, 180]); } catch (e) { } }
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
      '.nss-bar .tx{font-size:13px;font-weight:700;line-height:1.25}.nss-bar .tx small{display:block;font-weight:600;font-size:11.5px;color:#fbbf24;margin-top:1px}.nss-bar .bt{display:flex;gap:7px;flex:none}.nss-bar button{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:12.5px;padding:9px 13px;border-radius:12px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}.nss-bar button svg{width:15px;height:15px}.nss-bar .sw{background:rgba(255,255,255,.12)!important;color:#fff!important;border:0!important;box-shadow:none!important}.nss-bar .sw:hover{background:rgba(255,255,255,.2)!important}.nss-bar .st{background:#e5484d!important;color:#fff!important;border:0!important;box-shadow:none!important}.nss-bar .st:hover{background:#f0575c!important}' +
      '.nss-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:2147483200;max-width:calc(100vw - 28px);padding:12px 18px;border-radius:14px;background:rgba(14,26,25,.97);border:1px solid rgba(98,232,194,.4);color:#e8f3f0;font:600 13.5px/1.35 Inter,system-ui,sans-serif;box-shadow:0 18px 40px -16px rgba(0,0,0,.8);animation:nssDrop .3s ease both}.nss-toast.bad{border-color:rgba(239,68,68,.5)}' +
      /* agent viewer */
      '.nss-ag{position:fixed;inset:0;z-index:2147482900;display:flex;flex-direction:column;background:#050a0b;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#e8f3f0;animation:nssFade .25s ease both}' +
      '.nss-agh{flex:none;display:flex;align-items:center;gap:12px;padding:10px 14px;background:linear-gradient(180deg,#10201f,#0b1415);border-bottom:1px solid rgba(98,232,194,.18)}.nss-agh .tt{display:flex;flex-direction:column;min-width:0}.nss-agh .tt b{font-size:14px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nss-agh .tt span{font-size:12px;color:#8fa9a2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.nss-agh .sp{flex:1}' +
      '.nss-pill{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;padding:6px 11px;border-radius:999px;background:rgba(98,232,194,.12);color:#8ff0d6;border:1px solid rgba(98,232,194,.3);white-space:nowrap}.nss-pill i{width:8px;height:8px;border-radius:50%;background:#62e8c2;animation:nssPulseG 1.6s infinite}.nss-pill.wait{background:rgba(251,191,36,.1);color:#fcd34d;border-color:rgba(251,191,36,.35)}.nss-pill.wait i{background:#fbbf24;animation:nssPulseY 1.4s infinite}.nss-pill.bad{background:rgba(239,68,68,.1);color:#fca5a5;border-color:rgba(239,68,68,.35)}.nss-pill.bad i{background:#ef4444;animation:none}.nss-pill.vo{background:rgba(255,255,255,.06);color:#c3d6d0;border-color:rgba(255,255,255,.14)}.nss-pill.vo svg{width:13px;height:13px}.nss-pill.sf{background:rgba(255,255,255,.06);color:#c3d6d0;border-color:rgba(255,255,255,.14)}' +
      '.nss-ib{white-space:nowrap;appearance:none;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#d6e7e2;cursor:pointer;font:inherit;font-weight:800;font-size:13px;padding:9px 13px;border-radius:12px;display:inline-flex;align-items:center;gap:7px}.nss-ib svg{width:16px;height:16px}.nss-ib:hover{background:rgba(255,255,255,.12)}.nss-ib.red{background:#e5484d;border-color:#e5484d;color:#fff}.nss-ib.red:hover{background:#f0575c}' +
      '.nss-stage{position:relative;flex:1;min-height:0;display:grid;place-items:center;background:radial-gradient(90% 70% at 50% 40%,#0d1b1b,#050a0b)}.nss-stage video{width:100%;height:100%;object-fit:contain;background:#000;display:none}.nss-stage.live video{display:block}.nss-stage.live .nss-msg{display:none}' +
      '.nss-msg{max-width:440px;text-align:center;padding:24px}.nss-msg .hero{margin:0 auto 18px}.nss-msg h3{margin:0 0 6px;font-size:19px;color:#fff}.nss-msg p{margin:0 0 18px;font-size:13.5px;line-height:1.5;color:#93aaa4}.nss-msg .row{display:flex;gap:9px;justify-content:center;flex-wrap:wrap}' +
      '.nss-msg .big{width:68px;height:68px;margin:0 auto 16px;border-radius:22px;display:grid;place-items:center}.nss-msg .big svg{width:34px;height:34px}.nss-msg .big.bad{background:rgba(239,68,68,.12);color:#fca5a5;border:1px solid rgba(239,68,68,.35)}.nss-msg .big.neu{background:rgba(255,255,255,.06);color:#c3d6d0;border:1px solid rgba(255,255,255,.14)}' +
      '.nss-dlg{max-width:430px}.nss-dlg .nss-body{padding-top:14px}.nss-dlg h3{margin:4px 0 6px;font-size:19px;font-weight:800;color:#fff;text-align:center}.nss-dlg p{margin:0 0 14px;text-align:center;font-size:13px;line-height:1.5;color:#93aaa4}.nss-in{width:100%;box-sizing:border-box;margin:0 0 14px;padding:13px 14px;border-radius:13px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);color:#fff;font:inherit;font-size:14px;outline:none}.nss-in:focus{border-color:rgba(98,232,194,.7)}' +
      '.ncd-bb.nss-bb{display:inline-flex;align-items:center;gap:7px}.ncd-bb.nss-bb svg{width:16px;height:16px}' +
      '@keyframes nssFade{from{opacity:0}to{opacity:1}}@keyframes nssPop{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}@keyframes nssDrop{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}@keyframes nssRing{0%{transform:scale(.75);opacity:.8}100%{transform:scale(1.5);opacity:0}}' +
      '@keyframes nssPulse{0%{box-shadow:0 0 0 0 rgba(239,68,68,.7)}70%{box-shadow:0 0 0 10px rgba(239,68,68,0)}100%{box-shadow:0 0 0 0 rgba(239,68,68,0)}}@keyframes nssPulseG{0%{box-shadow:0 0 0 0 rgba(98,232,194,.7)}70%{box-shadow:0 0 0 8px rgba(98,232,194,0)}100%{box-shadow:0 0 0 0 rgba(98,232,194,0)}}@keyframes nssPulseY{0%{box-shadow:0 0 0 0 rgba(251,191,36,.7)}70%{box-shadow:0 0 0 8px rgba(251,191,36,0)}100%{box-shadow:0 0 0 0 rgba(251,191,36,0)}}' +
      '.nss-ov.out{animation:nssFadeOut .2s ease both}.nss-ov.out .nss-card{animation:nssPopOut .2s ease both}.nss-ag.out{animation:nssFadeOut .22s ease both}.nss-bar.out{animation:nssRise .22s ease both}' +
      '.nss-bar{border-radius:16px;padding:7px 7px 7px 13px;gap:10px;transition:border-color .35s,box-shadow .35s,background .35s}.nss-bar .tx{font-size:12.5px}.nss-bar .tm{font:800 12.5px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#cfe9e2;background:rgba(255,255,255,.08);padding:6px 9px;border-radius:9px;min-width:46px;text-align:center}.nss-bar .m{display:block}.nss-bar button{padding:8px 12px;font-size:12px}.nss-dot{transition:background .35s}' +
      '.nss-hint{position:fixed;left:50%;top:76px;transform:translateX(-50%);z-index:2147483150;width:min(420px,calc(100vw - 22px));display:flex;gap:11px;align-items:flex-start;padding:13px 14px;border-radius:18px;background:linear-gradient(180deg,#10201f,#0b1415);border:1px solid rgba(98,232,194,.4);box-shadow:0 22px 50px -18px rgba(0,0,0,.85);color:#e8f3f0;font-family:Inter,system-ui,sans-serif;animation:nssDrop .35s cubic-bezier(.2,1.1,.3,1) both}.nss-hint.out{animation:nssRise .2s ease both}.nss-hint b{display:block;font-size:11.5px;letter-spacing:.3px;text-transform:uppercase;color:#8ff0d6;margin-bottom:3px}.nss-hint div span{display:block;font-size:14.5px;line-height:1.4;font-weight:600;word-break:break-word}.nss-hint button{flex:none;appearance:none;border:0!important;cursor:pointer;font:inherit;font-weight:800;font-size:12px;padding:8px 12px;border-radius:11px;background:linear-gradient(135deg,#a6fbe2,#45cfa8);color:#03251b;margin-left:auto}' +
      '.nss-note{display:flex;align-items:center;gap:10px;margin:8px 10px;padding:10px 12px;border-radius:14px;background:rgba(98,232,194,.1);border:1px solid rgba(98,232,194,.3);color:#cfe9e2;font:600 12.5px/1.35 Inter,system-ui,sans-serif;animation:nssUp .3s ease both}.nss-note .nss-logo{width:26px;height:26px;font-size:14px;border-radius:8px;flex:none}.nss-note .t{flex:1;min-width:0}.nss-note button{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:12px;padding:7px 11px;border-radius:10px;background:linear-gradient(135deg,#a6fbe2,#45cfa8);color:#03251b;flex:none}.nss-note.done{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.12);color:#9fb8b1}' +
      '.nss-stage video{position:absolute;inset:0;display:block!important;opacity:0;transition:opacity .6s ease}.nss-stage.live video{opacity:1}.nss-msg{position:relative;z-index:2;transition:opacity .35s ease,transform .35s ease}.nss-stage.live .nss-msg{display:block!important;opacity:0;pointer-events:none;transform:scale(.97)}.nss-msg>*{animation:nssUp .4s cubic-bezier(.2,.9,.3,1) both}.nss-msg>*:nth-child(2){animation-delay:.05s}.nss-msg>*:nth-child(3){animation-delay:.1s}.nss-msg>*:nth-child(4){animation-delay:.15s}' +
      '.nss-q{display:inline-flex;align-items:flex-end;gap:2px;height:12px}.nss-q i{width:3px;border-radius:2px;background:rgba(255,255,255,.22);transition:background .3s}.nss-q i:nth-child(1){height:4px}.nss-q i:nth-child(2){height:7px}.nss-q i:nth-child(3){height:11px}.nss-pill.q.l3 .nss-q i{background:#62e8c2}.nss-pill.q.l2 .nss-q i:nth-child(-n+2){background:#fbbf24}.nss-pill.q.l1 .nss-q i:nth-child(1){background:#ef4444}.nss-pill.q.l0 .nss-q i{background:rgba(255,255,255,.22)}.nss-pill.tm{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;background:rgba(255,255,255,.06);color:#d6e7e2;border-color:rgba(255,255,255,.14)}' +
      '.nss-hb{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:5;width:min(520px,calc(100% - 24px));padding:13px;border-radius:18px;background:rgba(12,22,22,.97);border:1px solid rgba(98,232,194,.35);box-shadow:0 24px 60px -20px #000;animation:nssUp .25s ease both}.nss-hb .chips{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:10px}.nss-hb .chip{appearance:none;cursor:pointer;font:inherit;font-weight:700;font-size:12px;padding:7px 11px;border-radius:999px;background:rgba(98,232,194,.1);border:1px solid rgba(98,232,194,.3);color:#bff5e5}.nss-hb .chip:hover{background:rgba(98,232,194,.2)}.nss-hb .r{display:flex;gap:8px}.nss-hb .nss-in{margin:0;flex:1}.nss-hb .nss-btn{width:auto;padding:12px 18px;font-size:14px}' +
      '.nss-log{max-width:680px}.nss-log .nss-body{padding:14px 20px 22px}.nss-log h3{margin:0 0 4px;text-align:left;font-size:18px;font-weight:800;color:#fff}.nss-lt{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}.nss-seg{display:inline-flex;border-radius:11px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);padding:3px}.nss-seg button{appearance:none;border:0;cursor:pointer;font:inherit;font-weight:700;font-size:12.5px;padding:7px 12px;border-radius:8px;background:transparent;color:#a9c1ba}.nss-seg button.on{background:rgba(98,232,194,.18);color:#d9fff4}.nss-sel{padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#e8f3f0;font:inherit;font-size:12.5px}.nss-sel option{color:#000}' +
      '.nss-ll{display:grid;gap:8px;max-height:46vh;overflow:auto;margin:6px 0 12px;padding-right:2px}.nss-lr{padding:11px 13px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);animation:nssUp .3s ease both}.nss-lr .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.nss-lr .tm2{font-size:12px;color:#8fa9a2}.nss-lr .ag{font-size:12.5px;color:#cfe9e2;font-weight:700}.nss-lr .cl2{font-size:12px;color:#8fa9a2;word-break:break-all}.nss-lr .sub{margin-top:5px;font-size:12.5px;color:#a9c1ba;line-height:1.4;word-break:break-word}.nss-ch{display:inline-block;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.08);color:#d6e7e2}.nss-ch.ok{background:rgba(98,232,194,.15);color:#8ff0d6}.nss-ch.no{background:rgba(239,68,68,.14);color:#fca5a5}.nss-ch.nt{background:rgba(251,191,36,.14);color:#fcd34d}.nss-lr .hs{margin-top:4px;font-size:12px;color:#8fa9a2;font-style:italic}' +
      '.nss-nb{display:flex;gap:8px}.nss-nb .nss-in{margin:0;flex:1}.nss-nb .nss-btn{width:auto;padding:12px 16px;font-size:13.5px}' +
      '#chatToggle.nss-ping{animation:nssPing 1.3s ease-in-out infinite}@keyframes nssPing{0%,100%{box-shadow:0 0 0 0 rgba(98,232,194,.7)}60%{box-shadow:0 0 0 14px rgba(98,232,194,0)}}' +
      '.ncd-bb.nss-bh{display:inline-flex;align-items:center;gap:6px}.ncd-bb.nss-bh svg{width:15px;height:15px}' +
      '@keyframes nssFadeOut{to{opacity:0}}@keyframes nssPopOut{to{opacity:0;transform:translateY(14px) scale(.97)}}@keyframes nssRise{to{opacity:0;transform:translate(-50%,-14px)}}@keyframes nssUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}' +
      /* light theme: card, bar, dialogs */
      'html[data-theme="light"] .nss-ov{background:rgba(226,238,235,.72);color:#12302a}html[data-theme="light"] .nss-card{background:linear-gradient(180deg,#ffffff,#f1f8f6);border-color:rgba(15,159,100,.28);box-shadow:0 40px 90px -34px rgba(16,60,50,.45),0 0 0 1px rgba(255,255,255,.8) inset}html[data-theme="light"] .nss-card:before{background:radial-gradient(120% 100% at 50% -10%,rgba(69,207,168,.28),transparent 70%)}' +
      'html[data-theme="light"] .nss-top .nm{color:#1d4a40}html[data-theme="light"] .nss-top .nm i{color:#0f9f64}html[data-theme="light"] .nss-sec{color:#0b7a55;background:rgba(15,159,100,.1);border-color:rgba(15,159,100,.3)}html[data-theme="light"] .nss-hero .ic{background:linear-gradient(145deg,#e4f8f1,#cfeee4);color:#0b7a55;border-color:rgba(15,159,100,.45)}html[data-theme="light"] .nss-hero:before,html[data-theme="light"] .nss-hero:after{border-color:rgba(15,159,100,.35)}' +
      'html[data-theme="light"] .nss-h,html[data-theme="light"] .nss-dlg h3,html[data-theme="light"] .nss-log h3{color:#0e2a24}html[data-theme="light"] .nss-reason,html[data-theme="light"] .nss-dlg p{color:#4d6f67}html[data-theme="light"] .nss-reason b{color:#12302a}html[data-theme="light"] .nss-pt{background:#fff;border-color:rgba(15,80,60,.12)}html[data-theme="light"] .nss-pt .pi{background:rgba(15,159,100,.12);color:#0b7a55}html[data-theme="light"] .nss-pt b{color:#12302a}html[data-theme="light"] .nss-pt span{color:#58766e}' +
      'html[data-theme="light"] .nss-warn{background:#fff6dc;border-color:rgba(217,150,0,.45)}html[data-theme="light"] .nss-warn svg{color:#c27a00}html[data-theme="light"] .nss-warn b{color:#8a5600}html[data-theme="light"] .nss-warn span{color:#5d4a1f}html[data-theme="light"] .nss-btn.ghost{background:#eef5f3;color:#2d5148;border-color:rgba(15,80,60,.18)}html[data-theme="light"] .nss-btn.ghost:hover{background:#e1eeea}html[data-theme="light"] .nss-in{background:#fff;border-color:rgba(15,80,60,.22);color:#12302a}' +
      'html[data-theme="light"] .nss-bar{background:rgba(255,255,255,.97);color:#12302a;border-color:rgba(229,72,77,.55);box-shadow:0 18px 40px -16px rgba(16,60,50,.45),0 0 0 4px rgba(229,72,77,.1)}html[data-theme="light"] .nss-bar.conn{border-color:rgba(217,150,0,.55)}html[data-theme="light"] .nss-bar .tm{background:#eef5f3;color:#1d4a40}html[data-theme="light"] .nss-bar .tx small{color:#b36b00}html[data-theme="light"] .nss-bar .sw{background:#e8f2ef!important;color:#1d4a40!important}html[data-theme="light"] .nss-bar .sw:hover{background:#d9eae5!important}' +
      'html[data-theme="light"] .nss-hint,html[data-theme="light"] .nss-toast{background:#fff;color:#12302a;border-color:rgba(15,159,100,.4);box-shadow:0 22px 50px -22px rgba(16,60,50,.5)}html[data-theme="light"] .nss-hint b{color:#0b7a55}html[data-theme="light"] .nss-note{background:#e9f8f2;border-color:rgba(15,159,100,.3);color:#1d4a40}html[data-theme="light"] .nss-note.done{background:#f1f5f4;border-color:rgba(15,80,60,.12);color:#58766e}' +
      'html[data-theme="light"] .nss-seg{background:#eef5f3;border-color:rgba(15,80,60,.14)}html[data-theme="light"] .nss-seg button{color:#4d6f67}html[data-theme="light"] .nss-seg button.on{background:#fff;color:#0b7a55;box-shadow:0 2px 6px rgba(16,60,50,.12)}html[data-theme="light"] .nss-sel{background:#fff;color:#12302a;border-color:rgba(15,80,60,.2)}html[data-theme="light"] .nss-lr{background:#fff;border-color:rgba(15,80,60,.12)}html[data-theme="light"] .nss-lr .ag{color:#12302a}html[data-theme="light"] .nss-lr .sub{color:#4d6f67}html[data-theme="light"] .nss-lr .tm2,html[data-theme="light"] .nss-lr .cl2,html[data-theme="light"] .nss-lr .hs{color:#6b867e}html[data-theme="light"] .nss-ch{background:#eef5f3;color:#2d5148}html[data-theme="light"] .nss-ch.ok{background:rgba(15,159,100,.14);color:#0b7a55}html[data-theme="light"] .nss-ch.no{background:rgba(229,72,77,.12);color:#c0292e}html[data-theme="light"] .nss-ch.nt{background:rgba(217,150,0,.15);color:#8a5600}' +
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

  /* ---------- device capabilities (ss/caps) ---------- */
  function capsNow() {
    var ua = navigator.userAgent || '';
    if (window.NordicAndroid || /NordicCryptoApp/i.test(ua)) return { platform: 'android-app', canShare: true };
    var ios = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios) return { platform: 'ios-browser', canShare: false, reason: 'ios' };
    if (/Android/i.test(ua)) return { platform: 'android-browser', canShare: false, reason: 'use-android-app' };
    if (isMobile()) return { platform: 'mobile-browser', canShare: false, reason: 'mobile' };
    return { platform: 'web-desktop', canShare: !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia), reason: navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia ? '' : 'browser' };
  }
  var capsSentFor = '';
  function postCaps() {
    var em = cEmail(); if (!token() || isAdmin() || !em || capsSentFor === em) return;
    capsSentFor = em;
    fetch(WORKER + '?action=ssCaps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), email: em, caps: capsNow() }) }).catch(function () { capsSentFor = ''; });
  }

  var kitP = null;
  function kit() { return kitP || (kitP = import(KIT_URL)); }

  /* ============================================================
     CUSTOMER SIDE
     ============================================================ */
  var C = { t0: 0, tick: null, note: null, titleT: null, hintEl: null, client: null, after: 0, sid: null, timer: null, busy: false, surface: 'unknown', card: null, bar: null, polling: false, lastSid: '' };

  function cEmail() { return String(lsGet('user_email') || '').trim().toLowerCase(); }
  function cPoll() {
    clearTimeout(C.timer);
    var active = C.client && ['requested', 'connecting', 'sharing'].indexOf(C.client.state) > -1;
    var delay = active ? 650 : (document.visibilityState === 'visible' ? 3000 : 6000);
    if (C.busy) { C.timer = setTimeout(cPoll, delay); return; }
    if (!token() || isAdmin() || window.adminViewingEmail) { C.timer = setTimeout(cPoll, 6000); return; }
    postCaps();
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
    if (window.NordicAndroid && typeof window.NordicAndroid.start === 'function') {
      /* Android app: the native module does the WebRTC part and polls by itself; this page only shows the cards. */
      if (m.type === 'ss/request') return nRequest(m);
      if ((m.type === 'ss/cancel' || m.type === 'ss/stop') && C.client && C.client.native && m.sid === C.sid) return C.client.handleSignal(m);
      return null;
    }
    if (m.type === 'ss/hint') { if (C.client && m.sid === C.sid && C.client.state === 'sharing') cHint(m.text); return null; }
    if (m.type === 'ss/shot') { if (C.client && m.sid === C.sid && C.client.state === 'sharing') toast(T('shotToast')); return null; }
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
  /* ---------- Android app (native screen share) ---------- */
  function nRequest(m) {
    if (C.client && ['connecting', 'sharing'].indexOf(C.client.state) > -1) { makeChannel(cEmail, function () { }).send({ type: 'ss/busy', sid: m.sid }); return null; }
    C.sid = m.sid; C.client = makeNativeClient(m.sid);
    var info = { sid: m.sid, agentName: m.agentName || '', reason: m.reason || '', supported: true };
    cShowCard(info); cAlert(info);
    return null;
  }
  function makeNativeClient(sid) {
    var o = { state: 'requested', native: true, _res: null };
    o.handleSignal = function (m) {
      if ((m.type === 'ss/cancel' || m.type === 'ss/stop') && m.sid === sid) {
        try { window.NordicAndroid.stop(); } catch (e) { }
        if (o.state !== 'ended') { o.state = 'ended'; cState('ended'); }
      }
      return null;
    };
    o.accept = function () {
      return getIce().then(function (ice) {
        return new Promise(function (res) {
          o._res = res; setTimeout(function () { if (o._res) { o._res(false); o._res = null; } }, 90000);
          try { window.NordicAndroid.start(JSON.stringify({ worker: WORKER, token: token(), email: cEmail(), sid: sid, ice: ice, maxMin: 30 })); } catch (e) { res(false); }
        });
      });
    };
    o.decline = function () { o.state = 'idle'; makeChannel(cEmail, function () { }).send({ type: 'ss/decline', sid: sid }); };
    o.stop = function () { try { window.NordicAndroid.stop(); } catch (e) { } };
    o.switchSource = function () { return Promise.resolve(false); };
    return o;
  }
  window.NordicAndroidEvent = function (raw) {
    var ev; try { ev = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return; }
    var c = C.client; if (!ev || !c || !c.native) return;
    function settle(v) { if (c._res) { c._res(v); c._res = null; } }
    if (ev.type === 'state') {
      if (ev.state === 'connecting') { c.state = 'connecting'; C.surface = 'monitor'; settle(true); cState('connecting'); }
      else if (ev.state === 'sharing') { c.state = 'sharing'; cState('sharing'); }
      else if (ev.state === 'cancelled') { settle(false); }
      else if (ev.state === 'busy') { settle(false); toast(T('failT'), true); }
      else if (ev.state === 'ended') { if (c.state !== 'ended') { c.state = 'ended'; cState('ended'); } }
    } else if (ev.type === 'hint') { if (c.state === 'sharing' || c.state === 'connecting') cHint(ev.text); }
    else if (ev.type === 'shot') { toast(T('shotToast')); }
    else if (ev.type === 'error') { settle(false); toast(T('failT'), true); }
  };
  function makeClient(K, ice) {
    var ch = makeChannel(cEmail, function () { });
    return K.createScreenShareClient({
      iceServers: ice,
      sendSignal: ch.send,
      onRequest: function (info) { cShowCard(info); cAlert(info); },
      onStateChange: cState,
      onSurfaceChange: function (s) { C.surface = s; cBar(); },
      onError: function (e) { if (e && e.message === 'ice-failed') toast(T('failT'), true); }
    });
  }
  function cState(s) {
    if (s === 'sharing' && !C.t0) C.t0 = Date.now();
    if (s === 'connecting' || s === 'sharing') { cCloseCard(); cBar(); cNoteSet('go'); }
    else if (s === 'ended') { var wasReq = !!C.card; cCloseCard(); cBar(); cNoteSet(C.t0 ? 'done' : 'cancel'); toast(wasReq ? T('cancelledT') : T('endedT')); cAlertOff(); C.t0 = 0; cHintOff(); }
    else if (s === 'idle') { cCloseCard(); cBar(); cAlertOff(); C.t0 = 0; cHintOff(); }
  }
  function cCloseCard() { if (C.card) { var c = C.card; C.card = null; rm(c); } }
  /* attention: sound, vibration, tab title, note inside the chat */
  function cAlert(info) {
    sound(); cNoteSet('req', info);
    try { var base = document.title.replace(/^\(!\) /, ''); clearInterval(C.titleT); var on = false; C.titleT = setInterval(function () { on = !on; document.title = on ? '(!) ' + T('titleReq') : base; }, 1100); C.titleBase = base; } catch (e) { }
    try { var tg = document.getElementById('chatToggle'); if (tg) tg.classList.add('nss-ping'); } catch (e) { }
  }
  function cAlertOff() { clearInterval(C.titleT); C.titleT = null; try { if (C.titleBase != null) document.title = C.titleBase; } catch (e) { } try { var tg = document.getElementById('chatToggle'); if (tg) tg.classList.remove('nss-ping'); } catch (e) { } }
  function cNoteSet(kind, info) {
    var host = document.getElementById('chatMessages'); if (!host) return;
    if (kind === 'req') {
      if (C.note && C.note.parentNode) C.note.remove();
      var n = document.createElement('div'); n.className = 'nss-note'; n.innerHTML = LOGO + '<div class="t">' + esc(T('chatNote')) + '</div><button type="button">' + esc(T('chatNoteBtn')) + '</button>';
      n.querySelector('button').addEventListener('click', function () { if (!C.card && C.client && C.client.state === 'requested' && window._nssLastInfo) cShowCard(window._nssLastInfo); });
      window._nssLastInfo = info; host.appendChild(n); C.note = n; try { host.scrollTop = host.scrollHeight; } catch (e) { }
      return;
    }
    if (!C.note) return;
    var t = kind === 'go' ? null : (kind === 'done' ? T('chatNoteDone') : kind === 'decl' ? T('chatNoteDecl') : T('cancelledT'));
    if (t) { C.note.className = 'nss-note done'; C.note.innerHTML = LOGO + '<div class="t">' + esc(t) + '</div>'; }
    else { C.note.className = 'nss-note done'; C.note.innerHTML = LOGO + '<div class="t">' + esc(T('sharing')) + '</div>'; }
    if (kind !== 'go') C.note = null;
  }
  function cHintOff() { if (C.hintEl) { var h = C.hintEl; C.hintEl = null; rm(h); } }
  function cHint(text) {
    css(); cHintOff(); if (!text) return;
    var h = document.createElement('div'); h.className = 'nss-hint'; h.setAttribute('role', 'status');
    h.innerHTML = LOGO + '<div style="min-width:0"><b>' + esc(T('hintFrom')) + '</b><span>' + esc(text) + '</span></div><button type="button">' + esc(T('ok')) + '</button>';
    h.querySelector('button').addEventListener('click', cHintOff);
    document.body.appendChild(h); C.hintEl = h; chime(); buzz([120]);
    setTimeout(function () { if (C.hintEl === h) cHintOff(); }, 25000);
  }
  function cShowCard(info) {
    css(); cCloseCard();
    var ov = document.createElement('div'); ov.className = 'nss-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    var name = String(info.agentName || '').trim();
    var generic = !name || /^(admin|administrator|root|support|agent|staff|user)\b/i.test(name) || name.indexOf('@') > -1;
    var head = '<div class="nss-top">' + LOGO + '<div class="nm">Nordic Crypto <i>·</i> ' + esc(T('brandSub')) + '</div><div class="nss-sec">' + IC.shield + esc(T('secure')) + '</div></div>';
    if (!info.supported) {
      var mobile = false; try { mobile = window.NordicShare && window.NordicShare._mobile(); } catch (e) { } var pk = ''; try { var cp = capsNow().platform; pk = cp.indexOf('ios') === 0 ? 'ios' : cp.indexOf('android') === 0 ? 'and' : ''; } catch (e) { }
      ov.innerHTML = '<div class="nss-card">' + head + '<div class="nss-body"><div class="nss-hero"><div class="ic" style="color:#fca5a5;border-color:rgba(239,68,68,.4)">' + IC.hand + '</div></div><div class="nss-h">' + esc(T('unsT')) + '</div><p class="nss-reason">' + esc(T(pk === 'ios' ? 'unsIos' : pk === 'and' ? 'unsAndroid' : (mobile ? 'unsMobile' : 'unsBrowser'))) + '</p><div class="nss-acts">' + (pk === 'and' ? '<a class="nss-btn pri" href="/android.html" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center">' + esc(T('getApp')) + '</a>' : '') + '<button type="button" class="nss-btn' + (pk === 'and' ? '' : ' pri') + '" data-a="ok">' + esc(T('ok')) + '</button></div></div></div>';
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
      '<div class="nss-warn">' + IC.warn + '<div><b>' + esc(T('warnT')) + '</b><span>' + esc(T('warn')) + ' ' + esc(T('warnSeed')) + '</span></div></div>' +
      '<div class="nss-acts"><button type="button" class="nss-btn pri" data-a="go">' + IC.monitor + esc(T('share')) + '</button><button type="button" class="nss-btn ghost" data-a="no">' + esc(T('decline')) + '</button></div></div></div>';
    document.body.appendChild(ov); C.card = ov;
    ov.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]'); if (!b || !C.client) return;
      if (b.getAttribute('data-a') === 'go') {
        /* must run straight from the click */
        b.disabled = true;
        C.client.accept().then(function (ok) { if (!ok && C.card) { var g = C.card.querySelector('[data-a="go"]'); if (g) g.disabled = false; } });
      } else if (b.getAttribute('data-a') === 'no') { C.client.decline(); cCloseCard(); cNoteSet('decl'); cAlertOff(); }
    });
  }
  function cBar() {
    css();
    var st = C.client ? C.client.state : 'idle';
    var show = st === 'connecting' || st === 'sharing';
    if (!show) { if (C.bar) { var o = C.bar; C.bar = null; clearInterval(C.tick); C.tick = null; rm(o); } return; }
    if (!C.bar) {
      var el = document.createElement('div'); el.className = 'nss-bar'; el.setAttribute('role', 'status');
      el.innerHTML = '<span class="nss-dot"></span><div class="tx"><span class="m"></span><small></small></div><span class="tm">00:00</span><div class="bt"><button type="button" class="sw" data-a="sw">' + IC.monitor + '<span class="swt"></span></button><button type="button" class="st" data-a="stop">' + IC.stop + '<span class="stt"></span></button></div>';
      el.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-a]'); if (!b || !C.client) return;
        if (b.getAttribute('data-a') === 'stop') C.client.stop();
        if (b.getAttribute('data-a') === 'sw') C.client.switchSource();
      });
      document.body.appendChild(el); C.bar = el;
      clearInterval(C.tick); C.tick = setInterval(function () { if (C.bar && C.t0) C.bar.querySelector('.tm').textContent = fmtT(Date.now() - C.t0); }, 1000);
    }
    var conn = st === 'connecting';
    var partial = !conn && C.surface && C.surface !== 'monitor' && C.surface !== 'unknown';
    var warn = partial ? (C.surface === 'browser' ? T('onlyTab') : T('onlyWin')) : '';
    var b = C.bar; b.classList.toggle('conn', conn);
    b.querySelector('.m').textContent = conn ? T('connecting') : T('sharing');
    var sm = b.querySelector('small'); sm.textContent = warn; sm.style.display = warn ? '' : 'none';
    var sw = b.querySelector('.sw'); sw.style.display = partial ? '' : 'none'; b.querySelector('.swt').textContent = T('entire');
    b.querySelector('.stt').textContent = T('stop');
    b.querySelector('.tm').style.display = conn ? 'none' : '';
  }

  /* ============================================================
     AGENT SIDE
     ============================================================ */
  var A = { ch: null, t0: 0, tm: null, qt: null, lastKey: '', hb: null, prev: null, agent: null, email: '', after: 0, timer: null, busy: false, ov: null, st: 'idle', detail: '', surface: 'unknown', sid: null, video: null };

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
    function close() { A.ov = null; rm(ov); }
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
      A.email = email; A.after = 0; A.surface = 'unknown'; A.detail = ''; A.t0 = 0; A.lastKey = ''; A.prev = null;
      var ch = makeChannel(function () { return A.email; }, function (err, msg) {
        if (!err) return;
        toast(err, true);
        if (msg && (msg.type === 'ss/hint' || msg.type === 'ss/shot')) return;
        if (A.agent) { try { A.agent.cancel(); } catch (e) { } }
        aClose(false);
      });
      A.ch = ch;
      var nm = lsGet('user_name') || 'Support';
      A.agent = K.createScreenShareAgent({
        iceServers: a[1], sendSignal: ch.send, agentName: nm,
        onStream: function (stream) { aVideo(stream); },
        onStateChange: function (s, d) { A.st = s; A.detail = d || ''; if (s === 'viewing' && !A.t0) { A.t0 = Date.now(); aLoops(); } aRender(); if (s === 'requesting' || s === 'connecting') { clearTimeout(A.timer); aPoll(); } },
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
    ov.innerHTML = '<div class="nss-agh">' + LOGO + '<div class="tt"><b>Nordic Crypto · ' + esc(T('brandSub')) + '</b><span class="cl"></span></div><span class="sp"></span><span class="nss-pill st"></span><span class="nss-pill tm" style="display:none">00:00</span><span class="nss-pill q l0" style="display:none"><span class="nss-q"><i></i><i></i><i></i></span><b class="qt" style="font-weight:800"></b></span><span class="nss-pill vo">' + IC.eye + esc(T('viewOnly')) + '</span><span class="nss-pill sf" style="display:none"></span>' +
      '<button type="button" class="nss-ib hb" data-a="hint" style="display:none" title="' + esc(T('agHint')) + '">' + IC.msg + '<span>' + esc(T('agHint')) + '</span></button>' +
      '<button type="button" class="nss-ib sh" data-a="shot" style="display:none" title="' + esc(T('agShot')) + '">' + IC.cam + '<span>' + esc(T('agShot')) + '</span></button>' +
      '<button type="button" class="nss-ib fs" data-a="fs" style="display:none">' + IC.full + '<span>' + esc(T('full')) + '</span></button>' +
      '<button type="button" class="nss-ib red" data-a="stop">' + IC.stop + '<span>' + esc(T('agStop')) + '</span></button></div>' +
      '<div class="nss-stage"><video autoplay playsinline muted></video><div class="nss-msg"></div></div>';
    document.body.appendChild(ov); A.ov = ov; A.video = ov.querySelector('video');
    ov.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'stop' || a === 'close') aClose(true);
      else if (a === 'fs') { var el = ov.querySelector('.nss-stage'); try { (el.requestFullscreen || el.webkitRequestFullscreen).call(el); } catch (x) { } }
      else if (a === 'again') { var em = A.email; aClose(false); setTimeout(function () { aOpenDialog(em); }, 260); }
      else if (a === 'shot') aShot();
      else if (a === 'hint') aHintBox();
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
    ['.hb', '.sh', '.nss-pill.tm', '.nss-pill.q'].forEach(function (q) { var x = ov.querySelector(q); if (x) x.style.display = live ? '' : 'none'; });
    if (!live) aHintBoxOff();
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
    var key = st + '|' + A.detail + '|' + c;
    if ((html || !live) && key !== A.lastKey) { msg.innerHTML = html; A.lastKey = key; }
  }
  function aLoops() {
    clearInterval(A.tm); clearInterval(A.qt);
    A.tm = setInterval(function () { var x = A.ov && A.ov.querySelector('.nss-pill.tm'); if (x && A.t0) x.textContent = fmtT(Date.now() - A.t0); }, 1000);
    A.qt = setInterval(aQuality, 2000); aQuality();
  }
  function aQuality() {
    var pc = null; for (var i = PCS.length - 1; i >= 0; i--) { if (PCS[i].connectionState !== 'closed' && PCS[i].signalingState !== 'closed') { pc = PCS[i]; break; } }
    if (!pc || !A.ov) return;
    pc.getStats().then(function (rep) {
      var rx = 0, lost = 0, rtt = 0;
      rep.forEach(function (r) {
        if (r.type === 'inbound-rtp' && (r.kind === 'video' || r.mediaType === 'video')) { rx = r.packetsReceived || 0; lost = r.packetsLost || 0; }
        if (r.type === 'candidate-pair' && (r.nominated || r.state === 'succeeded') && r.currentRoundTripTime) rtt = Math.max(rtt, r.currentRoundTripTime * 1000);
      });
      var prev = A.prev; A.prev = { rx: rx, lost: lost, t: Date.now() };
      var lvl = 3;
      if (prev) {
        var dr = rx - prev.rx, dl = Math.max(0, lost - prev.lost), ratio = (dr + dl) ? dl / (dr + dl) : 0;
        if (dr <= 0 && Date.now() - prev.t > 1500) { lvl = 0; if (A.video && A.video.readyState >= 2 && !A.video.paused) lvl = 1; }
        else if (ratio > 0.06 || rtt > 450) lvl = 1;
        else if (ratio > 0.015 || rtt > 220) lvl = 2;
      }
      var q = A.ov && A.ov.querySelector('.nss-pill.q'); if (!q) return;
      q.className = 'nss-pill q l' + lvl; q.style.display = A.st === 'viewing' ? '' : 'none';
      var tx = lvl === 3 ? T('qGood') : lvl === 2 ? T('qFair') : lvl === 1 ? T('qPoor') : T('qNone');
      q.querySelector('.qt').textContent = tx; q.title = rtt ? Math.round(rtt) + ' ms' : '';
    }).catch(function () { });
  }
  function aShot() {
    var v = A.video; if (!v || !v.videoWidth || A.st !== 'viewing') return;
    try {
      var cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight;
      cv.getContext('2d').drawImage(v, 0, 0, cv.width, cv.height);
      cv.toBlob(function (bl) {
        if (!bl) return;
        var a = document.createElement('a'), d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; };
        a.href = URL.createObjectURL(bl);
        a.download = 'NordicCrypto-screen-' + String(A.email).split('@')[0].replace(/[^A-Za-z0-9_-]/g, '') + '-' + d.getFullYear() + z(d.getMonth() + 1) + z(d.getDate()) + '-' + z(d.getHours()) + z(d.getMinutes()) + z(d.getSeconds()) + '.png';
        document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        if (A.ch) A.ch.send({ type: 'ss/shot', sid: A.sid });
        toast(T('agShotDone'));
        var f = A.ov && A.ov.querySelector('.nss-stage'); if (f) { var fl = document.createElement('div'); fl.style.cssText = 'position:absolute;inset:0;background:#fff;opacity:.55;z-index:4;pointer-events:none;transition:opacity .35s'; f.appendChild(fl); requestAnimationFrame(function () { fl.style.opacity = '0'; }); setTimeout(function () { fl.remove(); }, 450); }
      }, 'image/png');
    } catch (e) { toast(T('failT'), true); }
  }
  function aHintBoxOff() { if (A.hb) { var h = A.hb; A.hb = null; rm(h); } }
  function aHintBox() {
    if (A.hb) return aHintBoxOff();
    var stage = A.ov && A.ov.querySelector('.nss-stage'); if (!stage) return;
    var h = document.createElement('div'); h.className = 'nss-hb';
    h.innerHTML = '<div class="chips"><button type="button" class="chip">' + esc(T('hq1')) + '</button><button type="button" class="chip">' + esc(T('hq2')) + '</button><button type="button" class="chip">' + esc(T('hq3')) + '</button></div><div class="r"><input class="nss-in" maxlength="200" placeholder="' + esc(T('agHintPh')) + '" aria-label="' + esc(T('agHint')) + '"><button type="button" class="nss-btn pri">' + esc(T('agHintSend')) + '</button></div>';
    stage.appendChild(h); A.hb = h;
    var inp = h.querySelector('.nss-in'); setTimeout(function () { try { inp.focus(); } catch (e) { } }, 40);
    function send(t) { t = String(t || '').trim(); if (!t || !A.ch) return; A.ch.send({ type: 'ss/hint', sid: A.sid, text: t }); toast(T('agHintSent')); inp.value = ''; aHintBoxOff(); }
    h.addEventListener('click', function (e) { var c = e.target.closest && e.target.closest('.chip'); if (c) return send(c.textContent); if (e.target.closest && e.target.closest('.nss-btn')) send(inp.value); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(inp.value); if (e.key === 'Escape') { e.stopPropagation(); aHintBoxOff(); } });
  }
  function aClose(stopIt) {
    try { if (A.agent && stopIt !== false) { if (A.st === 'requesting') A.agent.cancel(); else A.agent.stop(); } } catch (e) { }
    clearTimeout(A.timer); clearInterval(A.tm); clearInterval(A.qt); A.hb = null; A.t0 = 0; A.ch = null;
    var vid = A.video;
    if (A.ov) { var o = A.ov; A.ov = null; rm(o, function () { if (vid) { try { vid.srcObject = null; } catch (e) { } } }); }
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
  /* ---------- agent: customer device badge + disabled button ---------- */
  var capsCache = {}, capsBusy = {};
  function capsInfo(c) {
    if (!c) return null;
    var p = c.platform;
    if (c.canShare) return { cls: 'ok', t: T(p === 'android-app' ? 'bApp' : 'bDesk'), off: '' };
    if (p === 'ios-browser' || p === 'ios-app') return { cls: 'no', t: T('bIos'), off: T('tipIos') };
    if (p === 'android-browser') return { cls: 'wa', t: T('bAndB'), off: T('tipAndB') };
    if (p === 'mobile-browser') return { cls: 'no', t: T('bMob'), off: T('tipNo') };
    return { cls: 'no', t: T('bBrw'), off: T('tipNo') };
  }
  function badgeCss() {
    if (document.getElementById('nss-badge-css')) return;
    var st = document.createElement('style'); st.id = 'nss-badge-css';
    st.textContent = '.nss-badge{display:inline-flex;align-items:center;gap:6px;margin-left:8px;padding:4px 10px;border-radius:99px;font:600 11.5px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;white-space:nowrap;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:inherit;vertical-align:middle}.nss-badge:before{content:"";width:7px;height:7px;border-radius:50%;background:#94a3b8}.nss-badge.ok:before{background:#34d399}.nss-badge.wa:before{background:#fbbf24}.nss-badge.no:before{background:#f87171}.nss-bb.nss-off{opacity:.5;cursor:not-allowed}';
    document.head.appendChild(st);
  }
  function refreshBadge(bar) {
    var b = bar.querySelector('.nss-bb'); if (!b) return;
    var em = staffEmailFor(bar); if (!em) return;
    badgeCss();
    var bd = bar.querySelector('.nss-badge');
    if (!bd) { bd = document.createElement('span'); bd.className = 'nss-badge'; b.insertAdjacentElement('afterend', bd); }
    var ce = capsCache[em];
    if ((!ce || Date.now() - ce.t > 60000) && !capsBusy[em]) {
      capsBusy[em] = 1;
      fetch(WORKER + '?action=ssCaps', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), email: em }) })
        .then(function (r) { return r.json(); }).then(function (d) { capsCache[em] = { t: Date.now(), caps: d && d.ok ? d.caps : null }; })
        .catch(function () { capsCache[em] = { t: Date.now(), caps: null }; }).then(function () { capsBusy[em] = 0; });
    }
    var info = ce ? capsInfo(ce.caps) : null;
    if (!info) { bd.style.display = 'none'; b.classList.remove('nss-off'); b.removeAttribute('data-off'); b.title = T('agBtnTip'); return; }
    bd.style.display = ''; bd.className = 'nss-badge ' + info.cls; bd.textContent = info.t;
    if (info.off) { b.classList.add('nss-off'); b.setAttribute('data-off', info.off); b.title = info.off; }
    else { b.classList.remove('nss-off'); b.removeAttribute('data-off'); b.title = T('agBtnTip'); }
  }
  function mountButtons() {
    if (!isAdmin()) return;
    [].forEach.call(document.querySelectorAll('.ncd-staff .ncd-bar'), function (bar) {
      if (bar.querySelector('.nss-bb')) { refreshBadge(bar); return; }
      css();
      var hb = document.createElement('button'); hb.type = 'button'; hb.className = 'ncd-bb nss-bh'; hb.setAttribute('data-nsh', '1'); hb.title = T('histT');
      hb.innerHTML = IC.log + '<span>' + esc(T('hist')) + '</span>';
      bar.appendChild(hb);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ncd-bb nss-bb'; b.setAttribute('data-nss', '1'); b.title = T('agBtnTip');
      b.innerHTML = IC.monitor + '<span>' + esc(T('agBtn')) + '</span>';
      bar.appendChild(b); refreshBadge(bar);
    });
  }
  document.addEventListener('click', function (e) {
    var h = e.target.closest && e.target.closest('[data-nsh]');
    if (h) { e.preventDefault(); e.stopPropagation(); openLog(staffEmailFor(h)); return; }
    var b = e.target.closest && e.target.closest('[data-nss]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    if (b.getAttribute('data-off')) { toast(b.getAttribute('data-off'), true); return; }
    var em = staffEmailFor(b);
    if (!em) { toast(T('noClient'), true); return; }
    if (A.ov || A.agent) return;
    aOpenDialog(em);
  }, true);


  /* ---------- log / history (admins and agents) ---------- */
  var LOGO_OPEN = null;
  function outcomeOf(evs) {
    var has = function (x) { return evs.some(function (e) { return e.event === x; }); };
    var end = evs.filter(function (e) { return e.event === 'ended'; })[0];
    if (has('accepted')) return end && end.durationMs ? { k: 'ok', t: T('oShared', { d: fmtT(end.durationMs) }) } : { k: 'ok', t: T('oShared', { d: '…' }) };
    if (has('declined')) return { k: 'no', t: T('oDecl') };
    if (has('unsupported')) return { k: 'no', t: T('oUns') };
    if (has('busy')) return { k: 'no', t: T('oBusy') };
    if (has('cancelled')) return { k: 'nt', t: T('oCanc') };
    return { k: '', t: T('oReq') };
  }
  function openLog(email) {
    css(); if (LOGO_OPEN) return;
    var scope = email ? 'this' : 'all', agentF = '', entries = [];
    var ov = document.createElement('div'); ov.className = 'nss-ov'; LOGO_OPEN = ov;
    ov.innerHTML = '<div class="nss-card nss-log"><div class="nss-top">' + LOGO + '<div class="nm">Nordic Crypto <i>·</i> ' + esc(T('brandSub')) + '</div><button type="button" class="nss-ib" data-a="x" style="margin-left:auto;padding:7px 10px">' + IC.x + '</button></div><div class="nss-body"><h3>' + esc(T('histT')) + '</h3><div class="nss-lt"></div><div class="nss-ll"></div><div class="nss-nb"></div></div></div>';
    document.body.appendChild(ov);
    function close() { LOGO_OPEN = null; rm(ov); document.removeEventListener('keydown', kd); }
    function kd(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', kd);
    ov.addEventListener('click', function (e) { if (e.target === ov || (e.target.closest && e.target.closest('[data-a="x"]'))) close(); });
    var lt = ov.querySelector('.nss-lt'), ll = ov.querySelector('.nss-ll'), nb = ov.querySelector('.nss-nb');
    function load() {
      ll.innerHTML = '';
      fetch(WORKER + '?action=ssAudit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), email: scope === 'this' ? email : '', agent: agentF }) })
        .then(function (r) { return r.json(); }).then(function (d) { entries = (d && d.ok && d.entries) || []; draw(); }).catch(function () { entries = []; draw(); });
    }
    function head() {
      var agents = {}; entries.forEach(function (e) { if (e.agent) agents[e.agent] = e.agentName || e.agent; });
      var h = '';
      if (email) h += '<span class="nss-seg"><button type="button" data-s="this" class="' + (scope === 'this' ? 'on' : '') + '">' + esc(T('histThis')) + '</button><button type="button" data-s="all" class="' + (scope === 'all' ? 'on' : '') + '">' + esc(T('histAll')) + '</button></span>';
      var keys = Object.keys(agents);
      if (keys.length > 1 || agentF) { h += '<select class="nss-sel" data-ag><option value="">' + esc(T('histAgents')) + '</option>' + keys.map(function (k) { return '<option value="' + esc(k) + '"' + (k === agentF ? ' selected' : '') + '>' + esc(agents[k]) + ' · ' + esc(k) + '</option>'; }).join('') + '</select>'; }
      lt.innerHTML = h;
    }
    function draw() {
      head();
      var groups = {}, rows = [];
      entries.forEach(function (e) { if (e.event === 'note') { rows.push({ ts: e.ts, note: e }); return; } var k = e.sid || ('x' + e.ts); (groups[k] = groups[k] || []).push(e); });
      Object.keys(groups).forEach(function (k) { var g = groups[k].sort(function (a, b) { return a.ts - b.ts; }); rows.push({ ts: g[0].ts, g: g }); });
      rows.sort(function (a, b) { return b.ts - a.ts; });
      if (!rows.length) { ll.innerHTML = '<div class="nss-lr"><div class="sub">' + esc(T('histNone')) + '</div></div>'; }
      else ll.innerHTML = rows.map(function (r) {
        var when = new Date(r.ts).toLocaleString();
        if (r.note) { var n = r.note; return '<div class="nss-lr"><div class="h"><span class="nss-ch nt">' + esc(T('oNote')) + '</span><span class="tm2">' + esc(when) + '</span><span class="ag">' + esc(T('oBy')) + ' ' + esc(n.agentName || n.agent || '') + '</span>' + (scope === 'all' ? '<span class="cl2">' + esc(n.client || '') + '</span>' : '') + '</div><div class="sub">' + esc(n.text || '') + '</div></div>'; }
        var g = r.g, f = g[0], o = outcomeOf(g);
        var shots = g.filter(function (e) { return e.event === 'screenshot'; }).length, hints = g.filter(function (e) { return e.event === 'hint'; });
        var req = g.filter(function (e) { return e.event === 'requested'; })[0] || f;
        var bits = []; if (req.reason) bits.push(esc(req.reason)); if (shots) bits.push(esc(T('oShots')) + ': ' + shots); if (hints.length) bits.push(esc(T('oHints')) + ': ' + hints.length);
        return '<div class="nss-lr"><div class="h"><span class="nss-ch ' + o.k + '">' + esc(o.t) + '</span><span class="tm2">' + esc(when) + '</span><span class="ag">' + esc(T('oBy')) + ' ' + esc(req.agentName || req.agent || f.agent || '') + '</span>' + (scope === 'all' ? '<span class="cl2">' + esc(f.client || '') + '</span>' : '') + '</div>' +
          (bits.length ? '<div class="sub">' + bits.join(' · ') + '</div>' : '') + hints.map(function (h) { return '<div class="hs">“' + esc(h.text || '') + '”</div>'; }).join('') + '</div>';
      }).join('');
      nb.style.display = email && scope === 'this' ? '' : 'none';
    }
    nb.innerHTML = '<input class="nss-in" maxlength="400" placeholder="' + esc(T('histNote')) + '"><button type="button" class="nss-btn pri">' + esc(T('histSave')) + '</button>';
    nb.style.display = email ? '' : 'none';
    function saveNote() {
      var inp = nb.querySelector('.nss-in'), t = inp.value.trim(); if (!t || !email) return; inp.disabled = true;
      fetch(WORKER + '?action=ssNote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: token(), email: email, text: t }) })
        .then(function (r) { return r.json(); }).then(function (d) { inp.disabled = false; if (d && d.ok) { inp.value = ''; load(); } else toast((d && d.error) || T('failT'), true); }).catch(function () { inp.disabled = false; toast(T('failT'), true); });
    }
    nb.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.nss-btn')) saveNote(); });
    nb.addEventListener('keydown', function (e) { if (e.key === 'Enter') saveNote(); });
    lt.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-s]'); if (b) { scope = b.getAttribute('data-s'); load(); } });
    lt.addEventListener('change', function (e) { if (e.target.hasAttribute && e.target.hasAttribute('data-ag')) { agentF = e.target.value; load(); } });
    load();
  }

  function isMobile() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') || (navigator.userAgentData && navigator.userAgentData.mobile) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }

  window.NordicShare = { _mobile: isMobile, openLog: function (e) { if (isAdmin()) openLog(e ? String(e).toLowerCase() : ''); }, T: T, request: function (email) { if (isAdmin() && email) aOpenDialog(String(email).toLowerCase()); }, state: function () { return { client: C.client && C.client.state, agent: A.st }; } };

  setInterval(mountButtons, 700);
  css();
  setTimeout(cPoll, 2500);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { clearTimeout(C.timer); C.timer = setTimeout(cPoll, 200); } });
})();

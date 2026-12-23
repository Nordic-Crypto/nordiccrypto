/* NordicCrypto — newyear-pro.js v1
   • Holiday delay notice (default 23 Dec – 5 Jan): slim strip under the top bar, one-time details window, note in the withdraw window
     (window.NCDelay), note in the support chat. Dates and text are editable by the owner (holidayConfig: dn, dnFrom, dnTo, dnText).
   • "Midnight Gold" New Year: gold countdown chip to midnight, one-time greeting at midnight / first visit in the new year, link to the NC New Year gift.
   No continuous animation, no canvas, no images. Shadow DOM, safe to fail. */
(function () {
  'use strict';
  if (window.__ncNy) return; window.__ncNy = 1;
  var BASE = window.WORKER_LOGIN_URL || window.WORKER_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de', 'nl'];
  var CFG = { dn: true, dnFrom: '12-23', dnTo: '01-05', dnText: '', ny: true };
  function LS(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { } return null; }
  function tok() { try { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : LS('session_token'); } catch (e) { return LS('session_token'); } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lang() { try { var l = window.NCI18N && window.NCI18N.lang; return LG.indexOf(l) > -1 ? l : 'en'; } catch (e) { return 'en'; } }
  function light() { return document.documentElement.getAttribute('data-theme') === 'light'; }
  var D = {
    nT: 'Notice|Meddelelse|Tiedote|Aviso|Melding|Meddelande|Avis|Hinweis|Mededeling',
    pDep: 'Deposits|Indbetalinger|Talletukset|Depósitos|Innskudd|Insättningar|Dépôts|Einzahlungen|Stortingen',
    pEx: 'Exchange|Veksling|Vaihto|Cambio|Veksling|Växling|Échange|Umtausch|Wisselen',
    pWd: 'Withdrawals: slower|Hævninger: langsommere|Nostot: hitaammin|Retiradas: más lentas|Uttak: tregere|Uttag: långsammare|Retraits : plus lents|Auszahlungen: langsamer|Opnemen: trager',
    pSup: 'Support: up to 48 h|Support: op til 48 t|Tuki: jopa 48 t|Soporte: hasta 48 h|Support: opptil 48 t|Support: upp till 48 h|Support : jusqu\'à 48 h|Support: bis zu 48 Std.|Support: tot 48 u',
    dnT: 'Holiday schedule|Helligdagsplan|Juhlapyhien aikataulu|Horario festivo|Høytidsplan|Helgschema|Horaires des fêtes|Feiertagsplan|Feestdagenregeling',
    dnS: 'Withdrawals and support replies may take longer from {a} to {b}. Your funds are safe and every request will be processed.|Udbetalinger og svar fra support kan tage længere tid fra {a} til {b}. Dine penge er i sikkerhed, og alle anmodninger bliver behandlet.|Nostot ja tuen vastaukset voivat kestää tavallista kauemmin ajalla {a}–{b}. Varasi ovat turvassa ja jokainen pyyntö käsitellään.|Los retiros y las respuestas de soporte pueden tardar más del {a} al {b}. Tus fondos están seguros y se procesará cada solicitud.|Uttak og svar fra kundeservice kan ta lengre tid fra {a} til {b}. Pengene dine er trygge, og alle forespørsler blir behandlet.|Uttag och svar från supporten kan ta längre tid från {a} till {b}. Dina pengar är säkra och varje begäran kommer att behandlas.|Les retraits et les réponses du support peuvent prendre plus de temps du {a} au {b}. Vos fonds sont en sécurité et chaque demande sera traitée.|Auszahlungen und Support-Antworten können vom {a} bis {b} länger dauern. Ihr Guthaben ist sicher und jede Anfrage wird bearbeitet.|Opnames en antwoorden van support kunnen van {a} tot {b} langer duren. Je geld is veilig en elk verzoek wordt verwerkt.',
    wd: 'Between {a} and {b} withdrawals may take longer than usual. We will notify you when yours is sent.|Mellem {a} og {b} kan udbetalinger tage længere tid end normalt. Vi giver besked, når din er sendt.|Ajalla {a}–{b} nostot voivat kestää tavallista kauemmin. Ilmoitamme, kun nostosi on lähetetty.|Entre el {a} y el {b} los retiros pueden tardar más de lo habitual. Te avisaremos cuando se envíe el tuyo.|Mellom {a} og {b} kan uttak ta lengre tid enn vanlig. Vi gir beskjed når ditt er sendt.|Mellan {a} och {b} kan uttag ta längre tid än vanligt. Vi meddelar dig när ditt har skickats.|Entre le {a} et le {b}, les retraits peuvent prendre plus de temps. Nous vous préviendrons à l’envoi du vôtre.|Zwischen {a} und {b} können Auszahlungen länger dauern als üblich. Wir informieren Sie, sobald Ihre versendet ist.|Tussen {a} en {b} kunnen opnames langer duren dan normaal. We laten het weten zodra de jouwe is verzonden.',
    chat: 'Replies may take up to 48 hours between {a} and {b}. Please send all details in one message.|Svar kan tage op til 48 timer mellem {a} og {b}. Send gerne alle oplysninger i én besked.|Vastaukset voivat kestää jopa 48 tuntia ajalla {a}–{b}. Lähetä kaikki tiedot yhdessä viestissä.|Las respuestas pueden tardar hasta 48 horas entre el {a} y el {b}. Envía todos los datos en un solo mensaje.|Svar kan ta opptil 48 timer mellom {a} og {b}. Send gjerne alle detaljer i én melding.|Svar kan ta upp till 48 timmar mellan {a} och {b}. Skicka gärna alla uppgifter i ett meddelande.|Les réponses peuvent prendre jusqu’à 48 h entre le {a} et le {b}. Envoyez tous les détails en un seul message.|Antworten können zwischen {a} und {b} bis zu 48 Stunden dauern. Bitte alle Angaben in einer Nachricht senden.|Antwoorden kunnen tussen {a} en {b} tot 48 uur duren. Stuur alle gegevens graag in één bericht.',
    det: 'Details|Detaljer|Lisätiedot|Detalles|Detaljer|Detaljer|Détails|Details|Details',
    got: 'Got it|Forstået|Selvä|Entendido|Greit|Uppfattat|Compris|Verstanden|Begrepen',
    tl1: 'Normal service|Normal drift|Normaali palvelu|Servicio normal|Normal drift|Normal drift|Service normal|Normaler Betrieb|Normale service',
    tl2: 'Withdrawals are processed with a delay. Support replies within about 48 hours.|Udbetalinger behandles med forsinkelse. Support svarer inden for ca. 48 timer.|Nostot käsitellään viiveellä. Tuki vastaa noin 48 tunnissa.|Los retiros se procesan con retraso. Soporte responde en unas 48 horas.|Uttak behandles med forsinkelse. Kundeservice svarer innen ca. 48 timer.|Uttag behandlas med fördröjning. Supporten svarar inom cirka 48 timmar.|Les retraits sont traités avec retard. Le support répond sous 48 h environ.|Auszahlungen werden verzögert bearbeitet. Der Support antwortet in etwa 48 Stunden.|Opnames worden met vertraging verwerkt. Support antwoordt binnen ongeveer 48 uur.',
    tl3: 'Back to normal timing|Tilbage til normal tid|Takaisin normaaliin aikatauluun|Vuelta a los plazos normales|Tilbake til normal tid|Tillbaka till normala tider|Retour aux délais normaux|Zurück zu normalen Zeiten|Terug naar normale doorlooptijd',
    ok2: 'Deposits, trading and your balance work as usual.|Indbetalinger, handel og din saldo fungerer som normalt.|Talletukset, kaupankäynti ja saldosi toimivat normaalisti.|Los depósitos, el trading y tu saldo funcionan como siempre.|Innskudd, handel og saldoen din fungerer som vanlig.|Insättningar, handel och ditt saldo fungerar som vanligt.|Les dépôts, le trading et votre solde fonctionnent normalement.|Einzahlungen, Handel und Ihr Guthaben funktionieren wie gewohnt.|Stortingen, handelen en je saldo werken zoals altijd.',
    sec: 'Urgent security problem? Freeze your card in the app at any time.|Akut sikkerhedsproblem? Frys dit kort i appen når som helst.|Kiireellinen tietoturvaongelma? Jäädytä korttisi sovelluksessa milloin tahansa.|¿Problema de seguridad urgente? Congela tu tarjeta en la app cuando quieras.|Akutt sikkerhetsproblem? Frys kortet ditt i appen når som helst.|Akut säkerhetsproblem? Frys ditt kort i appen när som helst.|Problème de sécurité urgent ? Bloquez votre carte dans l’appli à tout moment.|Dringendes Sicherheitsproblem? Sperren Sie Ihre Karte jederzeit in der App.|Dringend beveiligingsprobleem? Bevries je kaart op elk moment in de app.',
    ny: 'Happy New Year!|Godt nytår!|Hyvää uutta vuotta!|¡Feliz Año Nuevo!|Godt nytt år!|Gott nytt år!|Bonne année !|Frohes neues Jahr!|Gelukkig nieuwjaar!',
    nyS: 'Thank you for trusting NordicCrypto. Wishing you a calm and profitable year.|Tak fordi du stoler på NordicCrypto. Vi ønsker dig et roligt og indbringende år.|Kiitos luottamuksesta NordicCryptoa kohtaan. Toivotamme sinulle rauhallista ja tuottoisaa vuotta.|Gracias por confiar en NordicCrypto. Te deseamos un año tranquilo y próspero.|Takk for at du stoler på NordicCrypto. Vi ønsker deg et rolig og lønnsomt år.|Tack för att du litar på NordicCrypto. Vi önskar dig ett lugnt och lönsamt år.|Merci de votre confiance en NordicCrypto. Nous vous souhaitons une année sereine et prospère.|Danke für Ihr Vertrauen in NordicCrypto. Wir wünschen Ihnen ein ruhiges und erfolgreiches Jahr.|Bedankt voor je vertrouwen in NordicCrypto. We wensen je een rustig en voorspoedig jaar.',
    gift: 'Collect your New Year gift|Hent din nytårsgave|Lunasta uudenvuodenlahjasi|Recoge tu regalo de Año Nuevo|Hent nyttårsgaven din|Hämta din nyårspresent|Récupérez votre cadeau|Neujahrsgeschenk abholen|Haal je nieuwjaarscadeau op',
    start: 'Start {y}|Start {y}|Aloita {y}|Empezar {y}|Start {y}|Starta {y}|Commencer {y}|{y} starten|Start {y}',
    cd: '{y} in {t}|{y} om {t}|{y} alkaa {t} kuluttua|{y} en {t}|{y} om {t}|{y} om {t}|{y} dans {t}|{y} in {t}|{y} over {t}',
    hny: 'Happy New Year {y}|Godt nytår {y}|Hyvää uutta vuotta {y}|Feliz Año Nuevo {y}|Godt nytt år {y}|Gott nytt år {y}|Bonne année {y}|Frohes neues Jahr {y}|Gelukkig nieuwjaar {y}'
  };
  function T(k, v) { var a = String(D[k] || k).split('|'), s = a[LG.indexOf(lang())] || a[0]; if (v) for (var x in v) s = s.split('{' + x + '}').join(v[x]); return s; }

  /* ───────── dates ───────── */
  function md(d) { return ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function inWin(from, to, d) { var x = md(d || new Date()); return from <= to ? (x >= from && x <= to) : (x >= from || x <= to); }
  function fmtMD(s) { try { var p = s.split('-'); return new Date(2000, +p[0] - 1, +p[1]).toLocaleDateString(lang() === 'en' ? 'en-GB' : lang(), { day: 'numeric', month: 'short' }); } catch (e) { return s; } }
  function dnActive() { return CFG.dn !== false && inWin(CFG.dnFrom, CFG.dnTo); }
  function range() { return { a: fmtMD(CFG.dnFrom), b: fmtMD(CFG.dnTo) }; }
  function sub() { return CFG.dnText ? CFG.dnText : T('dnS', range()); }
  window.NCDelay = { active: function () { return dnActive() && isClient(); }, wdText: function () { return T('wd', range()); }, text: sub, chatText: function () { return T('chat', range()); } };
  function nextNY() { var n = new Date(), y = n.getFullYear() + 1; return new Date(y, 0, 1, 0, 0, 0); }
  function nyYear() { var n = new Date(); return n.getMonth() === 11 ? n.getFullYear() + 1 : n.getFullYear(); }
  function isNewYearTime() { var n = new Date(); return n.getMonth() === 0 && n.getDate() <= 7; }
  function cdText() { var ms = nextNY() - new Date(); if (ms <= 0) return ''; var m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60; return d > 0 ? d + 'd ' + h + 'h' : h > 0 ? h + 'h ' + mm + 'm' : mm + 'm'; }
  function isClient() { try { return !!tok() && LS('user_role') !== 'admin' && !sessionStorage.getItem('nc_agv') && !sessionStorage.getItem('nc_admin_view'); } catch (e) { return false; } }

  /* ───────── shadow host helper ───────── */
  var CSS = ':host{all:initial;font-family:-apple-system,"Segoe UI",Inter,Roboto,Helvetica,Arial,sans-serif;--bg:#0B1220;--pan:#111827;--bd:rgba(255,255,255,.09);--tx:#F1F5F9;--mu:#94A3B8;--g1:#F6E2A8;--g2:#C99A3E;--wr:#F59E0B}' +
    ':host([data-th=l]){--bg:#F4F6FB;--pan:#fff;--bd:rgba(15,23,42,.1);--tx:#0F172A;--mu:#5B6472;--g1:#8a6420;--g2:#a47a2a;--wr:#B45309}*{box-sizing:border-box;margin:0;padding:0}button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}' +
    '.bar{display:flex;align-items:center;gap:12px;padding:9px 16px;margin:0 14px 2px;border-radius:16px;color:var(--tx);background:linear-gradient(90deg,rgba(245,158,11,.16),rgba(232,199,122,.08)),var(--pan);border:1px solid rgba(245,158,11,.4);box-shadow:0 10px 30px -14px rgba(0,0,0,.6);font-size:13px;line-height:1.35;animation:in .3s}@keyframes in{from{opacity:0;transform:translateY(-4px)}}' +
    '.bar .ic{width:32px;height:32px;border-radius:11px;background:rgba(245,158,11,.16);color:var(--wr);display:flex;align-items:center;justify-content:center;flex:none}.bar .tx{flex:1;min-width:0}.bar b{font-weight:800}.bar .s{color:var(--mu);display:block;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bar a{font-weight:800;color:var(--g1);cursor:pointer;white-space:nowrap;font-size:12.5px}' +
    '.chip{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;font-size:12px;font-weight:800;color:var(--g1);background:rgba(232,199,122,.12);border:1px solid rgba(232,199,122,.38);white-space:nowrap;cursor:pointer}:host([data-th=l]) .chip{background:rgba(164,122,42,.1);border-color:rgba(164,122,42,.4)}' +
    '.x{width:28px;height:28px;border-radius:9px;color:var(--mu);display:flex;align-items:center;justify-content:center;flex:none}.x:hover{color:var(--tx)}' +
    '.mask{position:fixed;inset:0;background:rgba(3,7,18,.62);backdrop-filter:blur(4px);z-index:100210;display:flex;align-items:center;justify-content:center;padding:16px;animation:f .2s}@keyframes f{from{opacity:0}}' +
    '.card{width:min(440px,100%);background:var(--bg);border:1px solid var(--bd);border-radius:28px;padding:26px 22px 20px;box-shadow:0 30px 90px rgba(0,0,0,.55);color:var(--tx);animation:u .25s cubic-bezier(.2,.9,.3,1)}@keyframes u{from{transform:translateY(14px);opacity:0}}' +
    '.card h2{font-size:22px;font-weight:800;letter-spacing:-.4px;text-align:center;margin:12px 0 4px}.big{width:64px;height:64px;border-radius:20px;margin:0 auto;display:flex;align-items:center;justify-content:center;background:rgba(245,158,11,.15);color:var(--wr)}' +
    '.tl{background:var(--pan);border:1px solid var(--bd);border-radius:18px;padding:16px 16px 4px;margin:14px 0}.tl .s{position:relative;padding:0 0 14px 24px}.tl .s:before{content:"";position:absolute;left:6px;top:18px;bottom:-2px;width:2px;background:var(--bd)}.tl .s:last-child:before{display:none}.tl .s i{position:absolute;left:0;top:3px;width:15px;height:15px;border-radius:50%;background:var(--bg);border:2px solid var(--bd)}.tl .s.d i{background:#10B981;border-color:#10B981}.tl .s.n i{border-color:var(--g1);box-shadow:0 0 0 4px rgba(232,199,122,.2)}.tl b{display:block;font-size:13.5px}.tl span{font-size:12.5px;color:var(--mu);line-height:1.45}' +
    '.mu{font-size:12.5px;color:var(--mu);text-align:center;line-height:1.5;margin:6px 0}.btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border-radius:15px;padding:14px;font-weight:800;font-size:14.5px;background:linear-gradient(135deg,#F6E2A8,#C99A3E);color:#2a1d02;margin-top:10px;box-shadow:0 10px 28px -10px rgba(201,154,62,.7)}.btn.g{background:var(--pan);color:var(--tx);border:1px solid var(--bd);box-shadow:none}' +
    /* New Year greeting */
    '.ny{position:fixed;inset:0;z-index:100220;display:flex;align-items:center;justify-content:center;padding:20px;background:radial-gradient(60% 50% at 50% 38%,rgba(232,199,122,.28),transparent 70%),rgba(4,8,18,.94);animation:f .5s;overflow:hidden}:host([data-th=l]) .ny{background:radial-gradient(60% 50% at 50% 38%,rgba(232,199,122,.55),transparent 70%),rgba(255,250,236,.97)}' +
    '.ny .in{width:min(420px,100%);text-align:center;color:var(--tx);position:relative;z-index:2}.ny .yr{font-size:clamp(76px,22vw,120px);font-weight:900;letter-spacing:-4px;line-height:1;background:linear-gradient(135deg,#FFF1C7,#E8C77A 45%,#B98630);-webkit-background-clip:text;background-clip:text;color:transparent;animation:pop .9s cubic-bezier(.2,1.3,.4,1)}@keyframes pop{from{transform:scale(.7);opacity:0}}' +
    '.ny h2{font-size:25px;font-weight:800;margin:10px 0 8px;letter-spacing:-.4px}.ny p{font-size:14px;color:var(--mu);line-height:1.55;margin:0 8px 20px}.ny .st{position:absolute;width:6px;height:6px;border-radius:50%;background:#F6E2A8;opacity:0;animation:tw 2.4s ease-out 1 forwards;z-index:1}@keyframes tw{0%{opacity:0;transform:scale(0)}35%{opacity:1;transform:scale(1.6)}100%{opacity:0;transform:scale(.4) translateY(-30px)}}' +
    '.nb{position:relative;display:flex;align-items:center;gap:16px;padding:16px 46px 16px 22px;margin:8px 14px 2px;border-radius:20px;color:var(--tx);overflow:hidden;background:var(--pan);border:1px solid var(--bd);box-shadow:0 10px 30px -14px rgba(0,0,0,.6);animation:in .3s}' +
    '.nb:before{content:"";position:absolute;left:0;top:0;bottom:0;width:6px;background:var(--wr)}.nb:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(100deg,rgba(245,158,11,.14),transparent 45%)}.nb>*{position:relative;z-index:1}' +
    '.nb .ic2{width:48px;height:48px;border-radius:16px;display:flex;align-items:center;justify-content:center;flex:none;color:var(--wr);background:rgba(245,158,11,.16)}.nb .tx{flex:1;min-width:0}' +
    '.nb .ch{display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;font-size:11.5px;font-weight:800;color:var(--wr);background:rgba(245,158,11,.15);margin-bottom:6px}' +
    '.nb h3{font-size:16.5px;font-weight:800;letter-spacing:-.2px;margin-bottom:3px}.nb .p{font-size:13px;line-height:1.5;color:var(--mu)}' +
    '.nb .ps{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.nb .ps span{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border-radius:99px;font-size:12px;font-weight:700;background:rgba(148,163,184,.12)}.nb .ps i{width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center}.nb .ps .o i{background:rgba(16,185,129,.2);color:#10B981}.nb .ps .w i{background:rgba(245,158,11,.22);color:var(--wr)}' +
    '.nb .dt{flex:none;min-height:42px;padding:0 18px;border-radius:13px;border:1px solid var(--bd);font-weight:800;font-size:13.5px;color:var(--tx);background:rgba(148,163,184,.08)}.nb .dt:focus-visible,.nb .x:focus-visible{outline:3px solid var(--g1);outline-offset:2px}.nb .x{position:absolute;right:8px;top:8px;z-index:2}' +
    '@media (max-width:900px){.nb{flex-wrap:wrap;align-items:flex-start;margin:8px 10px 2px;padding:14px 40px 12px 18px;gap:10px 12px}.nb .ic2{width:40px;height:40px;border-radius:13px}.nb h3{font-size:15.5px}.nb .p{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px}.nb .ps{gap:5px;margin-top:8px}.nb .ps span{font-size:11.5px;padding:3px 9px 3px 4px}.nb .chip{display:none}.nb .dt{width:100%;min-height:40px;font-size:13px}.nb .tx{flex:1 1 calc(100% - 56px)}}' +
    '@media (max-width:900px){.bar{margin:0 10px 2px;padding:8px 12px}.bar .s{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.bar .chip{display:none}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  function mount(id) {
    var h = document.getElementById(id); if (h) { h.setAttribute('data-th', light() ? 'l' : 'd'); return h; }
    h = document.createElement('div'); h.id = id; h.className = 'nc-no-i18n'; h.setAttribute('data-nci18n', 'off'); h.setAttribute('data-th', light() ? 'l' : 'd');
    var r = h.attachShadow({ mode: 'open' }); r.innerHTML = '<style>' + CSS + '</style><div id="m"></div>'; return h;
  }
  var ICO = { check: '<path d="M5 12l5 5 9-10"/>', cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', gift: '<rect x="3" y="9" width="18" height="12" rx="2"/><path d="M12 9v12M3 13h18M12 9c-3 0-5-1-5-3s3-3 5 1c2-4 5-3 5-1s-2 3-5 3"/>' };
  function ic(k, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICO[k] + '</svg>'; }

  /* ───────── strip under the top bar ───────── */
  function strip() {
    var main = document.getElementById('mainApp'), top = main && main.querySelector(':scope > .top'), host = document.getElementById('ncNyBar');
    var show = isClient() && main && main.style.display !== 'none' && top && (dnActive() || (CFG.ny !== false && inWin('12-18', '01-07')));
    var dis = Number(LS('nc_dn_dis') || 0) > Date.now();
    if (!show || dis) { if (host) host.remove(); return; }
    if (!host) { host = mount('ncNyBar'); host.style.cssText = 'flex:none;display:block'; top.parentNode.insertBefore(host, top.nextSibling); host.shadowRoot.addEventListener('click', onClick); }
    host.setAttribute('data-th', light() ? 'l' : 'd');
    var m = host.shadowRoot.getElementById('m'), cd = cdText(), yr = nyYear(), chip = '';
    if (CFG.ny !== false) { if (cd && new Date().getMonth() === 11) chip = '<button class="chip" data-a="gift">' + ic('star', 14) + esc(T('cd', { y: yr, t: cd })) + '</button>'; else if (isNewYearTime()) chip = '<button class="chip" data-a="ny">' + ic('star', 14) + esc(T('hny', { y: new Date().getFullYear() })) + '</button>'; }
    var tk = ic('check', 12), cl = ic('cal', 12);
    var h = '<div class="nb" role="status"><div class="ic2">' + ic('cal', 24) + '</div><div class="tx"><span class="ch">' + esc(T('nT')) + '</span><h3>' + esc(T('dnT')) + ' · ' + esc(range().a + ' – ' + range().b) + '</h3><div class="p">' + esc(sub()) + '</div><div class="ps"><span class="o"><i>' + tk + '</i>' + esc(T('pDep')) + '</span><span class="o"><i>' + tk + '</i>' + esc(T('pEx')) + '</span><span class="w"><i>' + cl + '</i>' + esc(T('pWd')) + '</span><span class="w"><i>' + cl + '</i>' + esc(T('pSup')) + '</span></div></div>' + chip + '<button class="dt" data-a="det">' + esc(T('det')) + '</button><button class="x" data-a="dis" aria-label="Close">' + ic('x', 15) + '</button></div>';
    if (!dnActive()) h = '<div class="bar" style="background:linear-gradient(90deg,rgba(232,199,122,.18),rgba(232,199,122,.05)),var(--pan);border-color:rgba(232,199,122,.45)"><div class="ic" style="background:rgba(232,199,122,.18);color:var(--g1)">' + ic('star', 17) + '</div><div class="tx"><b>' + esc(T('ny')) + '</b><span class="s">' + esc(T('nyS')) + '</span></div>' + chip + '<button class="x" data-a="dis" aria-label="Close">' + ic('x', 15) + '</button></div>';
    if (m.getAttribute('data-h') !== h) { m.setAttribute('data-h', h); m.innerHTML = h; }
  }
  function onClick(e) {
    var t = e.target.closest('[data-a]'); if (!t) return; var a = t.getAttribute('data-a');
    if (a === 'dis') { LS('nc_dn_dis', String(Date.now() + 12 * 3600 * 1000)); var h = document.getElementById('ncNyBar'); if (h) h.remove(); }
    else if (a === 'det') details(); else if (a === 'gift') { try { window.NCRewards && window.NCRewards.open('missions'); } catch (x) { } } else if (a === 'ny') greeting(true);
  }
  function details() {
    var h = mount('ncNyD'); if (!h.parentNode) document.body.appendChild(h); var r = h.shadowRoot, m = r.getElementById('m');
    m.innerHTML = '<div class="mask" data-a="cl"><div class="card"><div class="big">' + ic('cal', 32) + '</div><h2>' + esc(T('dnT')) + '</h2><div class="mu">' + esc(sub()) + '</div><div class="tl"><div class="s d"><i></i><b>' + esc(fmtMD('12-22')) + '</b><span>' + esc(T('tl1')) + '</span></div><div class="s n"><i></i><b>' + esc(range().a + ' – ' + range().b) + '</b><span>' + esc(T('tl2')) + '</span></div><div class="s"><i></i><b>' + esc(fmtMD(nextDay(CFG.dnTo))) + '</b><span>' + esc(T('tl3')) + '</span></div></div><div class="mu">' + esc(T('ok2')) + '<br>' + esc(T('sec')) + '</div><button class="btn" data-a="cl">' + esc(T('got')) + '</button></div></div>';
    if (!r.__b) { r.__b = 1; r.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (!t) return; var a = t.getAttribute('data-a'); if (a === 'cl' && !(t.classList.contains('btn') || e.target === t)) return; if (a === 'gift') { try { window.NCRewards && window.NCRewards.open('missions'); } catch (x) { } } if (a === 'cl' || a === 'gift') r.getElementById('m').innerHTML = ''; }); }
  }
  function nextDay(s) { try { var p = s.split('-'), d = new Date(2000, +p[0] - 1, +p[1] + 1); return md(d); } catch (e) { return s; } }

  /* ───────── New Year greeting (once) ───────── */
  function greeting(force) {
    var yr = new Date().getFullYear(), key = 'nc_ny_' + yr; if (!force && (LS(key) || !isNewYearTime() || CFG.ny === false)) return; if (!isClient()) return;
    LS(key, '1');
    var h = mount('ncNyG'); if (!h.parentNode) document.body.appendChild(h); var r = h.shadowRoot, m = r.getElementById('m'), st = '';
    for (var i = 0; i < 18; i++) st += '<i class="st" style="left:' + (8 + Math.random() * 84).toFixed(0) + '%;top:' + (14 + Math.random() * 60).toFixed(0) + '%;animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;' + (i % 3 === 0 ? 'width:9px;height:9px' : '') + '"></i>';
    m.innerHTML = '<div class="ny">' + st + '<div class="in"><div class="yr">' + yr + '</div><h2>' + esc(T('ny')) + '</h2><p>' + esc(T('nyS')) + '</p><button class="btn" data-a="gift">' + ic('gift', 18) + esc(T('gift')) + '</button><button class="btn g" data-a="cl">' + esc(T('start', { y: yr })) + '</button></div></div>';
    if (!r.__b) { r.__b = 1; r.addEventListener('click', function (e) { var t = e.target.closest('[data-a]'); if (!t) return; if (t.getAttribute('data-a') === 'gift') { try { window.NCRewards && window.NCRewards.open('missions'); } catch (x) { } } r.getElementById('m').innerHTML = ''; }); }
  }

  /* ───────── support chat note ───────── */
  function chatNote() {
    var conv = document.getElementById('chatConversation'), box = document.getElementById('chatMessages'); var old = document.getElementById('ncDnChat');
    if (!conv || !box || !dnActive() || !isClient()) { if (old) old.remove(); return; }
    if (old) { old.textContent = '🗓 ' + (CFG.dnText || window.NCDelay.chatText()); return; }
    var d = document.createElement('div'); d.id = 'ncDnChat'; d.setAttribute('data-nci18n', 'off'); d.className = 'nc-no-i18n';
    d.style.cssText = 'margin:8px 12px 0;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.45;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.35);color:inherit';
    d.textContent = '🗓 ' + (CFG.dnText || window.NCDelay.chatText()); box.parentNode.insertBefore(d, box);
  }

  function loadCfg() {
    return fetch(BASE + '?action=holidayConfig', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) }).then(function (r) { return r.json(); }).then(function (r) {
      if (r && r.ok && r.config) { var c = r.config; CFG.dn = c.dn !== false; CFG.dnFrom = c.dnFrom || '12-23'; CFG.dnTo = c.dnTo || '01-05'; CFG.dnText = c.dnText || ''; CFG.ny = c.ny !== false; }
    }).catch(function () { });
  }
  function tick() {
    try {
      strip(); chatNote();
      if (isClient() && dnActive() && !LS('nc_dn_seen_' + CFG.dnFrom + CFG.dnTo + new Date().getFullYear()) && document.getElementById('mainApp') && document.getElementById('mainApp').style.display !== 'none') { LS('nc_dn_seen_' + CFG.dnFrom + CFG.dnTo + new Date().getFullYear(), '1'); setTimeout(details, 2500); }
      else if (isClient() && isNewYearTime() && document.getElementById('mainApp') && document.getElementById('mainApp').style.display !== 'none') greeting();
    } catch (e) { }
  }
  function boot() { loadCfg().then(function () { tick(); setInterval(tick, 4000); }); window.NCNewYear = { details: details, greeting: function () { greeting(true); }, refresh: tick }; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* NordicCrypto — kyc-flow-pro.js
   Beautiful verification flow: upload progress card (live steps), "in review" screen with animated stepper,
   and the "verified" celebration with check list. Loaded by kyc-pro.js. */
(function () {
  'use strict';
  if (window.__kfLoaded) return; window.__kfLoaded = true;
  function $(id) { return document.getElementById(id); }
  var P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  function ic(p, n) { return '<svg width="' + (n || 18) + '" height="' + (n || 18) + '" viewBox="0 0 24 24" ' + P + '>' + p + '</svg>'; }
  var CHK = '<path d="m5 12.5 4.5 4.5L19 7.5"/>';
  var SHIELD = '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>';

  var D = {
    da: { 'Checking your files': 'Tjekker dine filer', 'Uploading ID document': 'Uploader ID-dokument', 'Uploading selfie': 'Uploader selfie', 'Sending for review': 'Sender til gennemgang', 'Secure & encrypted': 'Sikker og krypteret', 'Documents received': 'Dokumenter modtaget', 'Compliance review': 'Compliance-gennemgang', 'Approval': 'Godkendelse', 'Done': 'Færdig', 'In progress': 'I gang', 'Waiting': 'Venter', 'This page updates automatically — no need to refresh.': 'Siden opdaterer sig selv — du behøver ikke genindlæse.', 'Usually 5–30 minutes': 'Normalt 5–30 minutter', 'Submitted': 'Indsendt', 'Check status': 'Tjek status', 'Checking…': 'Tjekker…', 'Identity confirmed': 'Identitet bekræftet', 'Documents approved': 'Dokumenter godkendt', 'Account activated': 'Konto aktiveret', 'just now': 'lige nu', 'min ago': 'min. siden', 'h ago': 't. siden' },
    fi: { 'Checking your files': 'Tarkistetaan tiedostoja', 'Uploading ID document': 'Ladataan henkilöllisyysasiakirjaa', 'Uploading selfie': 'Ladataan selfietä', 'Sending for review': 'Lähetetään tarkistettavaksi', 'Secure & encrypted': 'Turvallinen ja salattu', 'Documents received': 'Asiakirjat vastaanotettu', 'Compliance review': 'Vaatimustenmukaisuuden tarkistus', 'Approval': 'Hyväksyntä', 'Done': 'Valmis', 'In progress': 'Käynnissä', 'Waiting': 'Odottaa', 'This page updates automatically — no need to refresh.': 'Sivu päivittyy automaattisesti — päivitystä ei tarvita.', 'Usually 5–30 minutes': 'Yleensä 5–30 minuuttia', 'Submitted': 'Lähetetty', 'Check status': 'Tarkista tila', 'Checking…': 'Tarkistetaan…', 'Identity confirmed': 'Henkilöllisyys vahvistettu', 'Documents approved': 'Asiakirjat hyväksytty', 'Account activated': 'Tili aktivoitu', 'just now': 'juuri nyt', 'min ago': 'min sitten', 'h ago': 't sitten' },
    es: { 'Checking your files': 'Comprobando tus archivos', 'Uploading ID document': 'Subiendo documento de identidad', 'Uploading selfie': 'Subiendo selfie', 'Sending for review': 'Enviando a revisión', 'Secure & encrypted': 'Seguro y cifrado', 'Documents received': 'Documentos recibidos', 'Compliance review': 'Revisión de cumplimiento', 'Approval': 'Aprobación', 'Done': 'Hecho', 'In progress': 'En curso', 'Waiting': 'En espera', 'This page updates automatically — no need to refresh.': 'Esta página se actualiza sola — no hace falta recargar.', 'Usually 5–30 minutes': 'Normalmente 5–30 minutos', 'Submitted': 'Enviado', 'Check status': 'Comprobar estado', 'Checking…': 'Comprobando…', 'Identity confirmed': 'Identidad confirmada', 'Documents approved': 'Documentos aprobados', 'Account activated': 'Cuenta activada', 'just now': 'ahora mismo', 'min ago': 'min', 'h ago': 'h' },
    no: { 'Checking your files': 'Sjekker filene dine', 'Uploading ID document': 'Laster opp ID-dokument', 'Uploading selfie': 'Laster opp selfie', 'Sending for review': 'Sender til vurdering', 'Secure & encrypted': 'Sikker og kryptert', 'Documents received': 'Dokumenter mottatt', 'Compliance review': 'Compliance-vurdering', 'Approval': 'Godkjenning', 'Done': 'Ferdig', 'In progress': 'Pågår', 'Waiting': 'Venter', 'This page updates automatically — no need to refresh.': 'Siden oppdateres automatisk — du trenger ikke laste på nytt.', 'Usually 5–30 minutes': 'Vanligvis 5–30 minutter', 'Submitted': 'Sendt inn', 'Check status': 'Sjekk status', 'Checking…': 'Sjekker…', 'Identity confirmed': 'Identitet bekreftet', 'Documents approved': 'Dokumenter godkjent', 'Account activated': 'Konto aktivert', 'just now': 'akkurat nå', 'min ago': 'min siden', 'h ago': 't siden' },
    sv: { 'Checking your files': 'Kontrollerar dina filer', 'Uploading ID document': 'Laddar upp ID-handling', 'Uploading selfie': 'Laddar upp selfie', 'Sending for review': 'Skickar för granskning', 'Secure & encrypted': 'Säkert och krypterat', 'Documents received': 'Dokument mottagna', 'Compliance review': 'Compliance-granskning', 'Approval': 'Godkännande', 'Done': 'Klart', 'In progress': 'Pågår', 'Waiting': 'Väntar', 'This page updates automatically — no need to refresh.': 'Sidan uppdateras automatiskt — ingen omladdning behövs.', 'Usually 5–30 minutes': 'Vanligtvis 5–30 minuter', 'Submitted': 'Inskickat', 'Check status': 'Kontrollera status', 'Checking…': 'Kontrollerar…', 'Identity confirmed': 'Identitet bekräftad', 'Documents approved': 'Dokument godkända', 'Account activated': 'Konto aktiverat', 'just now': 'just nu', 'min ago': 'min sedan', 'h ago': 't sedan' },
    fr: { 'Checking your files': 'Vérification de vos fichiers', 'Uploading ID document': 'Envoi de la pièce d’identité', 'Uploading selfie': 'Envoi du selfie', 'Sending for review': 'Envoi pour examen', 'Secure & encrypted': 'Sécurisé et chiffré', 'Documents received': 'Documents reçus', 'Compliance review': 'Examen de conformité', 'Approval': 'Approbation', 'Done': 'Terminé', 'In progress': 'En cours', 'Waiting': 'En attente', 'This page updates automatically — no need to refresh.': 'Cette page se met à jour toute seule — inutile de l’actualiser.', 'Usually 5–30 minutes': 'En général 5–30 minutes', 'Submitted': 'Envoyé', 'Check status': 'Vérifier le statut', 'Checking…': 'Vérification…', 'Identity confirmed': 'Identité confirmée', 'Documents approved': 'Documents approuvés', 'Account activated': 'Compte activé', 'just now': 'à l’instant', 'min ago': 'min', 'h ago': 'h' },
    de: { 'Checking your files': 'Dateien werden geprüft', 'Uploading ID document': 'Ausweis wird hochgeladen', 'Uploading selfie': 'Selfie wird hochgeladen', 'Sending for review': 'Wird zur Prüfung gesendet', 'Secure & encrypted': 'Sicher und verschlüsselt', 'Documents received': 'Dokumente erhalten', 'Compliance review': 'Compliance-Prüfung', 'Approval': 'Freigabe', 'Done': 'Fertig', 'In progress': 'Läuft', 'Waiting': 'Wartet', 'This page updates automatically — no need to refresh.': 'Diese Seite aktualisiert sich selbst — Neuladen ist nicht nötig.', 'Usually 5–30 minutes': 'Meist 5–30 Minuten', 'Submitted': 'Eingereicht', 'Check status': 'Status prüfen', 'Checking…': 'Wird geprüft…', 'Identity confirmed': 'Identität bestätigt', 'Documents approved': 'Dokumente genehmigt', 'Account activated': 'Konto aktiviert', 'just now': 'gerade eben', 'min ago': 'Min.', 'h ago': 'Std.' }
  };
  (function reg(n) { try { if (window.NCI18N && NCI18N.add) { Object.keys(D).forEach(function (l) { NCI18N.add(l, D[l]); }); } else if (n < 40) setTimeout(function () { reg(n + 1); }, 500); } catch (e) {} })(0);
  function T(s) { try { var l = window.NCI18N && NCI18N.lang, d = l && D[l]; if (d && d[s]) return d[s]; } catch (e) {} return s; }

  var css = document.createElement('style');
  css.textContent =
    '.kf-ov{position:fixed;inset:0;z-index:999999;display:grid;place-items:center;padding:20px;background:radial-gradient(900px 520px at 50% 25%,rgba(98,232,194,.13),transparent 60%),rgba(7,11,19,.94);backdrop-filter:blur(8px)}' +
    '.kf-card{width:min(420px,100%);padding:30px 26px 24px;border-radius:26px;background:linear-gradient(165deg,rgba(26,36,52,.96),rgba(14,20,31,.96));border:1px solid rgba(255,255,255,.09);box-shadow:0 40px 90px -30px rgba(0,0,0,.8),0 0 0 1px rgba(98,232,194,.08);text-align:center;color:#e7edf5}' +
    '.kf-orb{position:relative;width:84px;height:84px;margin:0 auto 18px;display:grid;place-items:center;color:#62e8c2}' +
    '.kf-orb:before{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid rgba(98,232,194,.16);border-top-color:#62e8c2;animation:kfSpin 1.1s linear infinite}' +
    '.kf-orb:after{content:"";position:absolute;inset:9px;border-radius:50%;background:radial-gradient(circle,rgba(98,232,194,.16),transparent 70%);animation:kfPulse 2s ease-in-out infinite}' +
    '.kf-orb svg{position:relative;z-index:1}' +
    '@keyframes kfSpin{to{transform:rotate(360deg)}}@keyframes kfPulse{50%{transform:scale(1.18);opacity:.6}}' +
    '.kf-card h3{margin:0;font-size:20px;letter-spacing:-.01em}.kf-sub{margin:6px 0 18px;color:#8fa3b8;font-size:13px;min-height:18px}' +
    '.kf-bar{height:6px;border-radius:6px;background:rgba(255,255,255,.07);overflow:hidden;margin:0 0 18px}.kf-bar i{display:block;height:100%;width:6%;border-radius:6px;background:linear-gradient(90deg,#3fd6a8,#62e8c2,#9b8cff);transition:width .6s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 14px rgba(98,232,194,.6)}' +
    '.kf-steps{list-style:none;margin:0;padding:0;text-align:left;display:flex;flex-direction:column;gap:10px}' +
    '.kf-steps li{display:flex;align-items:center;gap:12px;font-size:13.5px;color:#6f8196;transition:color .3s}' +
    '.kf-dot{flex:0 0 26px;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;border:2px solid rgba(255,255,255,.12);transition:.3s}' +
    '.kf-steps li.act{color:#e7edf5;font-weight:700}.kf-steps li.act .kf-dot{border-color:#62e8c2;border-top-color:transparent;animation:kfSpin .9s linear infinite}' +
    '.kf-steps li.ok{color:#bfeadb}.kf-steps li.ok .kf-dot{background:#3fd6a8;border-color:#3fd6a8;color:#06231b}.kf-steps li .kf-dot svg{opacity:0}.kf-steps li.ok .kf-dot svg{opacity:1;animation:kfPop .35s cubic-bezier(.2,1.6,.4,1)}' +
    '@keyframes kfPop{from{transform:scale(.3)}to{transform:scale(1)}}' +
    '.kf-lock{margin-top:18px;display:flex;align-items:center;justify-content:center;gap:7px;color:#6f8196;font-size:11.5px}' +
    /* review screen */
    '.kf-rev{text-align:center}.kf-rev .kf-orb{width:96px;height:96px;margin-bottom:20px}.kf-rev h1{margin:0 0 8px}' +
    '.kf-rev .kf-sub{margin:0 auto 22px;max-width:360px;font-size:14px;color:#93a0b5}' +
    '.kf-tl{list-style:none;margin:0 0 18px;padding:0;text-align:left;position:relative}' +
    '.kf-tl li{position:relative;display:flex;gap:14px;align-items:flex-start;padding:0 0 18px}.kf-tl li:last-child{padding-bottom:0}' +
    '.kf-tl li:before{content:"";position:absolute;left:14px;top:30px;bottom:2px;width:2px;background:rgba(255,255,255,.09)}.kf-tl li:last-child:before{display:none}' +
    '.kf-tl li.ok:before{background:linear-gradient(#3fd6a8,rgba(63,214,168,.25))}' +
    '.kf-tl .kf-dot{width:30px;height:30px;flex-basis:30px}.kf-tl b{display:block;font-size:14px;color:#e7edf5}.kf-tl span{font-size:12.5px;color:#7f90a5}' +
    '.kf-tl li.act .kf-dot{border-color:#fbbf24;border-top-color:transparent}.kf-tl li.act b{color:#fde68a}' +
    '.kf-tl li.ok .kf-dot{background:#3fd6a8;border-color:#3fd6a8;color:#06231b}.kf-tl li.ok .kf-dot svg{opacity:1}' +
    '.kf-tl li.wait b{color:#7f90a5}' +
    '.kf-chip{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;padding:5px 11px;border-radius:999px;background:rgba(251,191,36,.12);color:#fbbf24;margin-bottom:16px}' +
    '.kf-chip i{width:7px;height:7px;border-radius:50%;background:#fbbf24;animation:kfPulse 1.4s ease-in-out infinite}' +
    '.kf-auto{display:flex;gap:9px;align-items:flex-start;text-align:left;padding:11px 13px;border-radius:14px;background:rgba(98,232,194,.07);border:1px solid rgba(98,232,194,.2);color:#9fe9d0;font-size:12.5px;line-height:1.45;margin-bottom:16px}.kf-auto svg{flex:0 0 auto;margin-top:1px}' +
    '.kf-orb.rev:before{border-color:rgba(251,191,36,.18);border-top-color:#fbbf24}.kf-orb.rev{color:#fbbf24}.kf-orb.rev:after{background:radial-gradient(circle,rgba(251,191,36,.16),transparent 70%)}' +
    /* celebration additions */
    '.kf-list{list-style:none;margin:0 0 22px;padding:0;display:flex;flex-direction:column;gap:8px;text-align:left}' +
    '.kf-list li{display:flex;align-items:center;gap:11px;padding:10px 13px;border-radius:13px;background:rgba(98,232,194,.07);border:1px solid rgba(98,232,194,.16);font-size:13.5px;font-weight:700;color:#d8f7ec;opacity:0;transform:translateY(8px);animation:kfRise .5s cubic-bezier(.2,.9,.3,1) forwards}' +
    '.kf-list li .kf-dot{width:24px;height:24px;flex-basis:24px;background:#3fd6a8;border-color:#3fd6a8;color:#06231b}.kf-list li .kf-dot svg{opacity:1}' +
    '@keyframes kfRise{to{opacity:1;transform:none}}.kp-cele-box .kf-badge{display:inline-flex;align-items:center;gap:6px;margin-top:12px;margin-bottom:6px;padding:5px 12px;border-radius:999px;background:rgba(98,232,194,.14);color:#7df3c8;font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase}' +
    '#btnCheckKycStatus.kf-spin svg{animation:kfSpin .8s linear infinite}';
  document.head.appendChild(css);

  /* ---- 1. upload progress card ---- */
  var STEPS = ['Checking your files', 'Uploading ID document', 'Uploading selfie', 'Sending for review'];
  function buildUpload(o) {
    o.className = 'kf-ov'; o.removeAttribute('style');
    o.innerHTML = '<div class="kf-card"><div class="kf-orb">' + ic(SHIELD, 34) + '</div><h3 id="kycStatusText">Uploading documents...</h3><div class="kf-sub" id="kycStatusSub">Please wait, do not close this tab</div>' +
      '<div class="kf-bar"><i id="kfBar"></i></div><ul class="kf-steps" id="kfSteps">' + STEPS.map(function (s, i) { return '<li data-i="' + i + '"><span class="kf-dot">' + ic(CHK, 14) + '</span><span>' + T(s) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="kf-lock">' + ic('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', 14) + '<span>' + T('Secure & encrypted') + '</span></div></div>';
    var cur = 0;
    function go(n) {
      if (n < cur) return; cur = n;
      var lis = o.querySelectorAll('#kfSteps li');
      for (var i = 0; i < lis.length; i++) lis[i].className = i < n ? 'ok' : (i === n ? 'act' : '');
      var b = $('kfBar'); if (b) b.style.width = Math.min(96, 8 + n * 28) + '%';
    }
    go(1);
    var tx = $('kycStatusText');
    var mo = new MutationObserver(function () {
      var t = (($('kycStatusText') || {}).textContent || '').toLowerCase();
      if (/submit|saving|send/.test(t)) go(3); else if (/selfie/.test(t)) go(2); else if (/\(2\/2\)/.test(t)) go(2); else if (/document|upload/.test(t)) go(1);
    });
    if (tx) mo.observe(tx, { childList: true, characterData: true, subtree: true });
    try { localStorage.setItem('nc_kyc_sub_ts', String(Date.now())); } catch (e) {}
    /* finish animation when overlay is removed */
    var rm = new MutationObserver(function () { if (!document.body.contains(o)) { rm.disconnect(); mo.disconnect(); } });
    rm.observe(document.body, { childList: true });
  }
  /* ---- 2. review screen ---- */
  function ago() {
    var t = 0; try { t = +localStorage.getItem('nc_kyc_sub_ts') || 0; } catch (e) {} if (!t) return '';
    var m = Math.floor((Date.now() - t) / 60000); if (m < 1) return T('just now'); if (m < 60) return m + ' ' + T('min ago'); return Math.floor(m / 60) + ' ' + T('h ago');
  }
  function buildReview(scr) {
    var box = scr.querySelector('.verify-box'); if (!box || box.__kf) return; box.__kf = 1;
    var a = ago();
    box.innerHTML = '<div class="kf-rev"><div class="kf-orb rev">' + ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 36) + '</div>' +
      '<div class="kf-chip"><i></i><span>' + T('In progress') + '</span></div>' +
      '<h1>Verification in progress</h1><p class="kf-sub">Your documents are being reviewed by our compliance team.</p>' +
      '<ul class="kf-tl"><li class="ok"><span class="kf-dot">' + ic(CHK, 15) + '</span><div><b>' + T('Documents received') + '</b><span id="kfSubAt">' + (a ? T('Submitted') + ' · ' + a : '') + '</span></div></li>' +
      '<li class="act"><span class="kf-dot"></span><div><b>' + T('Compliance review') + '</b><span>' + T('Usually 5–30 minutes') + '</span></div></li>' +
      '<li class="wait"><span class="kf-dot"></span><div><b>' + T('Approval') + '</b><span>' + T('Waiting') + '</span></div></li></ul>' +
      '<div class="kf-auto">' + ic('<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>', 16) + '<span>' + T('This page updates automatically — no need to refresh.') + '</span></div>' +
      '<button class="btn b1" id="btnCheckKycStatus" style="width:100%">' + ic('<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>', 16) + ' <span>' + T('Check status') + '</span></button>' +
      '<button class="btn b2" id="btnLogoutPending" style="width:100%;margin-top:8px">Log out</button></div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('#btnCheckKycStatus'); if (!b) return;
    b.classList.add('kf-spin'); var s = b.querySelector('span'); if (s) s.textContent = T('Checking…');
    setTimeout(function () { b.classList.remove('kf-spin'); if (s) s.textContent = T('Check status'); }, 1600);
  }, true);

  function tick() {
    var o = $('kycLoadingOverlay'); if (o && !o.__kf) { o.__kf = 1; buildUpload(o); }
    var p = $('pendingScreen'); if (p && (p.classList.contains('on') || p.style.display === 'flex')) buildReview(p);
    var at = $('kfSubAt'); if (at) { var a = ago(); if (a) at.textContent = T('Submitted') + ' · ' + a; }
  }
  new MutationObserver(tick).observe(document.body, { childList: true, subtree: false });
  setInterval(tick, 1000); tick();

  window.NCKF = { T: T, ic: ic, CHK: CHK };
})();

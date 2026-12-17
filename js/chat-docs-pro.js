/* ============================================================
   NORDIC CRYPTO — CHAT DOCUMENTS PRO v4
   Documents inside the support chat (admin modal, Agent Desk, client chat).

   ADMIN / AGENT
   - "Send document": any file up to 10 MB, shown in the chat as a file card
     (icon, name, size) with "Open" (built-in viewer) and "Download".
   - "Request document": proper dialog (presets + note), status strip above the
     composer: waiting / received (with Open) / cancelled, "Cancel request".
   CLIENT
   - Red "Action required" banner inside the chat, red pulsing chat button,
     a red banner on the page (dismissible) and one in-app notification + sound
     for every new request. Upload works only while a request is open.
   - Files from support open and download exactly like on the admin side.
   Hooks into chat-fix.js through window.__ncImg / __ncImgHydrate (the same
   hooks the photo feature uses), so it needs no change in chat-fix.js.
   Client texts: 8 languages. Staff texts: English.
   ============================================================ */
(function () {
  'use strict';
  if (window.__chatDocsProV4) return;
  window.__chatDocsProV4 = true;

  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var K = {
    open: ['Open', 'Åbn', 'Avaa', 'Abrir', 'Åpne', 'Öppna', 'Ouvrir', 'Öffnen'],
    download: ['Download', 'Download', 'Lataa', 'Descargar', 'Last ned', 'Ladda ned', 'Télécharger', 'Herunterladen'],
    reqTitle: ['Document requested', 'Dokument anmodet', 'Asiakirjaa pyydetty', 'Documento solicitado', 'Dokument forespurt', 'Dokument begärt', 'Document demandé', 'Dokument angefordert'],
    action: ['Action required', 'Handling påkrævet', 'Toimenpide vaaditaan', 'Acción requerida', 'Handling kreves', 'Åtgärd krävs', 'Action requise', 'Aktion erforderlich'],
    attach: ['Send a document or photo', 'Send et dokument eller foto', 'Lähetä asiakirja tai kuva', 'Enviar un documento o foto', 'Send et dokument eller bilde', 'Skicka ett dokument eller foto', 'Envoyer un document ou une photo', 'Dokument oder Foto senden'],
    upload: ['Upload file', 'Upload fil', 'Lähetä tiedosto', 'Subir archivo', 'Last opp fil', 'Ladda upp fil', 'Téléverser le fichier', 'Datei hochladen'],
    received: ['Document received', 'Dokument modtaget', 'Asiakirja vastaanotettu', 'Documento recibido', 'Dokument mottatt', 'Dokument mottaget', 'Document reçu', 'Dokument erhalten'],
    closed: ['Request closed', 'Anmodning lukket', 'Pyyntö suljettu', 'Solicitud cerrada', 'Forespørsel lukket', 'Begäran stängd', 'Demande clôturée', 'Anfrage geschlossen'],
    cancelled: ['Request cancelled', 'Anmodning annulleret', 'Pyyntö peruttu', 'Solicitud cancelada', 'Forespørsel avbrutt', 'Begäran avbruten', 'Demande annulée', 'Anfrage storniert'],
    pleaseUp: ['Please upload this document (PDF, photo or scan, max 10 MB).', 'Upload venligst dette dokument (PDF, foto eller scanning, maks. 10 MB).', 'Lähetä tämä asiakirja (PDF, kuva tai skannaus, enintään 10 Mt).', 'Sube este documento (PDF, foto o escaneo, máx. 10 MB).', 'Last opp dette dokumentet (PDF, bilde eller skann, maks. 10 MB).', 'Ladda upp detta dokument (PDF, foto eller skanning, max 10 MB).', 'Veuillez téléverser ce document (PDF, photo ou scan, 10 Mo max.).', 'Bitte laden Sie dieses Dokument hoch (PDF, Foto oder Scan, max. 10 MB).'],
    top: ['Support needs a document from you: {t}', 'Support har brug for et dokument fra dig: {t}', 'Tuki tarvitsee sinulta asiakirjan: {t}', 'Soporte necesita un documento tuyo: {t}', 'Kundeservice trenger et dokument fra deg: {t}', 'Supporten behöver ett dokument från dig: {t}', 'Le support a besoin d’un document de votre part : {t}', 'Der Support benötigt ein Dokument von Ihnen: {t}'],
    uploadNow: ['Upload now', 'Upload nu', 'Lähetä nyt', 'Subir ahora', 'Last opp nå', 'Ladda upp nu', 'Téléverser', 'Jetzt hochladen'],
    uploading: ['Uploading…', 'Uploader…', 'Lähetetään…', 'Subiendo…', 'Laster opp…', 'Laddar upp…', 'Envoi…', 'Wird hochgeladen…'],
    sentOk: ['Document sent. Thank you!', 'Dokument sendt. Tak!', 'Asiakirja lähetetty. Kiitos!', 'Documento enviado. ¡Gracias!', 'Dokument sendt. Takk!', 'Dokument skickat. Tack!', 'Document envoyé. Merci !', 'Dokument gesendet. Danke!'],
    tooBig: ['File is too large (max 10 MB)', 'Filen er for stor (maks. 10 MB)', 'Tiedosto on liian suuri (enintään 10 Mt)', 'El archivo es demasiado grande (máx. 10 MB)', 'Filen er for stor (maks. 10 MB)', 'Filen är för stor (max 10 MB)', 'Le fichier est trop volumineux (10 Mo max.)', 'Die Datei ist zu groß (max. 10 MB)'],
    failed: ['Could not send the file. Please try again.', 'Filen kunne ikke sendes. Prøv igen.', 'Tiedoston lähetys epäonnistui. Yritä uudelleen.', 'No se pudo enviar el archivo. Inténtalo de nuevo.', 'Kunne ikke sende filen. Prøv igjen.', 'Det gick inte att skicka filen. Försök igen.', 'Impossible d’envoyer le fichier. Réessayez.', 'Die Datei konnte nicht gesendet werden. Bitte erneut versuchen.'],
    openFail: ['Could not open the file', 'Filen kunne ikke åbnes', 'Tiedostoa ei voitu avata', 'No se pudo abrir el archivo', 'Kunne ikke åpne filen', 'Det gick inte att öppna filen', 'Impossible d’ouvrir le fichier', 'Die Datei konnte nicht geöffnet werden'],
    loading: ['Loading…', 'Indlæser…', 'Ladataan…', 'Cargando…', 'Laster…', 'Laddar…', 'Chargement…', 'Wird geladen…'],
    noPrev: ['No preview for this file type. Download it to view.', 'Ingen forhåndsvisning for denne filtype. Download for at se den.', 'Tälle tiedostotyypille ei ole esikatselua. Lataa se nähdäksesi.', 'Sin vista previa para este tipo de archivo. Descárgalo para verlo.', 'Ingen forhåndsvisning for denne filtypen. Last ned for å se den.', 'Ingen förhandsvisning för den här filtypen. Ladda ned för att visa.', 'Aucun aperçu pour ce type de fichier. Téléchargez-le pour le consulter.', 'Keine Vorschau für diesen Dateityp. Zum Ansehen herunterladen.'],
    newTab: ['Open in new tab', 'Åbn i ny fane', 'Avaa uudessa välilehdessä', 'Abrir en pestaña nueva', 'Åpne i ny fane', 'Öppna i ny flik', 'Ouvrir dans un nouvel onglet', 'In neuem Tab öffnen'],
    close: ['Close', 'Luk', 'Sulje', 'Cerrar', 'Lukk', 'Stäng', 'Fermer', 'Schließen']
  };
  function lang() { try { var l = window.NCI18N && window.NCI18N.lang; return LG.indexOf(l) > -1 ? l : 'en'; } catch (e) { return 'en'; } }
  function T(k, v) {
    var a = K[k], s = a ? (a[LG.indexOf(lang())] || a[0]) : k;
    if (v) for (var p in v) s = s.split('{' + p + '}').join(v[p]);
    return s;
  }

  /* ---------- helpers ---------- */
  var MAX_BYTES = 10 * 1024 * 1024;
  var EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  var origFetch = window.fetch;

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function norm(e) { return String(e == null ? '' : e).trim().toLowerCase(); }
  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function toast(msg, bad) { try { if (typeof window.toast === 'function') window.toast(msg, !!bad); } catch (e) {} }
  function workerUrl() {
    try { if (typeof WORKER_URL !== 'undefined') return WORKER_URL; } catch (e) {}
    return window.WORKER_URL || window.WORKER_LOGIN_URL || 'https://nordic-deposit-checker.otis-790.workers.dev';
  }
  function token() {
    try { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : lsGet('session_token'); } catch (e) { return lsGet('session_token'); }
  }
  function ownEmail() { return norm(lsGet('user_email')); }
  function isAdminSession() { return lsGet('user_role') === 'admin'; }
  function fmtSize(b) {
    b = Number(b) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
    return (b / 1048576).toFixed(2) + ' MB';
  }
  function ago(ts) {
    var s = Math.max(0, Math.round((Date.now() - Number(ts || 0)) / 1000));
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    return Math.floor(s / 86400) + ' d ago';
  }
  function api(action, body) {
    body = body || {};
    body.token = token();
    return fetch(workerUrl() + '?action=' + action, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    }).then(function (r) { return r.json(); });
  }

  /* ---------- file kinds ---------- */
  function extOf(name) { var m = /\.([a-z0-9]{1,6})$/i.exec(String(name || '')); return m ? m[1].toLowerCase() : ''; }
  var MIME_BY_EXT = {
    pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
    html: 'text/html', htm: 'text/html', txt: 'text/plain', csv: 'text/csv', json: 'application/json'
  };
  function kindOf(name, mime) {
    var e = extOf(name), m = String(mime || '').toLowerCase();
    if (!m || m === 'application/octet-stream') m = MIME_BY_EXT[e] || m;
    if (/^image\//.test(m) && m.indexOf('svg') < 0) return 'img';
    if (m === 'application/pdf' || e === 'pdf') return 'pdf';
    if (m === 'text/html' || e === 'html' || e === 'htm') return 'html';
    if (/^text\//.test(m) || e === 'txt' || e === 'csv' || e === 'json') return 'txt';
    if (/word|document/.test(m) || e === 'doc' || e === 'docx') return 'doc';
    if (/sheet|excel/.test(m) || e === 'xls' || e === 'xlsx') return 'xls';
    if (/zip|compressed/.test(m) || e === 'zip') return 'zip';
    return 'file';
  }
  var KIND_LABEL = { img: 'IMG', pdf: 'PDF', html: 'HTML', txt: 'TXT', doc: 'DOC', xls: 'XLS', zip: 'ZIP', file: 'FILE' };
  function mimeFor(name, mime) {
    var m = String(mime || '');
    if (!m || m === 'application/octet-stream') m = MIME_BY_EXT[extOf(name)] || 'application/octet-stream';
    return m;
  }

  /* ---------- state ---------- */
  var state = { req: {}, byName: {}, dismissed: {}, busy: false };

  /* ---------- styles ---------- */
  function injectCss() {
    if (document.getElementById('ncdCss')) return;
    var s = document.createElement('style');
    s.id = 'ncdCss';
    s.textContent =
      /* file card */
      '.ncd-file{display:flex;align-items:center;gap:10px;margin-top:8px;padding:9px 10px;border-radius:14px;background:rgba(8,16,24,.86);border:1px solid rgba(255,255,255,.16);color:#eef5f8;min-width:200px;max-width:100%;box-sizing:border-box;text-align:left;white-space:normal}' +
      '.ncd-ic{flex:none;width:42px;height:46px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:11px;letter-spacing:.4px;color:#fff;background:#64748b}' +
      '.ncd-ic.pdf{background:linear-gradient(135deg,#ef4444,#b91c1c)}.ncd-ic.doc{background:linear-gradient(135deg,#3b82f6,#1d4ed8)}.ncd-ic.xls{background:linear-gradient(135deg,#22c55e,#15803d)}' +
      '.ncd-ic.img{background:linear-gradient(135deg,#a855f7,#6d28d9)}.ncd-ic.zip{background:linear-gradient(135deg,#f59e0b,#b45309)}.ncd-ic.html{background:linear-gradient(135deg,#06b6d4,#0e7490)}.ncd-ic.txt{background:linear-gradient(135deg,#94a3b8,#475569)}' +
      '.ncd-meta{min-width:0;flex:1}.ncd-meta b{display:block;font-size:12.5px;line-height:1.3;color:#fff;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}' +
      '.ncd-meta small{display:block;margin-top:2px;font-size:10.5px;color:#9fb0bd;text-transform:uppercase;letter-spacing:.3px}' +
      '.ncd-acts{display:flex;flex-direction:column;gap:5px;flex:none}' +
      '.ncd-b{border:0;border-radius:9px;padding:6px 11px;font:700 11.5px/1 inherit;font-family:inherit;cursor:pointer;white-space:nowrap;background:#45e6b0;color:#041814;transition:filter .15s,transform .05s}' +
      '.ncd-lab{position:relative;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;text-align:center;user-select:none}.ncd-lab input[type=file]{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:0}.ncd-busy{opacity:.55;pointer-events:none}' +
      '.ncd-b:hover{filter:brightness(1.1)}.ncd-b:active{transform:scale(.97)}.ncd-b[disabled]{opacity:.55;cursor:default}' +
      '.ncd-b.g{background:rgba(255,255,255,.12);color:#e7edf5}.ncd-b.r{background:#ef4444;color:#fff}.ncd-b.y{background:#fbbf24;color:#2b1d00}' +
      /* request card */
      '.ncd-req{margin-top:8px;padding:11px 12px;border-radius:14px;border:1px solid rgba(251,191,36,.45);background:rgba(251,191,36,.1);color:#fef3c7;min-width:200px;max-width:100%;box-sizing:border-box;text-align:left;white-space:normal}' +
      '.ncd-req .ncd-tag{display:inline-flex;align-items:center;gap:6px;font-size:10px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;padding:3px 8px;border-radius:999px;background:#fbbf24;color:#2b1d00}' +
      '.ncd-req .ncd-rt{display:block;margin-top:7px;font-size:14px;font-weight:800;color:#fff;line-height:1.3;word-break:break-word}' +
      '.ncd-req .ncd-rn{display:block;margin-top:3px;font-size:12px;color:inherit;opacity:.9;word-break:break-word}' +
      '.ncd-req .ncd-ra{margin-top:9px;display:flex;gap:8px;flex-wrap:wrap}' +
      '.ncd-req.client.open{border-color:rgba(255,84,100,.65);background:linear-gradient(135deg,rgba(255,60,80,.2),rgba(255,60,80,.08));color:#ffe4e8}' +
      '.ncd-req.client.open .ncd-tag{background:#ff3b50;color:#fff}' +
      '.ncd-req.fulfilled{border-color:rgba(69,230,176,.5);background:rgba(69,230,176,.1);color:#d1fae5}.ncd-req.fulfilled .ncd-tag{background:#45e6b0;color:#041814}' +
      '.ncd-req.cancelled,.ncd-req.closed{border-color:rgba(148,163,184,.4);background:rgba(148,163,184,.1);color:#cbd5e1}.ncd-req.cancelled .ncd-tag,.ncd-req.closed .ncd-tag{background:#64748b;color:#fff}' +
      /* staff bar */
      '.ncd-bar{display:flex;gap:8px;flex-wrap:wrap;padding:8px 12px;background:rgba(11,22,32,.95);border-top:1px solid rgba(69,230,176,.22)}' +
      '.ncd-bb{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:10px;border:1px solid rgba(69,230,176,.4);background:rgba(69,230,176,.13);color:#45e6b0;font:700 12px/1 inherit;font-family:inherit;cursor:pointer}' +
      '.ncd-bb:hover{background:rgba(69,230,176,.25);color:#fff}.ncd-bb[disabled]{opacity:.55;cursor:default}' +
      '.ncd-bb.req{border-color:rgba(251,191,36,.45);background:rgba(251,191,36,.13);color:#fbbf24}.ncd-bb.req:hover{background:rgba(251,191,36,.25);color:#fff}' +
      '.ncd-st{display:flex;align-items:center;gap:8px;padding:8px 12px;font-size:12px;border-top:1px solid rgba(255,255,255,.08);flex-wrap:wrap}' +
      '.ncd-st .tx{flex:1;min-width:140px;min-width:0}.ncd-st b{color:#fff}' +
      '.ncd-st.open{background:rgba(251,191,36,.12);color:#fde68a;border-top-color:rgba(251,191,36,.4)}' +
      '.ncd-st.fulfilled{background:rgba(69,230,176,.12);color:#a7f3d0;border-top-color:rgba(69,230,176,.4)}' +
      '.ncd-st.cancelled{background:rgba(148,163,184,.1);color:#cbd5e1}' +
      /* client banner inside chat */
      '.ncd-att{padding:6px 12px 0;display:flex}.ncd-attb{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px dashed rgba(120,140,170,.55);background:transparent;color:inherit;font-family:inherit;font-size:12.5px;font-weight:600;cursor:pointer;opacity:.9}.ncd-attb:hover{opacity:1;border-color:#62e8c2}.ncd-attb .lg{opacity:.6;font-weight:500}.ncd-attb input{display:none}' +
      '.ncd-cb{display:flex;align-items:center;gap:10px;padding:10px 12px;background:linear-gradient(135deg,rgba(255,60,80,.28),rgba(255,60,80,.12));border-top:1px solid rgba(255,84,100,.6);color:#ffe4e8;font-size:12px}' +
      '.ncd-cb .tx{flex:1;min-width:0}.ncd-cb .tag{display:block;font-size:10px;font-weight:800;letter-spacing:.6px;text-transform:uppercase;color:#ff8a98}' +
      '.ncd-cb b{display:block;color:#fff;font-size:13px;margin:2px 0;word-break:break-word}.ncd-cb span.n{opacity:.9;display:block;word-break:break-word}' +
      /* page banner */
      '#ncdTop{position:fixed;top:10px;left:50%;transform:translateX(-50%);width:calc(100% - 24px);max-width:600px;z-index:9500;display:flex;align-items:center;gap:10px;padding:11px 12px 11px 14px;border-radius:16px;background:linear-gradient(135deg,#ff3b50,#c81e3a);color:#fff;box-shadow:0 14px 40px rgba(200,30,58,.45),0 0 0 1px rgba(255,255,255,.15) inset;font-size:13px;font-weight:600;animation:ncdIn .35s ease}' +
      '#ncdTop .ic{flex:none;font-size:20px}#ncdTop .tx{flex:1;min-width:0;line-height:1.35;word-break:break-word}' +
      '#ncdTop button.go{flex:none;border:0;border-radius:10px;padding:8px 13px;background:#fff;color:#b4152f;font:800 12px/1 inherit;font-family:inherit;cursor:pointer}' +
      '#ncdTop button.x{flex:none;border:0;background:rgba(255,255,255,.18);color:#fff;width:28px;height:28px;border-radius:50%;font-size:16px;line-height:1;cursor:pointer}' +
      '@keyframes ncdIn{from{opacity:0;transform:translate(-50%,-14px)}to{opacity:1;transform:translate(-50%,0)}}' +
      '#chatToggle.ncd-alert{background:linear-gradient(135deg,#ff3b50,#c81e3a)!important;animation:ncdPulse 1.6s infinite}' +
      '@keyframes ncdPulse{0%{box-shadow:0 0 0 0 rgba(255,59,80,.7)}70%{box-shadow:0 0 0 18px rgba(255,59,80,0)}100%{box-shadow:0 0 0 0 rgba(255,59,80,0)}}' +
      '#ncdDot{position:absolute;top:-4px;left:-4px;min-width:22px;height:22px;border-radius:11px;background:#fff;color:#c81e3a;font:800 13px/22px system-ui,sans-serif;text-align:center;box-shadow:0 2px 8px rgba(0,0,0,.35)}' +
      /* dialog + viewer */
      '.ncd-mask{position:fixed;inset:0;background:rgba(3,8,14,.72);z-index:100500;display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(3px)}' +
      '.ncd-dlg{width:100%;max-width:440px;max-height:100%;overflow:auto;background:#0f1720;border:1px solid rgba(251,191,36,.3);border-radius:18px;padding:18px;color:#e7edf5;font-family:inherit;box-shadow:0 30px 80px rgba(0,0,0,.6)}' +
      '.ncd-dlg h3{margin:0 0 4px;font-size:16px;color:#fff}.ncd-dlg p{margin:0 0 12px;font-size:12px;color:#8b95a5;word-break:break-all}' +
      '.ncd-dlg label{display:block;margin:12px 0 5px;font-size:11px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;color:#8b95a5}' +
      '.ncd-chips{display:flex;gap:6px;flex-wrap:wrap}.ncd-chip{border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#e7edf5;border-radius:999px;padding:6px 10px;font:600 12px/1 inherit;font-family:inherit;cursor:pointer}' +
      '.ncd-chip:hover,.ncd-chip.on{border-color:#fbbf24;background:rgba(251,191,36,.18);color:#fde68a}' +
      '.ncd-in{width:100%;box-sizing:border-box;padding:10px 12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:10px;color:#e7edf5;font:13px/1.4 inherit;font-family:inherit;outline:none}' +
      '.ncd-in:focus{border-color:#fbbf24}textarea.ncd-in{resize:vertical;min-height:62px}' +
      '.ncd-note{margin-top:10px;padding:8px 10px;border-radius:10px;background:rgba(251,191,36,.1);color:#fde68a;font-size:11.5px}' +
      '.ncd-row{display:flex;gap:8px;margin-top:16px}.ncd-row .ncd-b{flex:1;padding:12px;font-size:13px}' +
      '.ncd-vw{position:fixed;inset:0;z-index:100600;background:rgba(3,8,14,.92);display:flex;flex-direction:column}' +
      '.ncd-vh{display:flex;align-items:center;gap:8px;padding:10px 12px;background:#0b1219;border-bottom:1px solid rgba(255,255,255,.1);color:#fff}' +
      '.ncd-vh .nm{flex:1;min-width:0;font-size:13px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.ncd-vb{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;-webkit-overflow-scrolling:touch}' +
      '.ncd-vb iframe{width:100%;height:100%;border:0;background:#fff}' +
      '.ncd-vb img{max-width:100%;max-height:100%;object-fit:contain}' +
      '.ncd-vb pre{margin:0;padding:16px;width:100%;height:100%;box-sizing:border-box;overflow:auto;color:#e7edf5;font:12.5px/1.5 ui-monospace,monospace;white-space:pre-wrap;word-break:break-word;align-self:flex-start}' +
      '.ncd-vb .msg{color:#cbd5e1;text-align:center;padding:30px;font-size:14px}' +
      '@media (max-width:520px){.ncd-acts{flex-direction:row}.ncd-file{flex-wrap:wrap}.ncd-acts{width:100%}.ncd-acts .ncd-b{flex:1;padding:9px}' +
      '#adminChatModal{padding:0!important}#adminChatModal>div{height:100vh!important;height:100dvh!important;max-height:100dvh!important;max-width:none!important;border-radius:0!important}' +
      '#adminChatModal .nc-qr{flex-wrap:nowrap!important;overflow-x:auto;padding-bottom:8px;-webkit-overflow-scrolling:touch}#adminChatModal .nc-qr button,#adminChatModal .nc-qr select{flex:none;white-space:nowrap}' +
      '.ncd-bar{flex-wrap:nowrap;padding:8px}.ncd-bb{flex:1;justify-content:center;padding:10px 6px;font-size:12.5px}.ncd-bb .lg{display:none}.ncd-st{padding:7px 10px;font-size:11.5px}}';
    document.head.appendChild(s);
  }

  /* ---------- get / open / download a file ---------- */
  var blobs = {};
  function dataUrlToBlob(du) {
    return fetch(du).then(function (r) { return r.blob(); }).catch(function () {
      var p = du.split(','), mime = (/data:([^;]+)/.exec(p[0]) || [])[1] || 'application/octet-stream';
      var bin = atob(p[1]), u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return new Blob([u8], { type: mime });
    });
  }
  function fetchFileData(meta) {
    /* try the address on the card first, then the open conversation, then our own: one of them always matches the file's owner */
    var tries = [], seen = {};
    [meta.email, staffEmail(), window.adminViewingEmail ? norm(window.adminViewingEmail) : '', ''].forEach(function (e) {
      e = norm(e); if (!seen[e]) { seen[e] = 1; tries.push(e); }
    });
    var lastErr = 'no answer', i = 0;
    function next() {
      if (i >= tries.length) return Promise.reject(new Error(lastErr));
      var em = tries[i++];
      return api('getChatFile', { email: em || undefined, key: meta.key }).then(function (d) {
        if (d && d.ok && d.dataUrl) return d;
        lastErr = (d && d.error) || 'empty answer';
        return next();
      }, function (e) { lastErr = (e && e.message) || 'network error'; return next(); });
    }
    return next();
  }
  function getBlob(meta) {
    if (blobs[meta.key]) return Promise.resolve(blobs[meta.key]);
    return fetchFileData(meta).then(function (d) {
      return dataUrlToBlob(d.dataUrl);
    }).then(function (b) {
      var mime = mimeFor(meta.name, b.type || meta.mime);
      if (b.type !== mime) b = new Blob([b], { type: mime });
      var url = URL.createObjectURL(b);
      blobs[meta.key] = { blob: b, url: url, mime: mime };
      return blobs[meta.key];
    });
  }
  function saveBlob(b, name) {
    var a = document.createElement('a');
    a.href = b.url; a.download = name || 'document';
    document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); }, 200);
  }
  function download(meta, btn) {
    var old = btn && btn.textContent;
    if (btn) { btn.disabled = true; btn.textContent = '…'; }
    getBlob(meta).then(function (b) { saveBlob(b, meta.name); })
      .catch(function (e) { toast(T('openFail') + ': ' + ((e && e.message) || ''), true); try { console.error('[chat-docs] download failed', meta.key, e); } catch (x) {} })
      .then(function () { if (btn) { btn.disabled = false; btn.textContent = old; } });
  }

  function closeViewer() {
    var v = document.getElementById('ncdViewer');
    if (v) v.remove();
    document.removeEventListener('keydown', viewerKey, true);
  }
  function viewerKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeViewer(); } }
  function openViewer(meta) {
    closeViewer();
    var kind = kindOf(meta.name, meta.mime);
    var v = document.createElement('div');
    v.id = 'ncdViewer'; v.className = 'ncd-vw';
    v.innerHTML =
      '<div class="ncd-vh"><div class="nm">' + esc(meta.name) + '</div>' +
      '<button type="button" class="ncd-b" data-v="dl">' + esc(T('download')) + '</button>' +
      '<button type="button" class="ncd-b g" data-v="tab">' + esc(T('newTab')) + '</button>' +
      '<button type="button" class="ncd-b g" data-v="x" aria-label="' + esc(T('close')) + '">✕</button></div>' +
      '<div class="ncd-vb"><div class="msg">' + esc(T('loading')) + '</div></div>';
    document.body.appendChild(v);
    document.addEventListener('keydown', viewerKey, true);
    var body = v.querySelector('.ncd-vb'), cur = null;
    v.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v]') : null;
      if (!b) return;
      var a = b.getAttribute('data-v');
      if (a === 'x') closeViewer();
      else if (a === 'dl' && cur) saveBlob(cur, meta.name);
      else if (a === 'tab' && cur) window.open(cur.url, '_blank');
    });
    getBlob(meta).then(function (b) {
      cur = b;
      if (!document.getElementById('ncdViewer')) return;
      if (kind === 'img') body.innerHTML = '<img alt="' + esc(meta.name) + '" src="' + b.url + '">';
      else if (kind === 'pdf') body.innerHTML = '<iframe title="' + esc(meta.name) + '" src="' + b.url + '"></iframe>';
      else if (kind === 'html') body.innerHTML = '<iframe title="' + esc(meta.name) + '" sandbox="" src="' + b.url + '"></iframe>';
      else if (kind === 'txt') {
        b.blob.text().then(function (t) { body.innerHTML = '<pre></pre>'; body.firstChild.textContent = t.slice(0, 400000); });
      } else body.innerHTML = '<div class="msg">' + esc(T('noPrev')) + '</div>';
    }).catch(function (e) {
      body.innerHTML = '<div class="msg">' + esc(T('openFail')) + '<br><small style="opacity:.7">' + esc((e && e.message) || '') + '</small></div>';
      try { console.error('[chat-docs] open failed', meta.key, e); } catch (x) {}
    });
  }

  /* ---------- upload ---------- */
  function readAsDataUrl(file) {
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res(r.result); };
      r.onerror = function () { rej(new Error('read')); };
      r.readAsDataURL(file);
    });
  }
  function setReq(email, req) {
    email = norm(email);
    if (!email || req === undefined) return;
    state.req[email] = req || null;
  }
  function sendFile(file, email, btn, staff) {
    if (!file || state.busy) return;
    if (file.size > MAX_BYTES) { toast(staff ? 'File is too large (max 10 MB)' : T('tooBig'), true); return; }
    if (!file.size) { toast(staff ? 'The file is empty' : T('failed'), true); return; }
    state.busy = true;
    if (btn) btn.classList.add('ncd-busy');
    toast(staff ? 'Uploading ' + file.name + '…' : T('uploading'));
    readAsDataUrl(file).then(function (b64) {
      return api('sendChatFile', {
        email: email || undefined, fileName: file.name, mimeType: file.type || mimeFor(file.name),
        dataBase64: b64, clientMsgId: 'doc_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7)
      });
    }).then(function (d) {
      if (!d || !d.ok) { toast((d && d.error) || (staff ? 'Failed to send document' : T('failed')), true); return; }
      setReq(email || ownEmail(), d.docRequest);
      toast(staff ? 'Document sent' : T('sentOk'));
      try { window.dispatchEvent(new Event('focus')); } catch (e) {}      // chat-fix polls on focus: shows the message now
      refresh();
    }).catch(function () {
      toast(staff ? 'Connection error while sending the file' : T('failed'), true);
    }).then(function () {
      state.busy = false;
      if (btn) btn.classList.remove('ncd-busy');
    });
  }
  var ACCEPT = '.pdf,.html,.htm,.doc,.docx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp,.zip,image/*';
  /* A real <label> around a hidden <input type=file>: the browser opens the file dialog by itself,
     no script has to "click" anything, so no other handler on the page can swallow it. */
  function pickLabel(cls, ctx, inner) {
    return '<label class="' + cls + ' ncd-lab"><input type="file" data-ncd-pick="' + ctx + '" accept="' + ACCEPT + '">' + inner + '</label>';
  }
  function pickFile(email, btn, staff) {
    var inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = ACCEPT;
    inp.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(inp);
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      setTimeout(function () { inp.remove(); }, 1000);
      if (f) sendFile(f, email, btn, staff);
    };
    inp.click();
  }

  /* ---------- request dialog (staff) ---------- */
  var PRESETS = ['ID document (front and back)', 'Selfie holding your ID', 'Proof of address', 'Bank statement', 'Proof of source of funds', 'Signed agreement'];
  function closeDlg() { var d = document.getElementById('ncdReqDlg'); if (d) d.remove(); }
  function openRequestDialog(email) {
    if (!email) { toast('Open a client conversation first', true); return; }
    closeDlg();
    var cur = state.req[norm(email)];
    var m = document.createElement('div');
    m.id = 'ncdReqDlg'; m.className = 'ncd-mask';
    m.innerHTML =
      '<div class="ncd-dlg" role="dialog" aria-modal="true"><h3>📋 Request a document</h3><p>' + esc(email) + '</p>' +
      '<label>Quick pick</label><div class="ncd-chips">' +
      PRESETS.map(function (p) { return '<button type="button" class="ncd-chip" data-p="' + esc(p) + '">' + esc(p) + '</button>'; }).join('') + '</div>' +
      '<label>Document name *</label><input class="ncd-in" id="ncdRT" maxlength="100" placeholder="e.g. Bank statement (last 3 months)" autocomplete="off">' +
      '<label>Note for the client (optional)</label><textarea class="ncd-in" id="ncdRN" maxlength="240" placeholder="What exactly should be on it, which format, by when…"></textarea>' +
      (cur && cur.status === 'open' ? '<div class="ncd-note">There is already an open request: <b>' + esc(cur.title) + '</b>. A new request replaces it.</div>' : '') +
      '<div class="ncd-row"><button type="button" class="ncd-b g" data-r="cancel">Cancel</button><button type="button" class="ncd-b y" data-r="send">Send request</button></div></div>';
    document.body.appendChild(m);
    var t = m.querySelector('#ncdRT'), n = m.querySelector('#ncdRN');
    setTimeout(function () { try { t.focus(); } catch (e) {} }, 50);
    m.addEventListener('click', function (e) {
      if (e.target === m) { closeDlg(); return; }
      var chip = e.target.closest ? e.target.closest('[data-p]') : null;
      if (chip) {
        t.value = chip.getAttribute('data-p');
        [].forEach.call(m.querySelectorAll('.ncd-chip'), function (c) { c.classList.toggle('on', c === chip); });
        return;
      }
      var b = e.target.closest ? e.target.closest('[data-r]') : null;
      if (!b) return;
      if (b.getAttribute('data-r') === 'cancel') { closeDlg(); return; }
      var title = t.value.trim();
      if (!title) { t.focus(); t.style.borderColor = '#ef4444'; return; }
      b.disabled = true; b.textContent = 'Sending…';
      api('requestChatDoc', { email: email, title: title, note: n.value.trim() }).then(function (d) {
        if (!d || !d.ok) { toast((d && d.error) || 'Failed to request the document', true); b.disabled = false; b.textContent = 'Send request'; return; }
        setReq(email, d.docRequest);
        closeDlg();
        toast('Request sent to ' + email);
        refresh();
      }).catch(function () { toast('Network error', true); b.disabled = false; b.textContent = 'Send request'; });
    });
    m.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDlg(); });
  }
  function cancelRequest(email, btn) {
    if (btn) btn.disabled = true;
    api('requestChatDoc', { email: email, cancel: true }).then(function (d) {
      if (!d || !d.ok) { toast((d && d.error) || 'Could not cancel', true); return; }
      if (d.docRequest && d.docRequest.status !== 'cancelled' && d.docRequest.status !== 'fulfilled') {
        toast('Deploy the latest worker.js to enable cancelling', true);
      }
      setReq(email, d.docRequest);
      toast('Request cancelled');
      refresh();
    }).catch(function () { toast('Network error', true); }).then(function () { if (btn) btn.disabled = false; });
  }

  /* ---------- message hooks (called by chat-fix.js while it renders) ---------- */
  function fileMetaOf(m, email) {
    var f = m && m.file;
    if (!f || !f.key) return null;
    return { key: f.key, name: f.name || 'document', size: f.size, mime: f.mime || '', email: email || '' };
  }
  function fileCardHtml(meta) {
    var kind = kindOf(meta.name, meta.mime), ext = extOf(meta.name);
    return '<div class="ncd-file" data-ncd-file="1" data-key="' + esc(meta.key) + '" data-name="' + esc(meta.name) + '" data-mime="' + esc(meta.mime) + '" data-email="' + esc(meta.email) + '">' +
      '<div class="ncd-ic ' + kind + '">' + esc(KIND_LABEL[kind]) + '</div>' +
      '<div class="ncd-meta"><b>' + esc(meta.name) + '</b><small>' + esc((ext || 'file').toUpperCase()) + ' · ' + fmtSize(meta.size) + '</small></div>' +
      '<div class="ncd-acts"><button type="button" class="ncd-b" data-ncd="open">' + esc(T('open')) + '</button>' +
      '<button type="button" class="ncd-b g" data-ncd="dl">' + esc(T('download')) + '</button></div></div>';
  }
  function statusOf(rid, email) {
    var cur = state.req[norm(email)];
    if (cur && cur.id === rid) return { status: cur.status, file: cur.file || null };
    return { status: 'closed', file: null };
  }
  function reqInner(snap, st, forStaff, email) {
    var tag, actions = '';
    if (st.status === 'open') {
      tag = forStaff ? '⏳ Waiting for client' : '⚠ ' + T('action');
      if (!forStaff) actions = '<div class="ncd-ra">' + pickLabel('ncd-b r', 'client', '📤 ' + esc(T('upload'))) + '</div>';
      else actions = '<div class="ncd-ra"><button type="button" class="ncd-b g" data-ncd="cancelreq">Cancel request</button></div>';
    } else if (st.status === 'fulfilled') {
      tag = '✓ ' + (forStaff ? 'Received' : T('received'));
      if (st.file && st.file.key) {
        actions = '<div class="ncd-ra"><button type="button" class="ncd-b" data-ncd="openreq" data-key="' + esc(st.file.key) + '" data-name="' + esc(st.file.name || '') + '" data-mime="' + esc(st.file.mime || '') + '" data-email="' + esc(forStaff ? email : '') + '">' + esc(T('open')) + ' · ' + esc(st.file.name || '') + '</button></div>';
      }
    } else if (st.status === 'cancelled') tag = forStaff ? 'Cancelled' : T('cancelled');
    else tag = forStaff ? 'Closed' : T('closed');
    return '<span class="ncd-tag">' + esc(tag) + '</span>' +
      '<span class="ncd-rt">📋 ' + esc(snap.title || '') + '</span>' +
      (snap.note ? '<span class="ncd-rn">' + esc(snap.note) + '</span>'
        : (st.status === 'open' && !forStaff ? '<span class="ncd-rn">' + esc(T('pleaseUp')) + '</span>' : '')) + actions;
  }
  function reqCardHtml(m, email) {
    var snap = m.docReq, forStaff = !!email || isAdminSession() || !!window.adminViewingEmail;
    var who = email || (window.adminViewingEmail ? norm(window.adminViewingEmail) : ownEmail());
    var st = statusOf(snap.id, who);
    return '<div class="ncd-req ' + (forStaff ? 'staff' : 'client') + ' ' + st.status + '" data-ncd-req="' + esc(snap.id) + '" data-snap="' + esc(JSON.stringify({ title: snap.title, note: snap.note })) + '" data-email="' + esc(email || '') + '">' +
      reqInner(snap, st, forStaff, who) + '</div>';
  }
  function extra(m, email) {
    try {
      if (!m) return '';
      var out = '';
      var fm = fileMetaOf(m, email);
      if (fm) {
        out += fileCardHtml(fm);
        state.byName[norm(email || ownEmail()) + '|' + fm.name] = fm;
      }
      if (m.docReq && m.docReq.id) out += reqCardHtml(m, email);
      return out;
    } catch (e) { return ''; }
  }
  function tidy(root) {
    try {
      [].forEach.call((root || document).querySelectorAll('.ncd-file,.ncd-req'), function (card) {
        var bub = card.parentNode;
        if (!bub || bub.__ncdTidy === card) return;
        var n = bub.firstChild;
        while (n && n.nodeType !== 3) n = n.nextSibling;
        if (!n) return;
        var tx = String(n.nodeValue || '').trim();
        if (card.classList.contains('ncd-file')) {
          if (tx === '📎 ' + card.getAttribute('data-name') || tx === '📎') n.parentNode.removeChild(n);
        } else if (/^📋\s*Document requested/i.test(tx)) n.parentNode.removeChild(n);
      });
    } catch (e) {}
  }
  var prevImg = window.__ncImg, prevHyd = window.__ncImgHydrate;
  window.__ncImg = function (m, email) {
    var base = '';
    try { base = typeof prevImg === 'function' ? prevImg.apply(this, arguments) : ''; } catch (e) {}
    return (base || '') + extra(m, email);
  };
  window.__ncImgHydrate = function (root) {
    try { if (typeof prevHyd === 'function') prevHyd.apply(this, arguments); } catch (e) {}
    tidy(root);
  };

  /* ---------- live status of the cards already on screen ---------- */
  function refreshCards() {
    [].forEach.call(document.querySelectorAll('.ncd-req[data-ncd-req]'), function (el) {
      var rid = el.getAttribute('data-ncd-req'), snap = {};
      try { snap = JSON.parse(el.getAttribute('data-snap') || '{}'); } catch (e) {}
      var em = el.getAttribute('data-email') || '';
      var forStaff = el.classList.contains('staff');
      var who = em || (window.adminViewingEmail ? norm(window.adminViewingEmail) : ownEmail());
      var st = statusOf(rid, who);
      var sig = st.status + '|' + (st.file && st.file.key || '') + '|' + lang();
      if (el.getAttribute('data-sig') === sig) return;
      el.setAttribute('data-sig', sig);
      el.className = 'ncd-req ' + (forStaff ? 'staff' : 'client') + ' ' + st.status;
      el.innerHTML = reqInner(snap, st, forStaff, who);
    });
  }

  /* ---------- clicks ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('[data-ncd]') : null;
    if (!b) return;
    var act = b.getAttribute('data-ncd');
    e.preventDefault(); e.stopPropagation();
    var card = b.closest('.ncd-file');
    var meta = null;
    if (act === 'open' || act === 'dl') {
      if (!card) return;
      meta = { key: card.getAttribute('data-key'), name: card.getAttribute('data-name'), mime: card.getAttribute('data-mime'), email: card.getAttribute('data-email') };
      if (act === 'open') openViewer(meta); else download(meta, b);
    } else if (act === 'openreq') {
      openViewer({ key: b.getAttribute('data-key'), name: b.getAttribute('data-name') || 'document', mime: b.getAttribute('data-mime'), email: b.getAttribute('data-email') });
    } else if (act === 'closereq') {
      var st0 = b.closest('.ncd-st'), rid = st0 && st0.getAttribute('data-rid');
      if (rid) { disAdd(rid); var sl = b.closest('.ncd-stl'); if (sl) { sl.innerHTML = ''; sl.removeAttribute('data-sig'); } }
    } else if (act === 'cancelreq') {
      var holder = b.closest('.ncd-req'), em = (holder && holder.getAttribute('data-email')) || staffEmail();
      if (em) cancelRequest(em, b);
    }
  }, true);

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (!t || !t.hasAttribute || !t.hasAttribute('data-ncd-pick')) return;
    var f = t.files && t.files[0], staff = t.getAttribute('data-ncd-pick') === 'staff', lab = t.closest('label');
    t.value = '';
    if (!f) return;
    var email;
    if (staff) {
      var host = t.closest('.ncd-staff');
      email = (host && host.getAttribute('data-email')) || staffEmail();
      if (!email) { toast('Open a client conversation first', true); return; }
    } else email = window.adminViewingEmail ? norm(window.adminViewingEmail) : ownEmail();
    sendFile(f, email, lab, staff);
  }, true);

  /* ---------- fetch hook: learn request status and files from every chat answer ---------- */
  if (origFetch && !origFetch.__ncdWrapped) {
    var wrapped = function (url, opts) {
      var p = origFetch.apply(this, arguments), u = '';
      try {
        u = String(typeof url === 'string' ? url : (url && url.url) || '');
        if (/action=(getChat|sendChatFile|requestChatDoc)\b/.test(u)) {
          var bodyEmail = '';
          try { if (opts && typeof opts.body === 'string') bodyEmail = norm((JSON.parse(opts.body) || {}).email); } catch (e) {}
          p.then(function (res) {
            return res.clone().json().then(function (d) {
              if (!d || !d.ok) return;
              var em = norm(d.email) || bodyEmail || (window.adminViewingEmail ? norm(window.adminViewingEmail) : ownEmail());
              if (d.docRequest !== undefined) setReq(em, d.docRequest);
              if (Array.isArray(d.chat)) d.chat.forEach(function (m) { if (m && m.file && m.file.key) state.byName[em + '|' + m.file.name] = { key: m.file.key, name: m.file.name, size: m.file.size, mime: m.file.mime, email: em === ownEmail() ? '' : em }; });
              schedule();
            }).catch(function () {});
          }).catch(function () {});
        }
      } catch (e) {}
      return p;
    };
    wrapped.__ncdWrapped = true;
    window.fetch = wrapped;
  }

  /* ---------- who is the conversation about (staff) ---------- */
  var STRICT_EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  function staffEmail() {
    var m = document.getElementById('adminChatModal');
    if (m) {
      /* the header's first block holds only the address; reading the whole modal text glued "End chat" onto it */
      var h = m.firstElementChild && m.firstElementChild.firstElementChild && m.firstElementChild.firstElementChild.firstElementChild;
      var t = h ? String(h.textContent || '').trim() : '';
      if (STRICT_EMAIL.test(t)) return norm(t);
      var any = (m.textContent || '').slice(0, 300).split(/\s+/);
      for (var i = 0; i < any.length; i++) { if (STRICT_EMAIL.test(any[i])) return norm(any[i]); }
    }
    if (window.adminViewingEmail) return norm(window.adminViewingEmail);
    var ch = $('#agd .agd-ch .e');
    if (ch) { var g = String(ch.textContent || '').trim(); if (STRICT_EMAIL.test(g)) return norm(g); }
    return '';
  }

  /* ---------- staff bar: admin modal, agent desk, client panel in "view as" mode ---------- */
  function disIds() { try { var a = JSON.parse(localStorage.getItem('ncd_dis') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function disAdd(id) { try { var a = disIds(); if (a.indexOf(id) < 0) a.unshift(id); localStorage.setItem('ncd_dis', JSON.stringify(a.slice(0, 200))); } catch (e) { } }
  function mountStaffBar(anchor, email) {
    if (!anchor || !anchor.parentNode) return;
    var wrap = anchor.parentNode;
    var host = wrap.querySelector(':scope > .ncd-staff');
    if (!host) {
      host = document.createElement('div');
      host.className = 'ncd-staff';
      host.innerHTML = '<div class="ncd-stl"></div><div class="ncd-bar">' +
        pickLabel('ncd-bb', 'staff', '📎 Send document<span class="lg"> (PDF, HTML…)</span>') +
        '<button type="button" class="ncd-bb req" data-sb="req">📋 Request document</button></div>';
      wrap.insertBefore(host, anchor);
      host.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-sb]') : null;
        if (!b) return;
        e.preventDefault(); e.stopPropagation();
        var em = host.getAttribute('data-email') || staffEmail();
        if (!em) { toast('Open a client conversation first', true); return; }
        if (b.getAttribute('data-sb') === 'req') openRequestDialog(em);
      });
    }
    host.setAttribute('data-email', email || '');
    var cur = state.req[norm(email)], stl = host.querySelector('.ncd-stl'), html = '', sig;
    if (cur && cur.id) {
      var __dis = cur.status === 'fulfilled' && disIds().indexOf(cur.id) > -1; sig = (__dis ? 'x' : '') + cur.id + '|' + cur.status + '|' + (cur.file && cur.file.key || '') + '|' + Math.floor(Date.now() / 60000);
      if (stl.getAttribute('data-sig') !== sig) {
        stl.setAttribute('data-sig', sig);
        if (cur.status === 'open') html = '<div class="ncd-st open"><div class="tx">⏳ Waiting for the client: <b>' + esc(cur.title) + '</b> · requested ' + esc(ago(cur.createdAt)) + '</div><button type="button" class="ncd-b g" data-ncd="cancelreq">Cancel request</button></div>';
        else if (cur.status === 'fulfilled') html = __dis ? '' : '<div class="ncd-st fulfilled" data-rid="' + esc(cur.id) + '"><div class="tx">✅ Received: <b>' + esc(cur.title) + '</b>' + (cur.file ? ' · ' + esc(cur.file.name) : '') + '</div>' +
          (cur.file && cur.file.key ? '<button type="button" class="ncd-b" data-ncd="openreq" data-key="' + esc(cur.file.key) + '" data-name="' + esc(cur.file.name || '') + '" data-mime="' + esc(cur.file.mime || '') + '" data-email="' + esc(email) + '">Open</button>' : '') + '<button type="button" class="ncd-b g ncd-x" data-ncd="closereq" title="Done, hide this">✕ Close</button></div>';
        else if (cur.status === 'cancelled') html = '<div class="ncd-st cancelled"><div class="tx">Request cancelled: ' + esc(cur.title) + '</div></div>';
        stl.innerHTML = html;
        stl.setAttribute('data-email', email);
      }
    } else if (stl.innerHTML) { stl.innerHTML = ''; stl.removeAttribute('data-sig'); }
  }
  function mountStaff() {
    var email, a;
    var modal = document.getElementById('adminChatModal');
    if (modal && (a = modal.querySelector('#adminChatInput'))) {
      email = staffEmail();
      mountStaffBar(a.parentNode, email);
    }
    var agd = $('#agd .agd-cmp');
    if (agd) mountStaffBar(agd, staffEmail());
    if (window.adminViewingEmail) {
      var iw = $('#chatConversation .chat-input-wrap');
      if (iw) mountStaffBar(iw, norm(window.adminViewingEmail));
    }
  }

  /* ---------- Agent Desk file cards (it draws its own bubbles) ---------- */
  function enhanceDesk() {
    var em = staffEmail();
    [].forEach.call(document.querySelectorAll('#agdMsgs .agd-m'), function (el) {
      if (el.querySelector('.ncd-file')) return;
      var tx = (el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.nodeValue : el.textContent || '').trim();
      var mm = /^📎\s+(.+?)(?:\n|$)/.exec(tx);
      if (!mm) return;
      var meta = state.byName[em + '|' + mm[1].trim()];
      if (!meta) return;
      el.insertAdjacentHTML('beforeend', fileCardHtml(meta));
    });
  }

  /* ---------- client: red alerts ---------- */
  function isChatOpen() { var p = document.getElementById('chatPanel'); return !!p && p.style.display === 'flex'; }
  function clientOpenReq() {
    if (isAdminSession() || window.adminViewingEmail) return null;
    var r = state.req[ownEmail()];
    return r && r.status === 'open' ? r : null;
  }
  function seenGet() { try { return JSON.parse(lsGet('nc_docreq_seen') || '{}'); } catch (e) { return {}; } }
  window.NCSendDoc = function (file, email) { sendFile(file, email || (window.adminViewingEmail ? norm(window.adminViewingEmail) : ownEmail()), null, false); };
  /* always-available attach bar for clients (no open request needed) */
  function attachBar() {
    var ab = document.getElementById('ncdAtt'), iw = $('#chatConversation .chat-input-wrap');
    if (isAdminSession() || window.adminViewingEmail || !iw || !isChatOpen()) { if (ab) ab.remove(); return; }
    if (ab && ab.getAttribute('data-l') === lang()) return;
    if (ab) ab.remove();
    ab = document.createElement('div'); ab.id = 'ncdAtt'; ab.className = 'ncd-att'; ab.setAttribute('data-l', lang());
    ab.innerHTML = pickLabel('ncd-attb', 'client', '📎 ' + esc(T('attach')) + '<span class="lg"> · PDF, JPG, PNG</span>');
    iw.parentNode.insertBefore(ab, iw);
  }
  function clientAlerts() {
    var r = clientOpenReq(), tog = document.getElementById('chatToggle'), top = document.getElementById('ncdTop');
    var dot = document.getElementById('ncdDot');
    if (!r) {
      if (tog) tog.classList.remove('ncd-alert');
      if (dot) dot.remove();
      if (top) top.remove();
      var cb0 = document.getElementById('ncdChatBar'); if (cb0) cb0.remove();
      attachBar();
      return;
    }
    /* one in-app notification + sound per new request */
    var seen = seenGet();
    if (!seen[r.id]) {
      seen[r.id] = 1;
      try { var ks = Object.keys(seen); if (ks.length > 30) delete seen[ks[0]]; } catch (e) {}
      lsSet('nc_docreq_seen', JSON.stringify(seen));
      try { if (typeof window.addNotification === 'function') window.addNotification(T('reqTitle') + ': ' + r.title, '📋'); } catch (e) {}
      try { if (typeof window.playChatSound === 'function') window.playChatSound(); } catch (e) {}
    }
    if (tog) {
      tog.classList.add('ncd-alert');
      if (!dot) { dot = document.createElement('span'); dot.id = 'ncdDot'; dot.textContent = '1'; tog.appendChild(dot); }
      dot.style.display = isChatOpen() ? 'none' : '';
    }
    /* page banner: only while the chat is closed and not dismissed */
    var showTop = !isChatOpen() && !state.dismissed[r.id];
    if (showTop && document.body) {
      var txt = T('top', { t: r.title });
      if (!top) {
        top = document.createElement('div');
        top.id = 'ncdTop';
        top.setAttribute('role', 'alert');
        top.innerHTML = '<span class="ic">📋</span><div class="tx"></div><button type="button" class="go"></button><button type="button" class="x" aria-label="' + esc(T('close')) + '">×</button>';
        top.querySelector('.go').onclick = function () {
          try { if (typeof window.toggleChat === 'function') window.toggleChat(); } catch (e) {}
          setTimeout(function () { var u = document.querySelector('#ncdChatBar .ncd-lab'); if (u) { try { u.scrollIntoView({ block: 'nearest' }); } catch (e) {} } }, 400);
        };
        top.querySelector('.x').onclick = function () { state.dismissed[r.id] = 1; top.remove(); };
        document.body.appendChild(top);
      }
      top.querySelector('.tx').textContent = txt;
      top.querySelector('.go').textContent = T('uploadNow');
    } else if (top) top.remove();
    var ab0 = document.getElementById('ncdAtt'); if (ab0) ab0.remove();
    /* banner inside the chat, above the composer */
    var iw = $('#chatConversation .chat-input-wrap'), cb = document.getElementById('ncdChatBar');
    if (iw && isChatOpen()) {
      if (!cb) {
        cb = document.createElement('div');
        cb.id = 'ncdChatBar'; cb.className = 'ncd-cb';
        iw.parentNode.insertBefore(cb, iw);
      }
      var s2 = r.id + '|' + lang();
      if (cb.getAttribute('data-sig') !== s2) {
        cb.setAttribute('data-sig', s2);
        cb.innerHTML = '<div class="tx"><span class="tag">⚠ ' + esc(T('action')) + '</span><b>📋 ' + esc(r.title) + '</b><span class="n">' + esc(r.note || T('pleaseUp')) + '</span></div>' +
          pickLabel('ncd-b r', 'client', '📤 ' + esc(T('upload')));
      }
    } else if (cb) cb.remove();
  }

  /* ---------- no more blinking ----------
     app.legacy.js calls window.renderChatMessages() every 2 seconds and an older chat-fix.js rebuilt the
     whole list each time: cards, photos and the request box vanished and came back. Skip the call when
     nothing in the conversation changed (works with old and new chat-fix.js). */
  (function () {
    var orig = window.renderChatMessages, lastSig = '';
    if (typeof orig !== 'function' || orig.__ncdCalm) return;
    var calm = function () {
      try {
        var st = window.st || {}, box = document.getElementById('chatMessages');
        var sig = String(window.adminViewingEmail || ownEmail()) + '|' + (window._adminTyping ? 'T' : '') + '|' + (st.chat || []).map(function (m) {
          return (m.id || m.clientMsgId) + (m.read ? 'r' : '') + (m._sending ? 's' : '') + (m._failed ? 'f' : '') + ':' + String(m.text || '').length;
        }).join(';');
        if (sig === lastSig && box && box.childNodes.length) return;
        lastSig = sig;
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    calm.__ncdCalm = true;
    window.renderChatMessages = calm;
  })();

  /* ---------- loop ---------- */
  var timer = 0;
  function refresh() {
    try {
      injectCss();
      mountStaff();
      enhanceDesk();
      refreshCards();
      clientAlerts();
      tidy(document);
    } catch (e) {}
  }
  function schedule() { clearTimeout(timer); timer = setTimeout(refresh, 40); }
  setInterval(refresh, 1200);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) schedule(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh); else refresh();

  window.NCChatDocs = { sendFile: sendFile, openViewer: openViewer, request: openRequestDialog, state: state };
})();

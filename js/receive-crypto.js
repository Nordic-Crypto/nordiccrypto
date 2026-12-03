/* receive-crypto.js v4 (all coins + networks, animations) — based on v3 — "Receive crypto" as a full sidebar PAGE (#receive / #rcPage).
   Shows the client's BTC/ETH deposit addresses any time with a big QR, copyable address and
   network warning. Addresses come from the same source as the deposit flow (window.getDepositWallet).
   Read-only, never moves money. 8 languages, dark/light, responsive to phones. No modal. */
(function () {
  'use strict';
  if (window.__ncRecv) return; window.__ncRecv = 1;

  var LG = ['en', 'da', 'fi', 'es', 'no', 'sv', 'fr', 'de'];
  var K = {
    title: ['Receive crypto', 'Modtag krypto', 'Vastaanota kryptoa', 'Recibir cripto', 'Motta krypto', 'Ta emot krypto', 'Recevoir des cryptos', 'Krypto empfangen'],
    sub: ['Send crypto to these addresses to top up your account', 'Send krypto til disse adresser for at fylde din konto op', 'Lähetä kryptoa näihin osoitteisiin täydentääksesi tiliäsi', 'Envía cripto a estas direcciones para recargar tu cuenta', 'Send krypto til disse adressene for å fylle på kontoen', 'Skicka krypto till dessa adresser för att fylla på kontot', 'Envoyez des cryptos à ces adresses pour recharger votre compte', 'Sende Krypto an diese Adressen, um dein Konto aufzuladen'],
    addr: ['Your {c} deposit address', 'Din {c}-indbetalingsadresse', '{c}-talletusosoitteesi', 'Tu dirección de depósito {c}', 'Din {c}-innskuddsadresse', 'Din {c}-insättningsadress', 'Votre adresse de dépôt {c}', 'Ihre {c}-Einzahlungsadresse'],
    scan: ['Scan the QR or copy the address below', 'Scan QR-koden eller kopiér adressen nedenfor', 'Skannaa QR tai kopioi osoite alta', 'Escanea el QR o copia la dirección de abajo', 'Skann QR-koden eller kopier adressen under', 'Skanna QR-koden eller kopiera adressen nedan', 'Scannez le QR ou copiez l’adresse ci-dessous', 'Scanne den QR-Code oder kopiere die Adresse unten'],
    network: ['Network', 'Netværk', 'Verkko', 'Red', 'Nettverk', 'Nätverk', 'Réseau', 'Netzwerk'],
    copy: ['Copy address', 'Kopiér adresse', 'Kopioi osoite', 'Copiar dirección', 'Kopier adresse', 'Kopiera adress', 'Copier l’adresse', 'Adresse kopieren'],
    copied: ['Address copied', 'Adresse kopieret', 'Osoite kopioitu', 'Dirección copiada', 'Adresse kopiert', 'Adress kopierad', 'Adresse copiée', 'Adresse kopiert'],
    warnT: ['Send only {c} on the {n} network', 'Send kun {c} på {n}-netværket', 'Lähetä vain {c} {n}-verkossa', 'Envía solo {c} en la red {n}', 'Send kun {c} på {n}-nettverket', 'Skicka endast {c} på {n}-nätverket', 'Envoyez uniquement du {c} sur le réseau {n}', 'Sende nur {c} über das {n}-Netzwerk'],
    warnS: ['Other coins or networks sent here can’t be recovered.', 'Andre mønter eller netværk sendt hertil kan ikke gendannes.', 'Muita kolikoita tai verkkoja ei voi palauttaa.', 'Otras monedas o redes enviadas aquí no se pueden recuperar.', 'Andre mynter eller nettverk sendt hit kan ikke gjenopprettes.', 'Andra mynt eller nätverk som skickas hit kan inte återställas.', 'Les autres cryptos ou réseaux envoyés ici sont irrécupérables.', 'Andere Coins oder Netzwerke, die hierher gesendet werden, sind nicht wiederherstellbar.'],
    auto: ['Credited automatically after network confirmations — usually 10–30 minutes.', 'Krediteres automatisk efter netværksbekræftelser — normalt 10–30 minutter.', 'Hyvitetään automaattisesti verkon vahvistusten jälkeen — yleensä 10–30 minuuttia.', 'Se acredita automáticamente tras las confirmaciones de red — normalmente 10–30 minutos.', 'Krediteres automatisk etter nettverksbekreftelser — vanligvis 10–30 minutter.', 'Krediteras automatiskt efter nätverksbekräftelser — vanligtvis 10–30 minuter.', 'Crédité automatiquement après confirmations réseau — généralement 10–30 minutes.', 'Wird nach Netzwerkbestätigungen automatisch gutgeschrieben — meist 10–30 Minuten.'],
    manual: ['Credited after our team confirms the transfer — usually within 30 minutes. Then tell us in the chat or use Add money → “I’ve sent it”.', 'Krediteres når vores team har bekræftet overførslen — normalt inden for 30 minutter. Giv os besked i chatten eller brug Tilføj penge → “Jeg har sendt”.', 'Hyvitetään, kun tiimimme on vahvistanut siirron — yleensä 30 minuutin kuluessa. Kerro meille chatissa tai käytä Lisää rahaa → “Olen lähettänyt”.', 'Se acredita cuando nuestro equipo confirma la transferencia — normalmente en 30 minutos. Avísanos en el chat o usa Añadir dinero → «Ya lo envié».', 'Krediteres når teamet vårt har bekreftet overføringen — vanligvis innen 30 minutter. Si fra i chatten eller bruk Legg til penger → «Jeg har sendt».', 'Krediteras när vårt team har bekräftat överföringen — vanligtvis inom 30 minuter. Meddela oss i chatten eller använd Lägg till pengar → ”Jag har skickat”.', 'Crédité une fois le transfert confirmé par notre équipe — généralement sous 30 minutes. Prévenez-nous dans le chat ou utilisez Ajouter des fonds → « J’ai envoyé ».', 'Gutschrift, sobald unser Team die Überweisung bestätigt hat — meist innerhalb von 30 Minuten. Sagen Sie uns im Chat Bescheid oder nutzen Sie Geld hinzufügen → „Ich habe gesendet“.'],
    selNet: ['Choose the network', 'Vælg netværk', 'Valitse verkko', 'Elige la red', 'Velg nettverk', 'Välj nätverk', 'Choisissez le réseau', 'Netzwerk wählen'],
    netHint: ['The same coin exists on several networks. Send on exactly the network you pick here, otherwise the funds are lost.', 'Samme mønt findes på flere netværk. Send præcis på det netværk, du vælger her, ellers går pengene tabt.', 'Sama kolikko on useissa verkoissa. Lähetä täsmälleen tässä valitussa verkossa, muuten varat menetetään.', 'La misma moneda existe en varias redes. Envía exactamente por la red que elijas aquí; si no, los fondos se pierden.', 'Samme mynt finnes på flere nettverk. Send nøyaktig på nettverket du velger her, ellers går pengene tapt.', 'Samma mynt finns i flera nätverk. Skicka exakt på det nätverk du väljer här, annars går pengarna förlorade.', 'La même cryptomonnaie existe sur plusieurs réseaux. Envoyez exactement sur le réseau choisi ici, sinon les fonds sont perdus.', 'Dieselbe Münze gibt es in mehreren Netzwerken. Senden Sie genau über das hier gewählte Netzwerk, sonst gehen die Gelder verloren.'],
    support: ['Chat with support', 'Chat med support', 'Keskustele tuen kanssa', 'Chatear con soporte', 'Chat med kundestøtte', 'Chatta med supporten', 'Discuter avec le support', 'Mit dem Support chatten'],
    soonT: ['Address is being set up', 'Adresse oprettes', 'Osoitetta luodaan', 'Dirección en configuración', 'Adresse settes opp', 'Adress skapas', 'Adresse en cours de création', 'Adresse wird eingerichtet'],
    soon: ['Your {c} address is being set up. Please check back shortly or contact support.', 'Din {c}-adresse oprettes. Kom tilbage snart, eller kontakt support.', '{c}-osoitettasi luodaan. Tarkista pian uudelleen tai ota yhteyttä tukeen.', 'Tu dirección {c} se está configurando. Vuelve pronto o contacta con soporte.', 'Din {c}-adresse settes opp. Kom tilbake snart, eller kontakt support.', 'Din {c}-adress skapas. Kom tillbaka snart eller kontakta support.', 'Votre adresse {c} est en cours de création. Revenez bientôt ou contactez le support.', 'Deine {c}-Adresse wird eingerichtet. Bitte schau bald wieder vorbei oder kontaktiere den Support.']
  };
  function lang() { try { var l = window.NCI18N && window.NCI18N.lang; return LG.indexOf(l) > -1 ? l : 'en'; } catch (e) { return 'en'; } }
  function T(k, v) { var a = K[k], s = a ? (a[LG.indexOf(lang())] || a[0]) : k; if (v) for (var p in v) s = s.replace(new RegExp('\\{' + p + '\\}', 'g'), v[p]); return s; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function toast(m) { try { if (typeof window.toast === 'function') return window.toast(m); } catch (e) {} }

  var FALLBACK = [
    { c: 'BTC', name: 'Bitcoin', color: '#f7931a', letter: '₿' },
    { c: 'ETH', name: 'Ethereum', color: '#627eea', letter: 'Ξ' }
  ];
  function CC() { return window.NCCoins || null; }
  function COINS() { var cc = CC(); return cc ? cc.list.map(function (x) { return { c: x.s, name: x.n, auto: !!x.auto }; }) : FALLBACK; }
  function wallet(c, n) { try { return (typeof window.getDepositWallet === 'function' && window.getDepositWallet(c, n)) || ''; } catch (e) { return ''; } }
  function chainsOf(c) { var cc = CC(); return cc ? cc.chains(c) : []; }
  function firstNet(c) { var cs = chainsOf(c); for (var i = 0; i < cs.length; i++) { if (wallet(c, cs[i].id)) return cs[i].id; } return cs[0] ? cs[0].id : ''; }
  function netName(c, n) { var cc = CC(), ch = cc && cc.chain(c, n); return ch ? ch.l : (c === 'ETH' ? 'Ethereum (ERC-20)' : 'Bitcoin'); }
  function ico(c) { var cc = CC(); return cc ? cc.icon(c) : ''; }

  function css() {
    if ($('rcCss')) return;
    var s = document.createElement('style'); s.id = 'rcCss';
    s.textContent = [
      '#rcPage{max-width:920px}',
      '#rcPage *{box-sizing:border-box}',
      '.rcp-tabs{display:flex;gap:10px;margin:0 0 18px}',
      '.rcp-tab{flex:0 0 auto;display:flex;align-items:center;gap:10px;padding:11px 18px;border-radius:14px;border:1px solid var(--bd,rgba(255,255,255,.1));background:var(--field,rgba(255,255,255,.04));color:var(--txt,#cfe0f1);font:inherit;font-weight:700;font-size:14px;cursor:pointer;transition:.16s}',
      '.rcp-tab:hover{border-color:var(--pri,#5fe3bf);transform:translateY(-1px)}',
      '.rcp-tab.on{border-color:var(--pri,#5fe3bf);background:rgba(95,227,191,.12);color:var(--pri,#8ff0d6);box-shadow:0 8px 22px -12px rgba(95,227,191,.6)}',
      '.rcp-dot{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:800;font-size:14px;flex:none;box-shadow:0 3px 8px rgba(0,0,0,.3)}',
      '.rcp-grid{display:grid;grid-template-columns:300px minmax(0,1fr);gap:18px;align-items:stretch}',
      '.rcp-card{background:var(--pan,#0d121b);border:1px solid var(--bd,rgba(255,255,255,.08));border-radius:22px;padding:22px;box-shadow:0 24px 60px -34px rgba(0,0,0,.8)}',
      '.rcp-qrcard{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center}',
      '.rcp-qr{width:216px;height:216px;border-radius:18px;background:#fff;padding:12px;display:grid;place-items:center;box-shadow:0 10px 30px -10px rgba(0,0,0,.45)}',
      '.rcp-qr canvas,.rcp-qr img{width:192px!important;height:192px!important;image-rendering:pixelated}',
      '.rcp-scan{font-size:12.5px;color:var(--mut,#8fa6bd);line-height:1.4;max-width:220px}',
      '.rcp-netchip{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:var(--field,rgba(255,255,255,.05));border:1px solid var(--bd,rgba(255,255,255,.08));font-size:12px;font-weight:700;color:var(--txt,#dce7f3)}',
      '.rcp-right{display:flex;flex-direction:column;gap:14px}',
      '.rcp-lbl{display:block;font-size:12px;color:var(--mut,#8fa6bd);margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px;font-weight:700}',
      '.rcp-addrbox{background:var(--field,rgba(255,255,255,.04));border:1px solid var(--bd,rgba(255,255,255,.08));border-radius:16px;padding:16px 18px}',
      '.rcp-addr{font:600 15px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--txt,#fff);word-break:break-all}',
      '.rcp-cp{display:inline-flex;align-items:center;justify-content:center;gap:9px;width:100%;margin-top:14px;padding:14px;border-radius:14px;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:14.5px;background:linear-gradient(135deg,#a6fbe2,#45cfa8);color:#03251b;transition:.15s;box-shadow:0 10px 26px -12px rgba(69,207,168,.8)}',
      '.rcp-cp:hover{filter:brightness(1.04);transform:translateY(-1px)}.rcp-cp:active{transform:none}',
      '.rcp-cp svg{width:18px;height:18px}',
      '.rcp-warn{display:flex;gap:12px;padding:14px 16px;border-radius:16px;background:rgba(255,180,80,.08);border:1px solid rgba(255,180,80,.22)}',
      '.rcp-warn svg{flex:none;width:20px;height:20px;color:#ffb454;margin-top:1px}.rcp-warn b{display:block;font-size:13.5px;color:#ffcf8a}.rcp-warn span{display:block;font-size:12.5px;color:var(--mut,#b9a07a);margin-top:3px;line-height:1.4}',
      '.rcp-auto{display:flex;gap:12px;padding:14px 16px;border-radius:16px;background:rgba(95,227,191,.06);border:1px solid rgba(95,227,191,.18);font-size:12.5px;color:var(--mut,#9fb6c6);line-height:1.45}.rcp-auto svg{flex:none;width:18px;height:18px;color:var(--pri,#5fe3bf);margin-top:1px}',
      '.rcp-soon{grid-column:1/-1;text-align:center;padding:48px 20px;color:var(--mut,#8fa6bd)}.rcp-soon b{display:block;font-size:16px;color:var(--txt,#cfe0f1);margin-bottom:8px}.rcp-soon span{font-size:13px;max-width:340px;display:inline-block;line-height:1.5}',
      '.rcp-tabs{overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:4px 2px 8px;scroll-snap-type:x proximity}.rcp-tabs::-webkit-scrollbar{display:none}.rcp-tab{scroll-snap-align:center;white-space:nowrap}.rcp-tab:active{transform:scale(.96)}.rcp-dot{background:none!important;box-shadow:none!important;width:28px;height:28px}.rcp-dot svg{width:28px;height:28px;display:block}',
      '.rcp-tw{position:relative;margin:0 0 6px}.rcp-tw .rcp-tabs{margin:0;padding:4px 2px 8px}.rcp-sa{position:absolute;top:2px;bottom:8px;width:56px;z-index:2;border:0;cursor:pointer;display:flex;align-items:center;color:var(--txt,#fff);padding:0;transition:opacity .2s}.rcp-sa svg{width:34px;height:34px;padding:7px;border-radius:50%;background:var(--pan,#10171f);border:1px solid var(--bd,rgba(255,255,255,.25));box-shadow:0 4px 14px rgba(0,0,0,.4)}.rcp-sa:hover svg{border-color:var(--pri,#5fe3bf);color:var(--pri,#5fe3bf)}.rcp-sa.r{right:0;justify-content:flex-end;background:linear-gradient(90deg,transparent,var(--bg,#0a0f16) 75%)}.rcp-sa.l{left:0;justify-content:flex-start;background:linear-gradient(270deg,transparent,var(--bg,#0a0f16) 75%)}.rcp-sa.l svg{transform:scaleX(-1)}.rcp-sa.hide{opacity:0;pointer-events:none}',
      '.rcp-nh{display:flex;align-items:center;gap:10px;margin:6px 2px 10px;font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:var(--mut,#93a7a1)}.rcp-nh b{font-weight:800;color:var(--txt,#dbe9e5)}.rcp-nh span{font-weight:800;padding:3px 10px;border-radius:999px;background:rgba(95,227,191,.12);color:var(--pri,#8ff0d6)}',
      '.rcp-nets{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 8px;animation:rcUp .3s ease both}.rcp-net{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;border:1.5px solid var(--bd,rgba(255,255,255,.1));background:var(--field,rgba(255,255,255,.04));color:var(--txt,#cfe0f1);border-radius:16px;padding:13px 14px 12px;font:inherit;cursor:pointer;transition:.18s}.rcp-net em{font-style:normal;font-weight:800;font-size:15px}.rcp-net small{font-size:12px;color:var(--mut,#93a7a1)}.rcp-net i{position:absolute;right:11px;top:11px;width:20px;height:20px;border-radius:50%;border:1.5px solid var(--bd,rgba(255,255,255,.25));font-style:normal;font-size:12px;line-height:17px;text-align:center;color:#03251b}.rcp-net:hover{border-color:var(--pri,#5fe3bf)}.rcp-net.on{border-color:var(--pri,#5fe3bf);background:rgba(95,227,191,.13);box-shadow:0 8px 22px -12px rgba(95,227,191,.6)}.rcp-net.on i{background:var(--pri,#5fe3bf);border-color:var(--pri,#5fe3bf)}.rcp-net.no{opacity:.55}.rcp-nhint{font-size:12.5px;line-height:1.45;color:var(--mut,#93a7a1);margin:0 2px 16px}',
      '.rcp-netchip svg{width:16px;height:16px;flex:none}.rcp-netchip{max-width:100%}',
      '.rcp-empty{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;max-width:420px;margin:18px auto 0;padding:34px 24px;border-radius:24px;border:1px dashed var(--bd,rgba(255,255,255,.16));background:var(--field,rgba(255,255,255,.03));animation:rcUp .4s ease both}.rcp-ei{width:64px;height:64px;margin-bottom:6px;opacity:.9;filter:saturate(.75)}.rcp-ei svg{width:100%;height:100%;display:block}.rcp-empty b{font-size:17px;color:var(--txt,#eaf3f0)}.rcp-empty span{font-size:13px;line-height:1.5;color:var(--mut,#93a7a1)}.rcp-sup{margin-top:10px;padding:12px 22px;border-radius:14px;border:0;cursor:pointer;font:inherit;font-weight:800;font-size:14px;background:linear-gradient(135deg,#a6fbe2,#45cfa8);color:#03251b}',
      '.rcp-grid{animation:rcUp .4s cubic-bezier(.2,.8,.2,1) both}.rcp-qr canvas,.rcp-qr img{animation:rcPop .5s cubic-bezier(.2,1.2,.3,1) both}.rcp-qr{position:relative}',
      '@keyframes rcUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}@keyframes rcPop{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}',
      '@media (prefers-reduced-motion:reduce){.rcp-grid,.rcp-nets,.rcp-qr canvas{animation:none!important}}',
      '@media (max-width:760px){.rcp-grid{grid-template-columns:1fr}.rcp-qr{width:200px;height:200px}.rcp-qr canvas,.rcp-qr img{width:176px!important;height:176px!important}.rcp-tabs{gap:8px}.rcp-tab{flex:1;justify-content:center;padding:11px}}'
    ].join('');
    document.head.appendChild(s);
  }

  var cur = 'BTC', curNet = '';
  var CHV = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  var ICN = {
    warn: '<path d="M12 9v4M12 17h.01M10.3 3.9l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cp: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    net: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>'
  };
  function svg(p, cls) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="' + (cls || '') + '">' + p + '</svg>'; }

  function drawQR(box, addr) {
    box.innerHTML = ''; box.style.display = '';
    (function attempt(tries) {
      if (!box.isConnected) return;   // coin switched / page left
      if (typeof window.QRious === 'function') {
        try { var cv = document.createElement('canvas'); new window.QRious({ element: cv, value: addr, size: 384, level: 'H', padding: 0 }); box.appendChild(cv); return; } catch (e) {}
      }
      if (tries < 24) setTimeout(function () { attempt(tries + 1); }, 150);   // QRious loads deferred — wait for it
      else box.style.display = 'none';
    })(0);
  }

  function render() {
    var host = $('rcPage'); if (!host) return;
    css();
    var all = COINS(), coin = all.filter(function (x) { return x.c === cur; })[0] || all[0];
    cur = coin.c;
    var cs = chainsOf(coin.c);
    if (!cs.some(function (ch) { return ch.id === curNet; })) curNet = firstNet(coin.c);
    coin.net = netName(coin.c, curNet);
    var addr = wallet(coin.c, curNet);
    host.className = 'nc-no-i18n'; host.setAttribute('data-nci18n', 'off');
    var tabs = '<div class="rcp-tw"><button type="button" class="rcp-sa l" data-sc="-1" aria-label="Scroll left">' + CHV + '</button><div class="rcp-tabs">' + all.map(function (x) {
      return '<button type="button" class="rcp-tab' + (x.c === cur ? ' on' : '') + '" data-c="' + x.c + '"><span class="rcp-dot">' + (ico(x.c) || esc(x.c.charAt(0))) + '</span>' + esc(x.name) + '</button>';
    }).join('') + '</div><button type="button" class="rcp-sa r" data-sc="1" aria-label="Scroll right">' + CHV + '</button></div>' + (cs.length > 1 ? '<div class="rcp-nh"><b>' + esc(T('selNet')) + '</b><span>' + esc(coin.c) + '</span></div><div class="rcp-nets">' + cs.map(function (ch) { var on = ch.id === curNet; return '<button type="button" class="rcp-net' + (on ? ' on' : '') + (wallet(coin.c, ch.id) ? '' : ' no') + '" data-n="' + ch.id + '"><i>' + (on ? '✓' : '') + '</i><em>' + esc(CC().tag(ch.id)) + '</em><small>' + esc(ch.l.replace(/\s*\(.*\)/, '')) + '</small></button>'; }).join('') + '</div><div class="rcp-nhint">' + esc(T('netHint')) + '</div>' : '');

    var body;
    if (!addr) {
      body = '<div class="rcp-empty"><div class="rcp-ei">' + (ico(coin.c) || '') + '</div><b>' + esc(T('soonT')) + '</b><span>' + esc(T('soon', { c: coin.c })) + '</span><button type="button" class="rcp-sup" data-sup="1">' + esc(T('support')) + '</button></div>';
    } else {
      body = '<div class="rcp-grid">' +
        '<div class="rcp-card rcp-qrcard">' +
          '<div class="rcp-qr" id="rcPageQr"></div>' +
          '<div class="rcp-netchip">' + svg(ICN.net) + esc(T('network')) + ': ' + esc(coin.net) + '</div>' +
          '<div class="rcp-scan">' + esc(T('scan')) + '</div>' +
        '</div>' +
        '<div class="rcp-right">' +
          '<div class="rcp-card">' +
            '<span class="rcp-lbl">' + esc(T('addr', { c: coin.c }) + (cs.length > 1 ? ' · ' + coin.net : '')) + '</span>' +
            '<div class="rcp-addrbox"><div class="rcp-addr">' + esc(addr) + '</div></div>' +
            '<button type="button" class="rcp-cp" data-cp="' + esc(addr) + '">' + svg(ICN.cp) + esc(T('copy')) + '</button>' +
          '</div>' +
          '<div class="rcp-warn">' + svg(ICN.warn) + '<div><b>' + esc(T('warnT', { c: coin.c, n: coin.net })) + '</b><span>' + esc(T('warnS')) + '</span></div></div>' +
          '<div class="rcp-auto">' + svg(ICN.clock) + '<span>' + esc(T(coin.auto || !CC() ? 'auto' : 'manual')) + '</span></div>' +
        '</div>' +
      '</div>';
    }

    var oldTb = host.querySelector('.rcp-tabs'), keepX = oldTb ? oldTb.scrollLeft : null;
    host.innerHTML = '<div class="sh"><h2>' + esc(T('title')) + '</h2><p>' + esc(T('sub')) + '</p></div>' + tabs + body;
    var qr = $('rcPageQr'); if (qr) drawQR(qr, addr);
    var tb = host.querySelector('.rcp-tabs');
    if (tb) {
      var wl = tb.parentNode.querySelector('.rcp-sa.l'), wr = tb.parentNode.querySelector('.rcp-sa.r');
      var upd = function () { var mx = tb.scrollWidth - tb.clientWidth; wl.classList.toggle('hide', tb.scrollLeft < 6); wr.classList.toggle('hide', tb.scrollLeft > mx - 6); };
      tb.addEventListener('scroll', upd, { passive: true });
      if (keepX != null) tb.scrollLeft = keepX;
      upd(); setTimeout(upd, 150);
    }
    var on = host.querySelector('.rcp-tab.on'); if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {} }
  }

  function visible() { var p = $('receive'); return !!(p && (p.classList.contains('on') || p.style.display === 'block')); }

  /* delegated clicks inside the page: coin tabs + copy */
  document.addEventListener('click', function (e) {
    var host = $('rcPage'); if (!host) return;
    var t = e.target.closest && e.target.closest('[data-c],[data-cp],[data-n],[data-sup],[data-sc]');
    if (!t || !host.contains(t)) return;
    if (t.hasAttribute('data-cp')) {
      var a = t.getAttribute('data-cp');
      try { navigator.clipboard.writeText(a).then(function () { toast(T('copied')); }); }
      catch (x) { try { var ta = document.createElement('textarea'); ta.value = a; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); toast(T('copied')); } catch (y) {} }
      return;
    }
    if (t.hasAttribute('data-sc')) { var tb2 = host.querySelector('.rcp-tabs'); if (tb2) tb2.scrollBy({ left: Number(t.getAttribute('data-sc')) * Math.max(180, tb2.clientWidth * .7), behavior: 'smooth' }); return; }
    if (t.hasAttribute('data-sup')) { var cb = $('chatToggle') || document.querySelector('[data-open-chat],#chatBtn'); if (cb) cb.click(); return; }
    if (t.hasAttribute('data-n')) { curNet = t.getAttribute('data-n'); render(); return; }
    if (t.hasAttribute('data-c')) { cur = t.getAttribute('data-c'); curNet = ''; render(); }
  });

  /* when the user opens the Receive page from the sidebar, render it (the nav handler shows the page) */
  document.addEventListener('click', function (e) {
    var li = e.target.closest && e.target.closest('#navReceive'); if (!li) return;
    setTimeout(render, 0);   // after the nav handler has switched the page on
  });

  /* re-render on language change while the page is open */
  window.addEventListener('nc-lang', function () { if (visible()) render(); });
  function label() { var li = $('navReceive'); if (!li) return; var tx = li.querySelector('.tx'); if (tx) tx.textContent = T('title'); li.setAttribute('title', T('title')); }
  window.addEventListener('nc-lang', label);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', label); else label();

  /* public: navigate to the Receive page (optionally pre-select a coin) */
  window.openReceiveCrypto = function (coin) {
    if (coin) cur = coin;
    var li = $('navReceive');
    if (li && typeof li.click === 'function') li.click(); else render();
    setTimeout(render, 0);
  };
})();

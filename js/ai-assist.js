/* AI assistant for NordicCrypto staff (admins and agents only). Clients never see it. */
(function () {
  'use strict';
  var THEME = 'aurora';           /* aurora | glass | mono */
  var BRAND = 'Otis AI';            /* change to 'NordicCrypto AI' if you prefer that name */
  var URL_ = 'https://nordic-deposit-checker.otis-790.workers.dev';
  var tok = ''; try { tok = localStorage.getItem('session_token') || ''; } catch (e) {}
  if (!tok) return;
  var LANGS = { en: 'English', da: 'Dansk', fi: 'Suomi', es: 'Español', no: 'Norsk', sv: 'Svenska', fr: 'Français', de: 'Deutsch', nl: 'Nederlands', ru: 'Русский', pl: 'Polski' };
  var MODES = {
    ask: { t: 'Chat', ph: 'Ask anything. Attach a screenshot, request a picture, a plan, a text...', lang: false, hint: 'Ask anything: a picture with an explanation, a document, a formula, a plan, a check of a screenshot.' },
    reply: { t: 'Reply', ph: "Paste the client's message (or attach a screenshot) and say what to answer...", lang: true, hint: "Paste the client's message. I will write a ready reply in the client's language." },
    email: { t: 'E-mail', ph: 'What should the e-mail say? Example: remind the client to finish verification', lang: true, hint: 'Tell me what to write. You can edit the e-mail and send it to a client here.' },
    design: { t: 'Design', ph: 'Describe the design: poster, banner, post, app screen... (text, size, mood). Then ask me to change anything.', lang: true, hint: 'Describe a design. I build a real layout that you can download as PNG and ask me to adjust ("make the title bigger", "other colours").' },
    photo: { t: 'Photo', ph: 'Describe the picture you want, in any language...', lang: false, hint: 'Describe the picture. It is generated as an image that you can download.' },
    translate: { t: 'Translate', ph: 'Paste the text to translate...', lang: true, hint: 'Paste a text and choose the language.' },
  };
  var CHIPS = ['Explain this with a diagram', 'Write a short, friendly client policy text', 'Make this text shorter and clearer', 'Make me a checklist'];
  var SK = 'nc_ai_chat_v2';
  var engines = [], eng = 'auto', mode = 'ask', lang = 'en', msgs = [], imgs = [], busy = false, root, owner = false, view = 'chat';

  function api(body, act) {                       /* XMLHttpRequest on purpose: the agent desk filters window.fetch */
    body.token = tok;
    return new Promise(function (res, rej) {
      var x = new XMLHttpRequest(); x.open('POST', URL_ + '?action=' + (act || 'aiAssist')); x.setRequestHeader('Content-Type', 'application/json'); x.timeout = 120000;
      x.onload = function () { try { res(JSON.parse(x.responseText)); } catch (e) { rej(e); } }; x.onerror = x.ontimeout = function () { rej(new Error('net')); };
      x.send(JSON.stringify(body));
    });
  }

  function logo(id) {
    return '<svg viewBox="0 0 64 44" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#00e5ff"/><stop offset=".55" stop-color="#8b5cf6"/><stop offset="1" stop-color="#ff5fa2"/></linearGradient></defs>' +
      '<text x="32" y="33" text-anchor="middle" font-family="Inter,Arial,Helvetica,sans-serif" font-weight="800" font-size="29" letter-spacing="-1.5" fill="url(#' + id + ')">Ot\u0131s</text>' +
      '<path class="sp" d="M40.6 5.5l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z" fill="#fff"/></svg>';
  }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function $(s) { return root.querySelector(s); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- safe mini Markdown ---------- */
  function inline(t) {
    t = esc(t);
    t = t.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    t = t.replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>');
    t = t.replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    return t;
  }
  function md(src) {
    var out = [], lines = String(src).replace(/\r/g, '').split('\n'), i = 0;
    while (i < lines.length) {
      var l = lines[i], m;
      if ((m = l.match(/^```(\w*)\s*$/))) { var buf = []; i++; while (i < lines.length && !/^```\s*$/.test(lines[i])) { buf.push(lines[i]); i++; } i++; out.push('<div class="cb"><div class="ch2"><span>' + esc(m[1] || 'code') + '</span><button type="button" data-copy="1">Copy</button></div><pre><code>' + esc(buf.join('\n')) + '</code></pre></div>'); continue; }
      if ((m = l.match(/^(#{1,4})\s+(.*)$/))) { out.push('<h' + (m[1].length + 2) + '>' + inline(m[2]) + '</h' + (m[1].length + 2) + '>'); i++; continue; }
      if (/^\s*[-*]\s+/.test(l)) { var li = []; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { li.push('<li>' + inline(lines[i].replace(/^\s*[-*]\s+/, '')) + '</li>'); i++; } out.push('<ul>' + li.join('') + '</ul>'); continue; }
      if (/^\s*\d+[.)]\s+/.test(l)) { var ol = []; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { ol.push('<li>' + inline(lines[i].replace(/^\s*\d+[.)]\s+/, '')) + '</li>'); i++; } out.push('<ol>' + ol.join('') + '</ol>'); continue; }
      if (/^\s*\|.*\|\s*$/.test(l) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
        var hd = l.trim().replace(/^\||\|$/g, '').split('|'), rows = []; i += 2;
        while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) { rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|')); i++; }
        out.push('<div class="tw"><table><thead><tr>' + hd.map(function (c) { return '<th>' + inline(c.trim()) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + inline(c.trim()) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>'); continue;
      }
      if (/^>\s?/.test(l)) { var q = []; while (i < lines.length && /^>\s?/.test(lines[i])) { q.push(lines[i].replace(/^>\s?/, '')); i++; } out.push('<blockquote>' + inline(q.join(' ')) + '</blockquote>'); continue; }
      if (/^\s*$/.test(l)) { i++; continue; }
      var p = []; while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(```|#{1,4}\s|\s*[-*]\s|\s*\d+[.)]\s|>)/.test(lines[i])) { p.push(lines[i]); i++; }
      out.push('<p>' + inline(p.join('\n')).replace(/\n/g, '<br>') + '</p>');
    }
    return out.join('');
  }

  var CSS = '#ncai,#ncai *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;letter-spacing:normal;text-transform:none}' +
    '#ncai-fab{position:fixed;right:16px;bottom:96px;z-index:2147483000;height:48px;padding:0 18px 0 14px;border:0;border-radius:24px;background:linear-gradient(135deg,#00d4ff,#a855f7);color:#04060c;font:800 14px/1 inherit;display:flex;align-items:center;gap:8px;cursor:pointer;box-shadow:0 10px 30px rgba(0,212,255,.28)}#ncai-fab svg{width:20px;height:20px}' +
    '#ncai{position:fixed;right:16px;bottom:156px;z-index:2147483001;width:460px;max-width:calc(100vw - 24px);height:min(740px,calc(100vh - 176px));display:none;flex-direction:column;background:#0d1019;color:#f4f6fb;border:1px solid #232a3d;border-radius:22px;overflow:hidden;box-shadow:0 24px 70px rgba(0,0,0,.55)}#ncai.on{display:flex}' +
    '#ncai .h{display:flex;align-items:center;gap:8px;padding:13px 14px;border-bottom:1px solid #1f2638;background:linear-gradient(180deg,#151a2c,#0d1019)}#ncai .h b{font-size:15px}#ncai .h small{display:block;font-size:11px;color:#8b95ad;margin-top:2px}#ncai .h .sp{flex:1}#ncai .ib{background:#1a2033;border:0;color:#c9d1e6;min-width:32px;height:32px;border-radius:10px;cursor:pointer;font:700 13px/1 inherit;padding:0 10px}#ncai .ib:hover{background:#232b44}' +
    '#ncai .ch{display:flex;gap:6px;padding:10px 12px 0;flex-wrap:wrap}#ncai .ch button{border:1px solid #28304a;background:#121726;color:#aab4cc;border-radius:999px;padding:7px 13px;font:700 12.5px/1 inherit;cursor:pointer}#ncai .ch button.on{background:linear-gradient(135deg,#00d4ff,#a855f7);color:#04060c;border-color:transparent}' +
    '#ncai .lg{padding:8px 12px 0;display:none;align-items:center;gap:8px;font-size:12px;color:#8b95ad}#ncai .lg.on{display:flex}#ncai select,#ncai input,#ncai textarea{background:#121726;color:#f4f6fb;border:1px solid #28304a;border-radius:10px;font:inherit;font-size:13px;outline:0}#ncai select{padding:6px 8px}' +
    '#ncai .ms{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:12px}#ncai .em{margin:auto;text-align:center;color:#7d869b;font-size:13px;line-height:1.6;padding:16px;max-width:340px}#ncai .em .sg{display:flex;flex-direction:column;gap:7px;margin-top:14px}#ncai .em .sg button{background:#121726;border:1px solid #28304a;color:#c3cce0;border-radius:12px;padding:10px 12px;font:600 12.5px/1.3 inherit;cursor:pointer;text-align:left}#ncai .em .sg button:hover{border-color:#00d4ff}' +
    '#ncai .b{max-width:94%;padding:10px 13px;border-radius:16px;font-size:14px;line-height:1.6;word-break:break-word}#ncai .b.u{align-self:flex-end;background:linear-gradient(135deg,#00b8e6,#8b5cf6);color:#04060c;font-weight:600;border-bottom-right-radius:5px;white-space:pre-wrap}#ncai .b.a{align-self:flex-start;background:#161b2d;border:1px solid #232a3d;border-bottom-left-radius:5px;width:94%}#ncai .b.e{align-self:flex-start;background:#2a1418;border:1px solid #5a2630;color:#ffb4bd}' +
    '#ncai .b.a p{margin:0 0 9px}#ncai .b.a p:last-child{margin-bottom:0}#ncai .b.a h3,#ncai .b.a h4,#ncai .b.a h5,#ncai .b.a h6{margin:12px 0 6px;font-size:15px}#ncai .b.a ul,#ncai .b.a ol{margin:4px 0 9px;padding-left:20px}#ncai .b.a li{margin:3px 0}#ncai .b.a code{background:#0b0f1a;border:1px solid #232a3d;border-radius:6px;padding:1px 5px;font:12.5px ui-monospace,Menlo,Consolas,monospace}#ncai .b.a a{color:#00d4ff}#ncai .b.a blockquote{margin:6px 0;padding:6px 12px;border-left:3px solid #a855f7;background:#12172a;border-radius:0 8px 8px 0;color:#c3cce0}' +
    '#ncai .cb{margin:8px 0;border:1px solid #232a3d;border-radius:12px;overflow:hidden;background:#0a0d16}#ncai .ch2{display:flex;justify-content:space-between;align-items:center;padding:6px 10px;background:#121726;font-size:11px;color:#8b95ad}#ncai .ch2 button{background:#1a2033;border:0;color:#e6ebf7;border-radius:8px;padding:4px 9px;font:700 11px/1 inherit;cursor:pointer}#ncai pre{margin:0;padding:10px 12px;overflow:auto}#ncai .b.a pre code{background:none;border:0;padding:0;font-size:12.5px;line-height:1.55;white-space:pre}#ncai .tw{overflow:auto;margin:8px 0}#ncai table{border-collapse:collapse;font-size:13px;width:100%}#ncai th,#ncai td{border:1px solid #232a3d;padding:6px 9px;text-align:left}#ncai th{background:#121726}' +
    '#ncai .b img.pic{display:block;width:100%;height:auto;border-radius:12px;margin:0 0 8px;background:#0b1220}#ncai .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:9px}#ncai .ac button{border:1px solid #2c3556;background:#1a2033;color:#e6ebf7;border-radius:10px;padding:7px 11px;font:700 12px/1 inherit;cursor:pointer}#ncai .ac button.p{background:#00d4ff;color:#04060c;border-color:transparent}' +
    '#ncai .dz{border-radius:12px;overflow:hidden;background:#0b1220;margin:0 0 8px;position:relative}#ncai .dz iframe{border:0;transform-origin:0 0;display:block;background:#fff}#ncai .b img.ph{display:block;width:100%;height:auto;border-radius:12px;margin:0 0 8px}#ncai .em2{display:flex;flex-direction:column;gap:6px;margin-top:8px}#ncai .em2 input,#ncai .em2 textarea{width:100%;padding:8px 10px}#ncai .em2 textarea{min-height:150px;resize:vertical}' +
    '#ncai .th{display:flex;gap:6px;padding:8px 12px 0;flex-wrap:wrap}#ncai .th .t{position:relative}#ncai .th img{width:54px;height:54px;object-fit:cover;border-radius:10px;border:1px solid #28304a}#ncai .th .t button{position:absolute;top:-6px;right:-6px;width:20px;height:20px;border-radius:10px;border:0;background:#fb7185;color:#04060c;font-weight:800;cursor:pointer;line-height:1}' +
    '#ncai .cp{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid #1f2638;align-items:flex-end}#ncai .cp textarea{flex:1;min-height:44px;max-height:150px;resize:none;padding:11px 12px;border-radius:14px}#ncai .cp .at{width:44px;height:44px;border-radius:14px;border:1px solid #28304a;background:#121726;color:#c9d1e6;font-size:18px;cursor:pointer}#ncai .cp .go{width:44px;height:44px;border:0;border-radius:14px;background:linear-gradient(135deg,#00d4ff,#a855f7);color:#04060c;font-size:18px;font-weight:800;cursor:pointer}#ncai .cp .go:disabled{opacity:.5}' +
    '#ncai .acc{flex:1;overflow:auto;padding:14px;display:none}#ncai.acm .acc{display:block}#ncai.acm .ms,#ncai.acm .cp,#ncai.acm .ch,#ncai.acm .lg,#ncai.acm .th{display:none}#ncai .acc h4{margin:0 0 4px;font-size:15px}#ncai .acc p{margin:0 0 12px;font-size:12.5px;color:#8b95ad;line-height:1.5}#ncai .ar{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid #232a3d;border-radius:14px;margin-bottom:8px;background:#121726}#ncai .ar .n{flex:1;min-width:0}#ncai .ar .n b{display:block;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ncai .ar .n small{color:#8b95ad;font-size:11.5px}' +
    '#ncai .sw{position:relative;width:46px;height:26px;border-radius:13px;background:#2a3250;border:0;cursor:pointer;flex:none}#ncai .sw:after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:10px;background:#fff;transition:.15s}#ncai .sw.on{background:linear-gradient(135deg,#00d4ff,#a855f7)}#ncai .sw.on:after{left:23px}' +
    '#ncai .eg{padding:8px 12px 0;display:flex;align-items:center;gap:8px;font-size:12px;color:#8b95ad}#ncai .eg .es{flex:1;min-width:0}#ncai.acm .eg{display:none}#ncai.fs .eg{padding-left:max(16px,calc((100% - 980px)/2));padding-right:max(16px,calc((100% - 980px)/2))}#ncai .el .ar .ib{padding:6px 9px}' +
    '#ncai.fs{left:0;top:0;right:0;bottom:0;width:100%;max-width:100%;height:100%;border-radius:0;border:0}#ncai.fs .h,#ncai.fs .ch,#ncai.fs .lg,#ncai.fs .th,#ncai.fs .cp,#ncai.fs .acc{padding-left:max(16px,calc((100% - 980px)/2));padding-right:max(16px,calc((100% - 980px)/2))}#ncai.fs .ms{padding:22px max(16px,calc((100% - 980px)/2))}#ncai.fs .b{font-size:15.5px;max-width:100%}#ncai.fs .b.u{max-width:80%}#ncai.fs .b.a{width:100%}#ncai.fs .cp textarea{font-size:15px;min-height:52px}#ncai.fs .em{font-size:15px;max-width:520px}#ncai.fs .em2 textarea{min-height:240px}@media(max-width:560px){#ncai{left:0;right:0;bottom:0;width:100%;max-width:100%;height:92vh;border-radius:22px 22px 0 0}#ncai-fab{right:12px;bottom:84px}}' +
    '#ncai-fab{right:20px;bottom:20px;width:56px;height:56px;padding:0;border-radius:50%;justify-content:center;gap:0;background:linear-gradient(135deg,#00d4ff,#8b5cf6 60%,#ec4899);background-size:200% 200%;animation:ncaig 6s ease infinite;box-shadow:0 8px 26px rgba(139,92,246,.45),0 0 0 0 rgba(0,212,255,.5);color:#fff;touch-action:none;transition:transform .15s,box-shadow .2s}#ncai-fab:hover{transform:scale(1.08) rotate(-4deg)}#ncai-fab:active{transform:scale(.95)}#ncai-fab svg{width:26px;height:26px;animation:ncait 2.6s ease-in-out infinite}#ncai-fab span{position:absolute;right:66px;top:50%;transform:translateY(-50%) scale(.9);opacity:0;pointer-events:none;background:#121726;color:#f4f6fb;border:1px solid #28304a;border-radius:10px;padding:7px 11px;font:700 12.5px/1 -apple-system,Segoe UI,Roboto,Arial,sans-serif;white-space:nowrap;transition:.15s}#ncai-fab:hover span{opacity:1;transform:translateY(-50%) scale(1)}#ncai-fab:before{content:"";position:absolute;inset:0;border-radius:50%;animation:ncaip 2.8s ease-out infinite}#ncai-fab.dg{animation:none;transition:none}#ncai-fab.dg span{display:none}' +
    '@keyframes ncaig{0%,100%{background-position:0 50%}50%{background-position:100% 50%}}@keyframes ncait{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.14) rotate(10deg)}}@keyframes ncaip{0%{box-shadow:0 0 0 0 rgba(0,212,255,.45)}80%,100%{box-shadow:0 0 0 16px rgba(0,212,255,0)}}@media(prefers-reduced-motion:reduce){#ncai-fab,#ncai-fab svg,#ncai-fab:before{animation:none}}' +
    '#ncai{bottom:88px;height:min(760px,calc(100vh - 108px));border-radius:24px;background:radial-gradient(120% 60% at 50% -10%,rgba(139,92,246,.18),transparent 60%),#0b0e17;border-color:#2a3250;box-shadow:0 30px 90px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.03) inset;animation:ncaipop .18s ease-out}@keyframes ncaipop{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}' +
    '#ncai .h{padding:14px 16px;background:transparent;border-bottom:1px solid #1d2438}#ncai .h:before{content:"";width:38px;height:38px;border-radius:13px;flex:none;background:linear-gradient(135deg,#00d4ff,#8b5cf6 65%,#ec4899);box-shadow:0 6px 18px rgba(139,92,246,.4);-webkit-mask:none}#ncai .h b{font-size:16px;letter-spacing:.2px}#ncai .h small{color:#7d869b}#ncai .ib{border-radius:11px;background:#151b2e}' +
    '#ncai .ch{padding:12px 14px 0;gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}#ncai .ch::-webkit-scrollbar{display:none}#ncai .ch button{flex:none;padding:8px 14px;background:#111628;transition:.15s}#ncai .ch button:hover{border-color:#00d4ff;color:#fff}' +
    '#ncai .lg,#ncai .eg{padding:10px 14px 0}#ncai select{background:#111628;border-radius:11px;padding:7px 10px}' +
    '#ncai .ms{padding:16px 14px;gap:14px;scroll-behavior:smooth}#ncai .b{font-size:14.5px;line-height:1.65}#ncai .b.a{position:relative;margin-left:0;background:#12172a;border:1px solid #232b45;border-radius:6px 18px 18px 18px;box-shadow:0 2px 12px rgba(0,0,0,.25)}#ncai .b.u{border-radius:18px 18px 6px 18px;box-shadow:0 6px 18px rgba(0,184,230,.2)}#ncai .src{margin-top:8px;font-size:11px;color:#6f7893}#ncai .src:before{content:"✦ ";color:#a855f7}' +
    '#ncai .em{max-width:420px}#ncai .em:before{content:"";display:block;width:64px;height:64px;margin:0 auto 14px;border-radius:22px;background:linear-gradient(135deg,#00d4ff,#8b5cf6 65%,#ec4899);box-shadow:0 12px 34px rgba(139,92,246,.45)}#ncai .em .sg{display:grid;grid-template-columns:1fr;gap:8px}#ncai .em .sg button{background:#111628;border-radius:14px;padding:12px 14px;transition:.15s}#ncai .em .sg button:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(0,212,255,.12)}' +
    '#ncai .cp{padding:12px 14px 14px;border-top:1px solid #1d2438;background:rgba(11,14,23,.6)}#ncai .cp textarea{border-radius:16px;background:#111628;transition:border-color .15s,box-shadow .15s}#ncai .cp textarea:focus{border-color:#00d4ff;box-shadow:0 0 0 3px rgba(0,212,255,.15)}#ncai .cp .go{border-radius:50%;box-shadow:0 6px 18px rgba(139,92,246,.4)}#ncai .cp .at{border-radius:50%}' +
    '#ncai.fs{background:radial-gradient(90% 50% at 50% -10%,rgba(139,92,246,.22),transparent 60%),#090c14;animation:none}#ncai.fs .h:before{width:42px;height:42px}#ncai.fs .b.a{width:100%;max-width:100%;padding:16px 20px}#ncai .ib{white-space:nowrap}#ncai.fs .b.u{padding:12px 18px}#ncai.fs .cp{padding-bottom:20px;border-top:0;background:transparent}#ncai.fs .cp textarea{border-radius:20px}#ncai.fs .em .sg{grid-template-columns:1fr 1fr}' +
    '@media(max-width:560px){#ncai{bottom:0;border-radius:22px 22px 0 0;height:90vh}#ncai-fab{right:14px;bottom:84px}#ncai.on~#ncai-fab{display:none}}' +
    '#ncai.t-glass{background:linear-gradient(160deg,rgba(30,38,70,.78),rgba(12,15,28,.86));-webkit-backdrop-filter:blur(22px) saturate(1.4);backdrop-filter:blur(22px) saturate(1.4);border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.5)}#ncai.t-glass .h{border-bottom:1px solid rgba(255,255,255,.08)}#ncai.t-glass .h:before{border-radius:50%;background:conic-gradient(from 200deg,#00d4ff,#a855f7,#ff7ab6,#00d4ff)}#ncai.t-glass .ch button,#ncai.t-glass .ib,#ncai.t-glass select,#ncai.t-glass .cp textarea,#ncai.t-glass .cp .at{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.12)}#ncai.t-glass .ch button.on{background:#fff;color:#0b0e17}#ncai.t-glass .b.a{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);box-shadow:none;border-radius:20px}#ncai.t-glass .b.u{background:linear-gradient(135deg,#7dd3fc,#c4b5fd);border-radius:20px}#ncai.t-glass .cp{background:transparent;border-top:1px solid rgba(255,255,255,.08)}#ncai.t-glass .cp .go{background:#fff;color:#0b0e17;box-shadow:none}#ncai.t-glass .em:before{border-radius:50%;background:conic-gradient(from 200deg,#00d4ff,#a855f7,#ff7ab6,#00d4ff)}#ncai.t-glass.fs{background:linear-gradient(160deg,#1a2147,#090c14)}' +
    '#ncai.t-mono{background:#000;border:1px solid #1c1c1f;box-shadow:0 24px 70px rgba(0,0,0,.7);border-radius:20px}#ncai.t-mono .h{border-bottom:1px solid #1c1c1f}#ncai.t-mono .h:before{border-radius:12px;background:#fff;box-shadow:none}#ncai.t-mono .ch button,#ncai.t-mono .ib,#ncai.t-mono select,#ncai.t-mono .cp textarea,#ncai.t-mono .cp .at{background:#0f0f11;border-color:#232326}#ncai.t-mono .ch button.on{background:#fff;color:#000}#ncai.t-mono .b.a{background:transparent;border:0;box-shadow:none;padding:2px 2px 2px 0;width:100%;max-width:100%}#ncai.t-mono .b.a .src:before{color:#7c7c85}#ncai.t-mono .b.u{background:#1c1c1f;color:#f4f4f5;box-shadow:none;font-weight:500;border-radius:18px}#ncai.t-mono .cp{background:#000;border-top:1px solid #1c1c1f}#ncai.t-mono .cp textarea{border-radius:16px}#ncai.t-mono .cp textarea:focus{border-color:#fff;box-shadow:none}#ncai.t-mono .cp .go{background:#fff;color:#000;box-shadow:none}#ncai.t-mono .em:before{border-radius:18px;background:#fff;box-shadow:none}#ncai.t-mono .em .sg button{background:#0f0f11;border-color:#232326}#ncai.t-mono.fs{background:#000}#ncai.t-mono .b.a blockquote{border-left-color:#fff}#ncai.t-mono .b.a a{color:#fff;text-decoration:underline}#ncai-fab.t-mono{background:#fff;color:#000;animation:none;box-shadow:0 8px 24px rgba(0,0,0,.5)}#ncai-fab.t-mono:before{display:none}#ncai-fab.t-glass{background:conic-gradient(from 200deg,#00d4ff,#a855f7,#ff7ab6,#00d4ff);animation:none}' +
    '#ncai .h:before,#ncai .em:before{display:none!important}#ncai .lgo{width:40px;height:40px;flex:none;display:block;border-radius:13px;background:#0d1120;border:1px solid #232b45;box-shadow:0 6px 18px rgba(139,92,246,.35);padding:4px}#ncai .lgo svg{width:100%;height:100%;display:block}#ncai .em .lgo2{width:76px;height:76px;margin:0 auto 14px;border-radius:24px;background:#0d1120;border:1px solid #232b45;box-shadow:0 14px 38px rgba(139,92,246,.4);padding:8px}#ncai .em .lgo2 svg{width:100%;height:100%}' +
    '#ncai-fab,#ncai-fab.t-mono,#ncai-fab.t-glass{background:radial-gradient(circle at 30% 25%,#1a2040,#0a0d18);border:1px solid rgba(139,92,246,.55);box-shadow:0 8px 28px rgba(139,92,246,.5),0 0 0 0 rgba(0,229,255,.5);animation:none;padding:9px}#ncai-fab svg{width:100%;height:100%;animation:ncaisp 9s linear infinite}#ncai-fab:hover svg{animation-duration:2.5s}@keyframes ncaisp{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){#ncai-fab svg .sp{animation:none}}' +
    '#ncai-fab svg,#ncai-fab:hover svg{animation:none!important}#ncai-fab{padding:5px}#ncai-fab svg .sp{transform-box:fill-box;transform-origin:center;animation:ncaitw 2.4s ease-in-out infinite}@keyframes ncaitw{0%,100%{transform:scale(1) rotate(0);opacity:1}50%{transform:scale(1.35) rotate(25deg);opacity:.75}}#ncai .lgo{padding:3px}#ncai .em .lgo2{padding:6px}';

  function build() {
    var css = document.createElement('style'); css.textContent = CSS; document.head.appendChild(css);
    var fab = el('button'); fab.id = 'ncai-fab'; fab.type = 'button'; fab.setAttribute('aria-label', BRAND);
    fab.innerHTML = logo('ncg1') + '<span></span>'; fab.lastChild.textContent = BRAND;
    root = el('div'); root.id = 'ncai'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', BRAND);
    root.innerHTML = '<div class="h"><i class="lgo">' + logo('ncg2') + '</i><div><b></b><small>Only for admins and agents</small></div><span class="sp"></span><button class="ib ac-b" type="button" title="Who has access" style="display:none">Access</button><button class="ib ncnew" type="button" title="New chat">+ New</button><button class="ib fsb" type="button" title="Full screen" aria-label="Full screen">⤢</button><button class="ib x" type="button" aria-label="Close">✕</button></div><div class="ch"></div><div class="lg"><span>Language</span><select class="ls"></select></div><div class="eg"><span>Engine</span><select class="es"></select></div><div class="ms"></div><div class="th"></div><div class="acc"></div><div class="cp"><button class="at" type="button" title="Attach a screenshot">📎</button><textarea rows="1"></textarea><button class="go" type="button" aria-label="Send">➤</button><input type="file" accept="image/*" multiple hidden></div>';
    root.querySelector('.h b').textContent = BRAND;
    var TH = THEME; try { TH = localStorage.getItem('nc_ai_theme') || THEME; } catch (e) {} root.classList.add('t-' + TH); fab.classList.add('t-' + TH);
    document.body.appendChild(root); document.body.appendChild(fab);
    var ch = $('.ch'); Object.keys(MODES).forEach(function (k) { var b = el('button', k === mode ? 'on' : '', MODES[k].t); b.type = 'button'; b.onclick = function () { setMode(k, true); }; ch.appendChild(b); });
    var ls = $('.ls'); Object.keys(LANGS).forEach(function (k) { var o = el('option', null, LANGS[k]); o.value = k; ls.appendChild(o); }); ls.onchange = function () { lang = ls.value; };
    try { eng = localStorage.getItem('nc_ai_eng') || 'auto'; } catch (e) {} paintEng(); $('.es').onchange = function () { eng = this.value; try { localStorage.setItem('nc_ai_eng', eng); } catch (e) {} };
    api({ ping: true }).then(function (d) { if (d && d.engines) { engines = d.engines; paintEng(); } }).catch(function () {});
    var ta = $('.cp textarea'); ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
    ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(150, ta.scrollHeight) + 'px'; });
    $('.go').onclick = send; $('.x').onclick = toggle; $('.fsb').onclick = function () { setFs(!root.classList.contains('fs')); };
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (root.classList.contains('fs')) setFs(false); else root.classList.remove('on'); } });
    window.addEventListener('resize', refit);
    try { if (localStorage.getItem('nc_ai_fs') === '1') root.classList.add('fs'); } catch (e) {} paintFs(); fab.onclick = toggle; dragFab(fab); $('.ncnew').onclick = function () { setMode(mode, true); };
    var fi = $('input[type=file]'); $('.at').onclick = function () { fi.click(); }; fi.onchange = function () { addFiles(fi.files); fi.value = ''; };
    ta.addEventListener('paste', function (e) { var f = []; var it = (e.clipboardData || {}).items || []; for (var i = 0; i < it.length; i++) if (it[i].type.indexOf('image/') === 0) f.push(it[i].getAsFile()); if (f.length) { e.preventDefault(); addFiles(f); } });
    $('.ms').addEventListener('click', function (e) { var b = e.target; if (b && b.getAttribute && b.getAttribute('data-copy')) { var pre = b.closest('.cb').querySelector('code'); copy(pre.textContent, b); } });
    if (owner) { var ab = $('.ac-b'); ab.style.display = ''; ab.onclick = toggleAccess; }
    load(); if (!msgs.length) paintEmpty(); else repaint();
    setMode(mode, false);
  }

  function dragFab(fab) {
    var pos = null; try { pos = JSON.parse(localStorage.getItem('nc_ai_pos') || 'null'); } catch (e) {}
    function place(r, b) { var w = window.innerWidth, h = window.innerHeight; r = Math.max(6, Math.min(w - 62, r)); b = Math.max(6, Math.min(h - 62, b)); fab.style.right = r + 'px'; fab.style.bottom = b + 'px'; return { r: r, b: b }; }
    if (pos && typeof pos.r === 'number') place(pos.r, pos.b);
    window.addEventListener('resize', function () { if (pos) pos = place(pos.r, pos.b); });
    var st = null, moved = false;
    fab.addEventListener('pointerdown', function (e) { st = { x: e.clientX, y: e.clientY, r: parseFloat(fab.style.right) || (window.innerWidth - fab.getBoundingClientRect().right), b: parseFloat(fab.style.bottom) || (window.innerHeight - fab.getBoundingClientRect().bottom) }; moved = false; try { fab.setPointerCapture(e.pointerId); } catch (x) {} });
    fab.addEventListener('pointermove', function (e) { if (!st) return; var dx = e.clientX - st.x, dy = e.clientY - st.y; if (!moved && Math.abs(dx) + Math.abs(dy) < 8) return; moved = true; fab.classList.add('dg'); pos = place(st.r - dx, st.b - dy); });
    fab.addEventListener('pointerup', function () { if (!st) return; st = null; fab.classList.remove('dg'); if (moved) { try { localStorage.setItem('nc_ai_pos', JSON.stringify(pos)); } catch (e) {} } });
    fab.addEventListener('click', function (e) { if (moved) { e.stopImmediatePropagation(); e.preventDefault(); moved = false; } }, true);
    fab.title = BRAND + ' (drag to move)';
  }

  function quick(t) { if (busy) return; var ta = $('.cp textarea'); ta.value = t; send(); }
  function regen() {
    if (busy) return; while (msgs.length && msgs[msgs.length - 1].role === 'assistant') msgs.pop();
    var u = msgs.pop(); if (!u) return; repaint(); var ta = $('.cp textarea'); ta.value = u.content; send();
  }
  function refit() { Array.prototype.forEach.call(root.querySelectorAll('.dz iframe'), function (f) { if (f.__fit) f.__fit(); }); }
  function paintFs() { var b = $('.fsb'); if (b) { var on = root.classList.contains('fs'); b.textContent = on ? '⤡' : '⤢'; b.title = on ? 'Exit full screen' : 'Full screen'; } }
  function setFs(on) { root.classList.toggle('fs', !!on); try { localStorage.setItem('nc_ai_fs', on ? '1' : '0'); } catch (e) {} paintFs(); setTimeout(refit, 30); setTimeout(refit, 250); }
  function toggle() { root.classList.toggle('on'); if (root.classList.contains('on')) { root.classList.remove('acm'); var t = $('.cp textarea'); setTimeout(function () { t.focus(); }, 50); } }
  function save() { try { localStorage.setItem(SK, JSON.stringify({ mode: mode, msgs: msgs.slice(-30).map(function (m) { var o = { role: m.role, content: m.content, mode: m.mode }; if (m.svg && m.svg.length < 30000) o.svg = m.svg; if (m.html && m.html.length < 40000) { o.html = m.html; o.w = m.w; o.h = m.h; } if (m.mode === 'photo') o.content = '[picture]'; return o; }) })); } catch (e) { try { localStorage.removeItem(SK); } catch (e2) {} } }
  function load() { try { var d = JSON.parse(localStorage.getItem(SK) || 'null'); if (d && d.msgs) { msgs = d.msgs; mode = MODES[d.mode] ? d.mode : 'ask'; } } catch (e) {} }
  function setMode(k, reset) {
    if (reset) { msgs = []; imgs = []; paintThumbs(); $('.ms').innerHTML = ''; }
    mode = k;
    Array.prototype.forEach.call($('.ch').children, function (b, i) { b.className = Object.keys(MODES)[i] === k ? 'on' : ''; });
    $('.lg').className = 'lg' + (MODES[k].lang ? ' on' : ''); $('.cp textarea').placeholder = MODES[k].ph;
    if (reset) { paintEmpty(); save(); }
  }
  function paintEmpty() {
    var e = el('div', 'em'); var lg2 = el('div', 'lgo2'); lg2.innerHTML = logo('ncg3'); e.appendChild(lg2); e.appendChild(el('div', null, MODES[mode].hint));
    if (mode === 'ask') { var sg = el('div', 'sg'); CHIPS.forEach(function (c) { var b = el('button', null, c); b.type = 'button'; b.onclick = function () { $('.cp textarea').value = c; $('.cp textarea').focus(); }; sg.appendChild(b); }); e.appendChild(sg); }
    $('.ms').appendChild(e);
  }
  function repaint() { $('.ms').innerHTML = ''; msgs.forEach(function (m) { if (m.role === 'user') addB('u', m.content); else if (m.html) render({ html: m.html, w: m.w, h: m.h, text: String(m.content || '').replace(/```html[\s\S]*?```/i, '').trim(), mode: m.mode }, true); else render(m, true); }); }
  function addB(cls, txt) { var m = $('.ms'), em = m.querySelector('.em'); if (em) em.remove(); var b = el('div', 'b ' + cls); if (txt != null) b.textContent = txt; m.appendChild(b); m.scrollTop = m.scrollHeight; return b; }
  function btn(txt, cls, fn) { var b = el('button', cls || '', txt); b.type = 'button'; b.onclick = fn; return b; }
  function copy(t, b) { try { navigator.clipboard.writeText(t); } catch (e) { var x = el('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (e2) {} x.remove(); } var o = b.textContent; b.textContent = 'Copied'; setTimeout(function () { b.textContent = o; }, 1200); }
  function svgUrl(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  function dl(name, href) { var a = document.createElement('a'); a.href = href; a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function png(svg) { var im = new Image(); im.onload = function () { var c = document.createElement('canvas'); c.width = 1200; c.height = 630; c.getContext('2d').drawImage(im, 0, 0, 1200, 630); c.toBlob(function (bl) { dl('banner.png', URL.createObjectURL(bl)); }, 'image/png'); }; im.src = svgUrl(svg); }
  function htmlPng(html, w, h, btnEl) {
    var o = btnEl.textContent; btnEl.textContent = 'Rendering...';
    try {
      var doc = new DOMParser().parseFromString(html, 'text/html'), root = doc.createElement('div'); root.className = '__root';
      var css = ''; Array.prototype.forEach.call(doc.querySelectorAll('style'), function (st) { css += st.textContent; });
      css = css.replace(/(^|[}\s,])(html|body)(?=[\s,{.:#\[])/g, '$1.__root');
      var st = doc.createElement('style'); st.textContent = css + '.__root{width:' + w + 'px;height:' + h + 'px;overflow:hidden;position:relative}'; root.appendChild(st);
      Array.prototype.slice.call(doc.body.childNodes).forEach(function (n) { if (!(n.nodeName === 'STYLE')) root.appendChild(n); });
      var xml = new XMLSerializer().serializeToString(root);
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '"><foreignObject width="100%" height="100%">' + xml + '</foreignObject></svg>';
      var im = new Image(); im.onload = function () { try { var c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0); c.toBlob(function (bl) { if (!bl) { btnEl.textContent = 'Use Download HTML'; return; } dl('design.png', URL.createObjectURL(bl)); btnEl.textContent = o; }, 'image/png'); } catch (e) { btnEl.textContent = 'Use Download HTML'; setTimeout(function () { btnEl.textContent = o; }, 2500); } };
      im.onerror = function () { btnEl.textContent = 'Use Download HTML'; setTimeout(function () { btnEl.textContent = o; }, 2500); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    } catch (e) { btnEl.textContent = 'Use Download HTML'; setTimeout(function () { btnEl.textContent = o; }, 2500); }
  }
  function parseMail(t) { var m = String(t).match(/^\s*Subject:\s*(.+?)\s*\n+([\s\S]*)$/i); return m ? { s: m[1], b: m[2].trim() } : { s: '', b: String(t).trim() }; }
  function insertChat(text) { var ta = document.querySelector('#agm .cr textarea') || document.querySelector('#agm textarea'); if (!ta) return false; ta.value = text; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); return true; }

  function render(d, quiet) {
    var b = addB('a'), md_ = d.mode || mode;
    if (d.html) { var dz = el('div', 'dz'), fr = document.createElement('iframe'); fr.setAttribute('sandbox', ''); fr.setAttribute('title', 'Design'); fr.srcdoc = d.html; fr.style.width = d.w + 'px'; fr.style.height = d.h + 'px'; dz.appendChild(fr); b.appendChild(dz); var fit = function () { var sc = Math.min(1, (dz.clientWidth || 380) / d.w); fr.style.transform = 'scale(' + sc + ')'; dz.style.height = Math.round(d.h * sc) + 'px'; }; fr.__fit = fit; fit(); setTimeout(fit, 60); setTimeout(fit, 400); }
    if (d.image) { var ph = el('img', 'ph'); ph.alt = 'Generated picture'; ph.src = d.image; b.appendChild(ph); }
    if (d.svg) { var im = el('img', 'pic'); im.alt = 'AI picture'; im.src = svgUrl(d.svg); b.appendChild(im); }
    if ((d.content || d.text) && !(d.html && !d.text) ) {
      var t = d.text || d.content; if (d.html && !d.text) t = '';
      if (md_ === 'email' && !quiet) b.appendChild(mailForm(parseMail(t)));
      else if (md_ === 'email') b.appendChild(mailForm(parseMail(t)));
      else if (md_ === 'ask') { var w = el('div'); w.innerHTML = md(t); b.appendChild(w); }
      else b.appendChild(document.createTextNode(t));
    }
    var ac = el('div', 'ac'), t2 = d.text || d.content;
    if (d.html) { ac.appendChild(btn('Download PNG', 'p', function (e) { htmlPng(d.html, d.w, d.h, e.target); })); ac.appendChild(btn('Download HTML', '', function () { dl('design.html', 'data:text/html;charset=utf-8,' + encodeURIComponent(d.html)); })); }
    if (d.image) { ac.appendChild(btn('Download image', 'p', function () { dl(/^data:image\/png/.test(d.image) ? 'picture.png' : 'picture.jpg', d.image); })); }
    if (d.svg) { ac.appendChild(btn('Download PNG', 'p', function () { png(d.svg); })); ac.appendChild(btn('Download SVG', '', function () { dl('picture.svg', svgUrl(d.svg)); })); }
    if (t2 && md_ !== 'email') ac.appendChild(btn('Copy', '', function (e) { copy(t2, e.target); }));
    if (t2 && md_ === 'ask' && t2.length > 400) ac.appendChild(btn('Download .txt', '', function () { dl('answer.txt', 'data:text/plain;charset=utf-8,' + encodeURIComponent(t2)); }));
    if (t2 && md_ === 'reply') ac.appendChild(btn('Insert into chat', 'p', function (e) { if (insertChat(t2)) root.classList.remove('on'); else { e.target.textContent = 'Open a conversation first'; setTimeout(function () { e.target.textContent = 'Insert into chat'; }, 1800); } }));
    if (!quiet && (d.html || d.svg || d.image)) ac.appendChild(btn('Another style', '', function () { quick('Make a completely different version: new style, new colors, new layout. Keep the same message.'); }));
    if (!quiet) ac.appendChild(btn('Regenerate', '', function () { regen(); }));
    if (ac.children.length) b.appendChild(ac);
    var ms = $('.ms'), goTop = function () { ms.scrollTop = Math.max(0, b.getBoundingClientRect().top - ms.getBoundingClientRect().top + ms.scrollTop - 10); }; if (quiet) ms.scrollTop = ms.scrollHeight; else { goTop(); var pi = b.querySelector('img.pic'); if (pi) { pi.addEventListener('load', goTop); setTimeout(goTop, 120); } }
  }
  function mailForm(p) {
    var w = el('div', 'em2'), to = el('input'), sj = el('input'), bd = el('textarea');
    to.type = 'email'; to.placeholder = 'Client e-mail (to)'; sj.value = p.s; sj.placeholder = 'Subject'; bd.value = p.b;
    var s = btn('Send e-mail', 'p', function () {
      if (!to.value || !sj.value || !bd.value) { s.textContent = 'Fill all fields'; setTimeout(function () { s.textContent = 'Send e-mail'; }, 1500); return; }
      if (!confirm('Send this e-mail to ' + to.value + '?')) return;
      s.disabled = true; s.textContent = 'Sending...';
      api({ to: to.value, subject: sj.value, body: bd.value, lang: lang }, 'aiSendMail').then(function (r) { s.disabled = false; s.textContent = r && r.ok ? 'Sent ✓' : ((r && r.error) || 'Failed'); }).catch(function () { s.disabled = false; s.textContent = 'Connection error'; });
    });
    var c = btn('Copy', '', function (e) { copy('Subject: ' + sj.value + '\n\n' + bd.value, e.target); });
    var r = el('div', 'ac'); r.appendChild(s); r.appendChild(c);
    w.appendChild(to); w.appendChild(sj); w.appendChild(bd); w.appendChild(r); return w;
  }

  /* ---------- images ---------- */
  function addFiles(list) {
    Array.prototype.slice.call(list).slice(0, 3 - imgs.length).forEach(function (f) {
      if (!/^image\//.test(f.type)) return;
      var fr = new FileReader(); fr.onload = function () {
        var im = new Image(); im.onload = function () {
          var sc = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
          var cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(im, 0, 0, c.width, c.height);
          var u = c.toDataURL('image/jpeg', 0.82); if (imgs.length < 3) { imgs.push({ type: 'image/jpeg', data: u.split(',')[1], url: u }); paintThumbs(); }
        }; im.src = fr.result;
      }; fr.readAsDataURL(f);
    });
  }
  function paintThumbs() { var th = $('.th'); if (!th) return; th.innerHTML = ''; imgs.forEach(function (i, ix) { var t = el('div', 't'), im = el('img'); im.src = i.url; var x = el('button', null, '×'); x.type = 'button'; x.onclick = function () { imgs.splice(ix, 1); paintThumbs(); }; t.appendChild(im); t.appendChild(x); th.appendChild(t); }); }

  function send() {
    if (busy) return; var ta = $('.cp textarea'), t = ta.value.trim(); if (!t && !imgs.length) return; if (!t) t = 'Look at the attached image and help.';
    ta.value = ''; ta.style.height = 'auto';
    var shown = t + (imgs.length ? '\n[' + imgs.length + ' image' + (imgs.length > 1 ? 's' : '') + ' attached]' : '');
    addB('u', shown); msgs.push({ role: 'user', content: t });
    var send_imgs = imgs.map(function (i) { return { type: i.type, data: i.data }; }); imgs = []; paintThumbs();
    busy = true; $('.go').disabled = true; var wait = addB('a', 'Thinking'), t0 = Date.now(), tk = setInterval(function () { var sec = Math.round((Date.now() - t0) / 1000); wait.textContent = 'Thinking' + '...'.slice(0, 1 + (sec % 3)) + (sec >= 4 ? ' ' + sec + 's' : '') + (sec >= 15 ? ' (the engine is slow, Auto can switch if it fails)' : ''); }, 700); wait.__tk = tk;
    api({ mode: mode, lang: lang, engine: eng, images: send_imgs, messages: msgs.map(function (m) { return { role: m.role, content: m.content }; }) }).then(function (d) {
      clearInterval(tk); wait.remove(); busy = false; $('.go').disabled = false;
      if (!d || !d.ok) { var last_ = msgs.pop(), eb = addB('e', (d && d.error) || 'Something went wrong'); if (d && d.canAuto && last_) { var rb = btn('Try with Auto (other engines)', 'p', function () { eng = 'auto'; try { localStorage.setItem('nc_ai_eng', 'auto'); } catch (e) {} paintEng(); eb.remove(); $('.cp textarea').value = last_.content; send(); }); rb.style.cssText = 'display:block;margin-top:10px;border:0;border-radius:10px;padding:8px 12px;font:700 12.5px/1 inherit;cursor:pointer;background:#00d4ff;color:#04060c'; eb.appendChild(rb); } else if (last_) { var rb2 = btn('Try again', '', function () { eb.remove(); $('.cp textarea').value = last_.content; send(); }); rb2.style.cssText = 'display:block;margin-top:10px;border:1px solid #5a2630;border-radius:10px;padding:8px 12px;font:700 12.5px/1 inherit;cursor:pointer;background:transparent;color:#ffb4bd'; eb.appendChild(rb2); } return; }
      var rec = { role: 'assistant', content: d.text || '[picture]', svg: d.svg, mode: mode };
      if (d.html) { rec.html = d.html; rec.w = d.w; rec.h = d.h; rec.content = '```html\n' + d.html + '\n```' + (d.text ? '\n' + d.text : ''); }
      if (d.image) rec.content = '[generated picture] ' + (d.prompt || '');
      rec.engine = d.engineName; msgs.push(rec); render({ text: d.text, svg: d.svg, html: d.html, w: d.w, h: d.h, image: d.image, mode: mode }); if (d.engineName) { var ab_ = $('.ms').querySelectorAll('.b.a'), lb_ = ab_[ab_.length - 1]; if (lb_) lb_.appendChild(el('div', 'src', 'via ' + d.engineName)); } save();
    }).catch(function () { clearInterval(tk); wait.remove(); busy = false; $('.go').disabled = false; msgs.pop(); addB('e', 'Connection error. Try again.'); });
  }


  function paintEng() {
    var es = $('.es'); if (!es) return; es.innerHTML = '';
    var o = el('option', null, 'Auto (free first)'); o.value = 'auto'; es.appendChild(o);
    engines.forEach(function (e) { if (e.ready && e.on) { var x = el('option', null, e.name + (e.free ? ' · free' : ' · paid')); x.value = e.id; es.appendChild(x); } });
    if ([].some.call(es.options, function (x) { return x.value === eng; })) es.value = eng; else if (engines.length) { eng = 'auto'; es.value = 'auto'; } else { var o2 = el('option', null, eng); o2.value = eng; es.appendChild(o2); es.value = eng; }
  }
  function engPanel(box) {
    var h = el('div'); h.innerHTML = '<h4 style="margin-top:18px">AI engines</h4><p>Auto mode tries the engines from the top. When one runs out of its free limit, the next one answers. A grey "no key" means the secret is not set in Cloudflare yet.</p><div class="el">Loading...</div><button class="ib sv" type="button" style="margin-top:6px">Save order</button>';
    box.appendChild(h);
    var list = h.querySelector('.el'), st = []; 
    api({ engines: true }, 'aiAccess').then(function (d) {
      if (!d || !d.ok) { list.textContent = (d && d.error) || 'Could not load'; return; }
      st = d.engines.map(function (e) { return e; }); draw();
    }).catch(function () { list.textContent = 'Connection error'; });
    function draw() {
      list.innerHTML = '';
      st.forEach(function (e, i) {
        var r = el('div', 'ar'), n = el('div', 'n'); n.innerHTML = '<b></b><small></small>'; n.firstChild.textContent = e.name + (e.free ? ' · free' : ' · paid'); n.lastChild.textContent = (e.ready ? 'Connected. ' : 'No key yet. ') + e.note;
        if (!e.ready) r.style.opacity = '.6';
        var up = el('button', 'ib', '↑'), dn = el('button', 'ib', '↓'); up.type = dn.type = 'button';
        up.onclick = function () { if (i > 0) { st.splice(i - 1, 0, st.splice(i, 1)[0]); draw(); } };
        dn.onclick = function () { if (i < st.length - 1) { st.splice(i + 1, 0, st.splice(i, 1)[0]); draw(); } };
        var sw = el('button', 'sw' + (e.on ? ' on' : '')); sw.type = 'button'; sw.setAttribute('aria-label', 'Toggle ' + e.name);
        sw.onclick = function () { e.on = !e.on; sw.classList.toggle('on', e.on); };
        r.appendChild(n); r.appendChild(up); r.appendChild(dn); r.appendChild(sw); list.appendChild(r);
      });
    }
    h.querySelector('.sv').onclick = function () {
      var b = this; b.disabled = true;
      api({ setEngines: true, order: st.map(function (e) { return e.id; }), off: st.filter(function (e) { return !e.on; }).map(function (e) { return e.id; }) }, 'aiAccess').then(function (x) {
        b.disabled = false; b.textContent = x && x.ok ? 'Saved ✓' : ((x && x.error) || 'Failed');
        if (x && x.ok) { engines = st; paintEng(); }
      }).catch(function () { b.disabled = false; b.textContent = 'Connection error'; });
    };
  }

  /* ---------- owner: who has access ---------- */
  function toggleAccess() {
    if (root.classList.toggle('acm')) {
      var box = $('.acc'); box.innerHTML = '<h4>Who can use ' + esc(BRAND) + '</h4><p>Switch AI on or off for each team member. The owner always has access.</p><div class="al">Loading...</div>';
      api({}, 'aiAccess').then(function (d) {
        var al = box.querySelector('.al'); al.innerHTML = '';
        if (!d || !d.ok) { al.textContent = (d && d.error) || 'Could not load'; return; }
        if (!d.members.length) al.textContent = 'No team members yet.';
        d.members.forEach(function (m) {
          var r = el('div', 'ar'), n = el('div', 'n'); n.innerHTML = '<b></b><small></small>'; n.firstChild.textContent = m.name; n.lastChild.textContent = m.email + (m.agent ? ' · Agent' : ' · Admin');
          var sw = el('button', 'sw' + (m.on ? ' on' : '')); sw.type = 'button'; sw.setAttribute('aria-label', 'Toggle AI for ' + m.name);
          sw.onclick = function () { var on = !sw.classList.contains('on'); sw.disabled = true; api({ set: true, email: m.email, on: on }, 'aiAccess').then(function (x) { sw.disabled = false; if (x && x.ok) sw.classList.toggle('on', on); }).catch(function () { sw.disabled = false; }); };
          r.appendChild(n); r.appendChild(sw); al.appendChild(r);
        });
        if (!box.querySelector('.el')) engPanel(box);
      }).catch(function () { box.querySelector('.al').textContent = 'Connection error'; });
    }
  }

  function init() {
    var key = 'nc_ai_staff', cache = '', tag = tok.slice(-8), now = Date.now(); try { cache = sessionStorage.getItem(key) || ''; } catch (e) {}
    if (cache === tag + ':1' || cache === tag + ':2') { owner = cache === tag + ':2'; build(); return; }
    var m = cache.match(/^(.*):0:(\d+)$/); if (m && m[1] === tag && now - Number(m[2]) < 600000) return;   /* a "no" is remembered for 10 minutes only */
    api({ ping: true }).then(function (d) { var ok = !!(d && d.ok); owner = !!(ok && d.owner); try { sessionStorage.setItem(key, ok ? tag + ':' + (owner ? 2 : 1) : tag + ':0:' + now); } catch (e) {} if (ok) build(); }).catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 1200); }); else setTimeout(init, 1200);
})();

/* ============================================================
   NORDIC CRYPTO — ADMIN LIVE CHATS, INLINE v1
   The "Live chats" page of the admin panel becomes a real messenger:
   conversation list on the left, the open conversation on the right
   (same chat as the pop-up: documents, requests, quick replies, delete).
   - Click a client: the chat opens inside the page, no pop-up.
   - The list refreshes itself every 12 s while the page is open.
   - On narrow screens (< 900 px) and from other pages (client card…)
     the chat opens as the usual full-screen pop-up.
   Needs chat-fix.js (openAdminChat) and chat-docs-pro.js v4.
   ============================================================ */
(function () {
  'use strict';
  if (window.__ncAdminInline) return;
  window.__ncAdminInline = true;

  var WIDE = 900, built = false, selected = '';

  function $(s, r) { return (r || document).querySelector(s); }
  function section() { return $('.admin-section[data-section="chats"]'); }
  function visible(el) { return !!el && el.offsetParent !== null; }
  function chatsPageOpen() { return visible(section()) && window.innerWidth >= WIDE; }

  function css() {
    if (document.getElementById('nciCss')) return;
    var s = document.createElement('style');
    s.id = 'nciCss';
    s.textContent =
      '.nci-wrap{display:grid;grid-template-columns:minmax(260px,340px) minmax(0,1fr);gap:14px;height:calc(100vh - 230px);min-height:520px}' +
      '.nci-left{min-height:0;overflow-y:auto;border:1px solid rgba(255,255,255,.08);border-radius:16px;background:rgba(255,255,255,.02)}' +
      '.nci-left #adminChatsList{min-height:0!important}' +
      '.nci-left [data-chat-email]{transition:background .15s}.nci-left [data-chat-email]:hover{background:rgba(255,255,255,.04)}' +
      '.nci-left [data-chat-email].nci-on{background:rgba(139,92,246,.18);box-shadow:inset 3px 0 0 #8b5cf6}' +
      '#nciPane{min-height:0;min-width:0;border:1px solid rgba(255,255,255,.08);border-radius:16px;background:#0f1720;overflow:hidden;position:relative}' +
      '#nciPane:empty::before{content:"💬  Select a conversation on the left";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#8b95a5;font-size:14px}' +
      '#adminChatModal.nci-in{position:static!important;inset:auto!important;background:none!important;padding:0!important;width:100%;height:100%;display:block!important;z-index:auto!important}' +
      '#adminChatModal.nci-in>div{max-width:none!important;width:100%!important;height:100%!important;max-height:none!important;border:0!important;border-radius:0!important}' +
      '@media (max-width:899px){.nci-wrap{display:block;height:auto}#nciPane{display:none}}';
    document.head.appendChild(s);
  }

  function build() {
    var sec = section(), list = $('#adminChatsList');
    if (!sec || !list || built) return built;
    css();
    var wrap = document.createElement('div');
    wrap.className = 'nci-wrap';
    var left = document.createElement('div');
    left.className = 'nci-left';
    var pane = document.createElement('div');
    pane.id = 'nciPane';
    list.parentNode.insertBefore(wrap, list);
    left.appendChild(list);
    wrap.appendChild(left);
    wrap.appendChild(pane);
    built = true;
    return true;
  }

  function mark() {
    [].forEach.call(document.querySelectorAll('#adminChatsList [data-chat-email]'), function (r) {
      r.classList.toggle('nci-on', !!selected && r.getAttribute('data-chat-email') === selected);
    });
  }

  function dock() {
    var m = document.getElementById('adminChatModal'), pane = document.getElementById('nciPane');
    if (!m || !pane || m.parentNode === pane) return;
    m.classList.add('nci-in');
    pane.appendChild(m);
  }

  function install() {
    var orig = window.openAdminChat;
    if (typeof orig !== 'function' || orig.__nciWrapped) return false;
    var wrapped = function (email) {
      var inline = chatsPageOpen() && build();
      var r = orig.apply(this, arguments);
      if (inline) {
        selected = String(email || '').trim().toLowerCase();
        dock(); mark();
      } else selected = '';
      return r;
    };
    wrapped.__nciWrapped = true;
    window.openAdminChat = wrapped;
    return true;
  }

  /* build the layout as soon as the page is shown, refresh the list while it is open */
  function tick() {
    install();
    if (visible(section())) {
      if (window.innerWidth >= WIDE) build();
      mark();
      if (!document.getElementById('adminChatModal')) selected = selected && chatsPageOpen() ? '' : selected;
    }
  }
  setInterval(tick, 400);
  setInterval(function () {
    if (document.hidden || !chatsPageOpen() || typeof window.loadAdminChats !== 'function') return;
    window.loadAdminChats();
  }, 12000);
  document.addEventListener('click', function () { setTimeout(mark, 30); }, true);
  tick();
})();

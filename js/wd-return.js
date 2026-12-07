/* NordicCrypto admin: cancel a SENT withdrawal and refund the client (reason required).
   window.openWdReturn(id, email, label) opens the dialog; used by the Withdrawals list and the Tasks queue. */
(function () {
  'use strict';
  if (window.openWdReturn) return;
  var REASONS = ['Not received by the recipient bank', 'Bank returned the payment', 'Wrong or invalid recipient details', 'Technical / bank error', 'Compliance / AML review'];
  var st = { id: '', email: '', busy: false };
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function wurl() { return (typeof WORKER_URL !== 'undefined' && WORKER_URL) || (typeof WORKER_LOGIN_URL !== 'undefined' && WORKER_LOGIN_URL) || 'https://nordic-deposit-checker.otis-790.workers.dev'; }
  function tok() { try { return localStorage.getItem('session_token') || ''; } catch (e) { return ''; } }
  function say(m, bad) { if (typeof toast === 'function') toast(m, bad); else if (bad) alert(m); }
  function css() {
    if ($('wrCss')) return; var s = document.createElement('style'); s.id = 'wrCss';
    s.textContent = '#wrMask{position:fixed;inset:0;z-index:100050;background:rgba(3,6,10,.78);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:16px}#wrMask.on{display:flex}' +
      '.wr-b{width:100%;max-width:440px;max-height:92vh;overflow:auto;background:#0f1420;border:1px solid rgba(255,255,255,.1);border-radius:18px;padding:22px;color:#eef5f8;font-family:inherit;box-shadow:0 24px 60px rgba(0,0,0,.6)}' +
      '.wr-b h3{margin:0 0 6px;font-size:18px}.wr-p{margin:0 0 14px;color:#8b95a5;font-size:13px;line-height:1.5}.wr-sum{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);border-radius:12px;padding:10px 12px;margin-bottom:14px;font-size:13px;color:#cbd5e1}.wr-sum b{color:#fff}' +
      '.wr-r{display:flex;align-items:center;gap:10px;padding:11px 12px;margin-bottom:7px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);border-radius:10px;cursor:pointer;font-size:13.5px}.wr-r:has(input:checked){border-color:rgba(98,232,194,.55);background:rgba(98,232,194,.08)}.wr-r input{accent-color:#62e8c2}' +
      '#wrTxt{display:none;width:100%;box-sizing:border-box;min-height:70px;margin:2px 0 8px;padding:11px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.15);border-radius:10px;color:#fff;font:inherit;font-size:13.5px;resize:vertical}' +
      '.wr-a{display:flex;gap:10px;margin-top:14px}.wr-a button{flex:1;padding:12px;border-radius:10px;font:inherit;font-weight:700;cursor:pointer;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#aab6c5}.wr-a button.go{border:0;color:#fff;background:linear-gradient(135deg,#ef4444,#dc2626)}.wr-a button:disabled{opacity:.55;cursor:default}';
    document.head.appendChild(s);
  }
  function build() {
    if ($('wrMask')) return; css();
    var m = document.createElement('div'); m.id = 'wrMask';
    m.innerHTML = '<div class="wr-b" role="dialog" aria-modal="true"><h3>Cancel transfer and refund</h3><p class="wr-p">Use this when the money did not arrive. The full amount goes back to the client’s balance right now and the client is told the reason by notification, push and e-mail.</p><div class="wr-sum" id="wrSum"></div>' +
      REASONS.map(function (r, i) { return '<label class="wr-r"><input type="radio" name="wrReason" value="' + esc(r) + '"' + (i === 0 ? ' checked' : '') + '>' + esc(r) + '</label>'; }).join('') +
      '<label class="wr-r"><input type="radio" name="wrReason" value="__c">Other (write below)</label><textarea id="wrTxt" maxlength="300" placeholder="Reason the client will see"></textarea>' +
      '<div class="wr-a"><button type="button" id="wrNo">Keep as sent</button><button type="button" class="go" id="wrGo">Cancel and refund</button></div></div>';
    document.body.appendChild(m);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    m.addEventListener('change', function () { var c = (m.querySelector('input[name="wrReason"]:checked') || {}).value === '__c'; $('wrTxt').style.display = c ? 'block' : 'none'; if (c) $('wrTxt').focus(); });
    $('wrNo').onclick = close; $('wrGo').onclick = submit;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && m.classList.contains('on')) close(); });
  }
  function close() { var m = $('wrMask'); if (m) m.classList.remove('on'); st.busy = false; }
  function submit() {
    if (st.busy) return;
    var v = (document.querySelector('#wrMask input[name="wrReason"]:checked') || {}).value || '';
    if (v === '__c') v = ($('wrTxt').value || '').trim();
    if (v.length < 3) { say('Write the reason first', true); return; }
    st.busy = true; var b = $('wrGo'); b.disabled = true; b.textContent = 'Refunding…';
    fetch(wurl() + '?action=returnWithdrawal', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: tok(), userEmail: st.email, withdrawalId: st.id, reason: v }) })
      .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'No connection. Try again.' }; })
      .then(function (r) {
        b.disabled = false; b.textContent = 'Cancel and refund'; st.busy = false;
        if (!r || !r.ok) { say((r && r.error) || 'Failed', true); return; }
        close(); say(r.already ? 'Already refunded' : 'Transfer cancelled. The money is back on the client’s balance.');
        if (typeof window.loadAdminWithdrawals === 'function') window.loadAdminWithdrawals();
        document.dispatchEvent(new CustomEvent('nc:wdreturned', { detail: { id: st.id, email: st.email } }));
      });
  }
  window.openWdReturn = function (id, email, label) {
    build(); st.id = String(id || ''); st.email = String(email || ''); st.busy = false;
    $('wrSum').innerHTML = '<b>' + esc(label || 'Withdrawal') + '</b><br>' + esc(st.email);
    var f = document.querySelector('#wrMask input[name="wrReason"]'); if (f) f.checked = true; $('wrTxt').style.display = 'none'; $('wrTxt').value = '';
    $('wrMask').classList.add('on');
  };
})();

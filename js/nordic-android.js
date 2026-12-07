/* NordicCrypto — Android app helper (runs only inside the Android app: window.NordicAndroid exists).
   Tells the app when a SENSITIVE screen is visible, so the app turns on FLAG_SECURE and that screen
   appears BLACK to a support agent during screen sharing (and cannot be screenshotted). */
(function () {
  'use strict';
  var A = window.NordicAndroid;
  if (!A || typeof A.secure !== 'function') return;
  document.documentElement.classList.add('nc-app');

  /* Sensitive screens (keep this list in sync with docs/ANDROID_SECURITY.md):
     1. any password field (sign-in, sign-up, password confirmation, change password)
     2. one-time / 2FA / e-mail code / PIN fields
     3. seed phrase, recovery phrase, private key, backup codes
     4. card number / CVV / card details view
     5. withdrawal and transfer confirmation (#withdrawModal)
     6. identity verification (documents and selfie)
     7. anything an author marks with data-secure */
  var FIELD = /otp|2fa|totp|one[-_ ]?time|verification[-_ ]?code|email[-_ ]?code|\bpin\b|cvv|cvc|seed|recovery|mnemonic|private[-_ ]?key|backup[-_ ]?code|card[-_ ]?number|security[-_ ]?code/i;
  var IDS = ['withdrawModal', 'verifyScreen', 'passwordConfirmMask', 'detCvv', 'btnShowCvv'];
  var last = null, t = null;

  function shown(el) {
    if (!el || !el.getClientRects || !el.getClientRects().length) return false;
    var cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0';
  }
  function sensitive() {
    var i, el;
    for (i = 0; i < IDS.length; i++) { el = document.getElementById(IDS[i]); if (shown(el)) return true; }
    var list = document.querySelectorAll('input[type=password],input[autocomplete="one-time-code"],[data-secure],input,textarea');
    for (i = 0; i < list.length; i++) {
      el = list[i];
      if (!shown(el)) continue;
      if (el.matches('input[type=password],[data-secure]') || el.getAttribute('autocomplete') === 'one-time-code') return true;
      var hay = (el.id || '') + ' ' + (el.name || '') + ' ' + (el.getAttribute('placeholder') || '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('data-i') || '');
      if (FIELD.test(hay)) return true;
    }
    return false;
  }
  function run() {
    t = null;
    var s = false; try { s = sensitive(); } catch (e) { s = true; } /* on any doubt: protect */
    if (s !== last) { last = s; try { A.secure(s); } catch (e) { } }
  }
  function soon() { if (!t) t = setTimeout(run, 120); }
  new MutationObserver(soon).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class', 'hidden', 'type'] });
  document.addEventListener('focusin', soon, true);
  window.addEventListener('pageshow', soon);
  setInterval(run, 1500);
  run();
})();

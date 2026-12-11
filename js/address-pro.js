/* NordicCrypto: change residential address (client self-service). Adds a row to Settings and a small modal.
   Every change is saved in an address history on the server and the team is notified. */
(function () {
  'use strict';
  if (window.NCAddress) return;
  var K = ['Residential address', 'Street and number', 'City', 'Postal code', 'Country', 'Save address', 'Address updated', 'Please fill in all fields', 'Cancel', 'Use the address where you actually live. Our team is notified of every change.', 'Not set'];
  var D = {
    da: ['Bopælsadresse', 'Gade og husnummer', 'By', 'Postnummer', 'Land', 'Gem adresse', 'Adressen er opdateret', 'Udfyld alle felter', 'Annullér', 'Brug den adresse, hvor du faktisk bor. Vores team får besked om hver ændring.', 'Ikke angivet'],
    fi: ['Kotiosoite', 'Katu ja numero', 'Kaupunki', 'Postinumero', 'Maa', 'Tallenna osoite', 'Osoite päivitetty', 'Täytä kaikki kentät', 'Peruuta', 'Käytä osoitetta, jossa todella asut. Tiimimme saa ilmoituksen jokaisesta muutoksesta.', 'Ei asetettu'],
    es: ['Dirección de residencia', 'Calle y número', 'Ciudad', 'Código postal', 'País', 'Guardar dirección', 'Dirección actualizada', 'Rellena todos los campos', 'Cancelar', 'Usa la dirección donde vives realmente. Nuestro equipo recibe un aviso de cada cambio.', 'Sin definir'],
    no: ['Bostedsadresse', 'Gate og nummer', 'By', 'Postnummer', 'Land', 'Lagre adresse', 'Adressen er oppdatert', 'Fyll ut alle feltene', 'Avbryt', 'Bruk adressen der du faktisk bor. Teamet vårt får beskjed om hver endring.', 'Ikke angitt'],
    sv: ['Bostadsadress', 'Gata och nummer', 'Stad', 'Postnummer', 'Land', 'Spara adress', 'Adressen har uppdaterats', 'Fyll i alla fält', 'Avbryt', 'Använd adressen där du faktiskt bor. Vårt team meddelas om varje ändring.', 'Inte angiven'],
    fr: ['Adresse de résidence', 'Rue et numéro', 'Ville', 'Code postal', 'Pays', "Enregistrer l'adresse", 'Adresse mise à jour', 'Remplissez tous les champs', 'Annuler', "Utilisez l'adresse où vous vivez réellement. Notre équipe est avertie de chaque modification.", 'Non renseignée'],
    de: ['Wohnadresse', 'Straße und Hausnummer', 'Stadt', 'Postleitzahl', 'Land', 'Adresse speichern', 'Adresse aktualisiert', 'Bitte alle Felder ausfüllen', 'Abbrechen', 'Verwenden Sie die Adresse, an der Sie tatsächlich wohnen. Unser Team wird über jede Änderung informiert.', 'Nicht angegeben'],
    nl: ['Woonadres', 'Straat en huisnummer', 'Plaats', 'Postcode', 'Land', 'Adres opslaan', 'Adres bijgewerkt', 'Vul alle velden in', 'Annuleren', 'Gebruik het adres waar u daadwerkelijk woont. Ons team wordt van elke wijziging op de hoogte gesteld.', 'Niet ingesteld']
  };
  function reg() { if (!window.NCI18N || !NCI18N.add) return; Object.keys(D).forEach(function (l) { var m = {}; K.forEach(function (k, i) { m[k] = D[l][i]; }); NCI18N.add(l, m); }); }
  function T(x) { try { return window.NCI18N && NCI18N.t ? NCI18N.t(x) : x; } catch (e) { return x; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function S() { return window.st || {}; }
  function info() { var s = S(); return (s.verification && s.verification.personalInfo) || {}; }
  function tok() { return typeof window.getSessionToken === 'function' ? window.getSessionToken() : localStorage.getItem('session_token'); }
  function say(m, w) { try { if (typeof window.toast === 'function') window.toast(T(m), w); } catch (e) { } }
  var NAMES = ['Belgium', 'Denmark', 'Finland', 'France', 'Germany', 'Netherlands', 'Norway', 'Spain', 'Sweden', 'United Kingdom', 'Canada', 'Australia', 'Italy', 'Ireland', 'Austria', 'Switzerland', 'Poland', 'Portugal', 'Estonia', 'Latvia', 'Lithuania', 'Luxembourg', 'Romania'];
  var BY = { BE: 'Belgium', DK: 'Denmark', FI: 'Finland', FR: 'France', DE: 'Germany', NL: 'Netherlands', RO: 'Romania', NO: 'Norway', ES: 'Spain', SE: 'Sweden', GB: 'United Kingdom', CA: 'Canada', AU: 'Australia' };
  function css() {
    if (document.getElementById('ncAdrCss')) return; var s = document.createElement('style'); s.id = 'ncAdrCss';
    s.textContent = '#ncAdr{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,8,15,.7);backdrop-filter:blur(8px);font-family:Inter,system-ui,sans-serif}' +
      '#ncAdr .b{width:100%;max-width:420px;border-radius:24px;padding:24px 22px;background:linear-gradient(165deg,#161f30,#0b111c 75%);color:#eef2f8;border:1px solid rgba(255,255,255,.1);box-shadow:0 30px 90px rgba(0,0,0,.55);animation:ncAdrIn .35s cubic-bezier(.2,1.1,.3,1) both}@keyframes ncAdrIn{from{opacity:0;transform:translateY(14px) scale(.97)}}' +
      '#ncAdr h3{margin:0 0 4px;font:800 19px Sora,Inter,sans-serif}#ncAdr p{margin:0 0 16px;font-size:12.5px;opacity:.65;line-height:1.5}' +
      '#ncAdr label{display:block;margin:10px 0 5px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;opacity:.65;font-weight:700}' +
      '#ncAdr input,#ncAdr select{width:100%;height:46px;border-radius:13px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:inherit;padding:0 14px;font:500 15px Inter,system-ui,sans-serif;outline:0;box-sizing:border-box}' +
      '#ncAdr input:focus,#ncAdr select:focus{border-color:#4fe0b4;box-shadow:0 0 0 3px rgba(79,224,180,.18)}#ncAdr select option{color:#000}' +
      '#ncAdr .r{display:grid;grid-template-columns:1fr 1.4fr;gap:10px}' +
      '#ncAdr .f{display:flex;gap:10px;margin-top:20px}#ncAdr button{flex:1;height:48px;border-radius:14px;border:0;font:800 15px Inter,system-ui,sans-serif;cursor:pointer}' +
      '#ncAdr .go{background:linear-gradient(135deg,#8af8da,#2fc79c);color:#05241b}#ncAdr .no{flex:.6;background:rgba(255,255,255,.07);color:inherit}#ncAdr button:disabled{opacity:.6}' +
      'html[data-theme="light"] #ncAdr .b{background:#fff;color:#0f172a}html[data-theme="light"] #ncAdr input,html[data-theme="light"] #ncAdr select{background:#f4f7fb;border-color:#d8e0ea}html[data-theme="light"] #ncAdr .no{background:#eef2f7}';
    document.head.appendChild(s);
  }
  function close() { var m = document.getElementById('ncAdr'); if (m) m.remove(); }
  function open() {
    css(); close(); try { var sm = document.getElementById('settingsMask'); if (sm) { sm.classList.remove('on'); sm.style.display = ''; } } catch (e) { }
    var v = info(), cur = BY[String(v.country || '').toUpperCase()] || v.country || '';
    var list = NAMES.slice(); if (cur && list.indexOf(cur) < 0) list.unshift(cur);
    var m = document.createElement('div'); m.id = 'ncAdr'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="b"><h3>' + esc(T(K[0])) + '</h3><p>' + esc(T(K[9])) + '</p>' +
      '<label>' + esc(T(K[1])) + '</label><input id="adrStreet" autocomplete="street-address" maxlength="120" value="' + esc(v.street || '') + '">' +
      '<div class="r"><div><label>' + esc(T(K[3])) + '</label><input id="adrZip" autocomplete="postal-code" maxlength="12" value="' + esc(v.zip || '') + '"></div><div><label>' + esc(T(K[2])) + '</label><input id="adrCity" autocomplete="address-level2" maxlength="60" value="' + esc(v.city || '') + '"></div></div>' +
      '<label>' + esc(T(K[4])) + '</label><select id="adrCountry">' + list.map(function (c) { return '<option' + (c === cur ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>' +
      '<div class="f"><button class="no" type="button">' + esc(T(K[8])) + '</button><button class="go" type="button">' + esc(T(K[5])) + '</button></div></div>';
    m.addEventListener('mousedown', function (e) { if (e.target === m) close(); });
    m.querySelector('.no').onclick = close;
    m.querySelector('.go').onclick = function () {
      var b = this, a = { street: document.getElementById('adrStreet').value.trim(), zip: document.getElementById('adrZip').value.trim(), city: document.getElementById('adrCity').value.trim(), country: document.getElementById('adrCountry').value };
      if (!a.street || !a.zip || !a.city || !a.country) { say(K[7], true); return; }
      b.disabled = true;
      var vw = window.adminViewingEmail ? String(window.adminViewingEmail) : '';
      fetch((window.WORKER_URL || window.WORKER_LOGIN_URL || 'https://nordic-deposit-checker.otis-790.workers.dev') + '?action=' + (vw ? 'adminUpdateAddress' : 'updateAddress'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok() }, vw ? { email: vw } : {}, a)) })
        .then(function (r) { return r.json(); }).catch(function () { return { ok: false, error: 'Connection problem. Please try again.' }; })
        .then(function (d) {
          b.disabled = false;
          if (!d.ok) { say(d.error || 'Could not save the address', true); return; }
          var s = S(); if (!s.verification) s.verification = {}; s.verification.personalInfo = Object.assign({}, s.verification.personalInfo || {}, d.personalInfo || a);
          say(K[6]); close(); sub();
        });
    };
    document.body.appendChild(m); setTimeout(function () { var i = document.getElementById('adrStreet'); if (i) i.focus(); }, 60);
  }
  function line() { var v = info(); var p = [v.street, [v.zip, v.city].filter(Boolean).join(' '), BY[String(v.country || '').toUpperCase()] || v.country].filter(Boolean); return p.length ? p.join(', ') : T(K[10]); }
  function sub() { var e = document.getElementById('ncAdrRow'); if (e) { var s = e.querySelector('small'); if (s) s.textContent = line(); } }
  function inject() {
    var ref = document.getElementById('btnChangeEmail'); if (!ref || document.getElementById('ncAdrRow')) return;
    var b = document.createElement('button'); b.id = 'ncAdrRow'; b.type = 'button'; b.className = ref.className; b.setAttribute('data-sv', ref.getAttribute('data-sv') || 'sec');
    var pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/></svg>', chev = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>';
    b.innerHTML = '<span class="sv-ri">' + pin + '</span><span style="min-width:0"><b style="display:block;font-weight:650">' + esc(T(K[0])) + '</b><small style="display:block;font-size:12px;color:#93a39e;font-weight:500;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(line()) + '</small></span><span class="sv-ch">' + chev + '</span>';
    b.onclick = open; ref.parentNode.insertBefore(b, ref.nextSibling);
  }
  (function () { var st = document.createElement('style'); st.textContent = 'html[data-theme="light"] #settingsMask .cs-t,html[data-theme="light"] #settingsMask .cs-card b{color:#0c111b!important}html[data-theme="light"] #settingsMask .cs-s{color:#5b6475!important}'; document.head.appendChild(st); })();
  window.NCAddress = { open: open, close: close };
  reg(); setInterval(function () { inject(); sub(); }, 1500); document.addEventListener('DOMContentLoaded', inject);
})();

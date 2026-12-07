/* NordicCrypto — legal.js · theme, scroll-spy, progress, share/print/PDF, draft mode, hub search */
(function () {
  'use strict';
  var d = document, de = d.documentElement, $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  /* theme */
  var th = null; try { th = localStorage.getItem('nc_legal_theme') || localStorage.getItem('nc_theme'); } catch (e) {}
  if (th !== 'light' && th !== 'dark') th = (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  de.setAttribute('data-theme', th);
  var tb = $('#themeBtn'); if (tb) tb.addEventListener('click', function () { var n = de.getAttribute('data-theme') === 'light' ? 'dark' : 'light'; de.setAttribute('data-theme', n); try { localStorage.setItem('nc_legal_theme', n); } catch (e) {} });
  /* draft mode (?draft=1) shows highlighted placeholders + lawyer notes; never visible to visitors */
  try { var q = new URLSearchParams(location.search); if (q.get('draft') === '1') sessionStorage.setItem('nc_legal_draft', '1'); if (q.get('draft') === '0') sessionStorage.removeItem('nc_legal_draft'); if (sessionStorage.getItem('nc_legal_draft') === '1') d.body.classList.add('draft'); } catch (e) {}
  /* toast */
  var tt = $('#toast'), tm; function toast(m) { if (!tt) return; tt.textContent = m; tt.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { tt.classList.remove('on'); }, 2200); }
  /* actions */
  $$('[data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.getAttribute('data-act');
      if (a === 'print' || a === 'pdf') { if (a === 'pdf') toast('Choose “Save as PDF” in the print dialog'); setTimeout(function () { window.print(); }, a === 'pdf' ? 500 : 0); }
      if (a === 'share') { var u = location.href.split('?')[0], t = d.title; if (navigator.share) { navigator.share({ title: t, url: u }).catch(function () {}); } else if (navigator.clipboard) { navigator.clipboard.writeText(u).then(function () { toast('Link copied'); }); } else toast(u); }
    });
  });
  /* reading progress */
  var pg = $('#prog'); function onScroll() { if (!pg) return; var h = de.scrollHeight - innerHeight; pg.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + '%'; }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  /* scroll-spy */
  var links = $$('.toc a[href^="#"]'), secs = links.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  if ('IntersectionObserver' in window && secs.length) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (l) { l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id); }); var on = $('.toc a.on'); if (on && on.scrollIntoView && $('.toc').scrollHeight > $('.toc').clientHeight) { var t = $('.toc'); t.scrollTo({ top: on.offsetTop - t.clientHeight / 2, behavior: 'smooth' }); } } });
    }, { rootMargin: '-15% 0px -72% 0px' });
    secs.forEach(function (s) { io.observe(s); });
  }
  /* mobile toc: close after tap */
  $$('.tocm .lst a').forEach(function (a) { a.addEventListener('click', function () { var m = $('.tocm'); if (m) m.removeAttribute('open'); }); });
  /* FAQ: only one open at a time */
  $$('.faq details').forEach(function (x) { x.addEventListener('toggle', function () { if (x.open) $$('.faq details').forEach(function (y) { if (y !== x) y.open = false; }); }); });
  /* hub search */
  var si = $('#lsearch'); if (si) si.addEventListener('input', function () { var v = si.value.trim().toLowerCase(); $$('.lcard').forEach(function (c) { c.classList.toggle('hide', v && c.textContent.toLowerCase().indexOf(v) < 0); }); });
  /* year */
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
})();

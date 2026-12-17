(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // sticky nav, progress bar, mobile menu
  var nav = $('#nav'), bar = $('#progress');
  function onScroll() {
    nav.classList.toggle('stuck', scrollY > 10);
    var h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', function () { $('#links').classList.toggle('open'); });
  $$('#links a').forEach(function (a) { a.addEventListener('click', function () { $('#links').classList.remove('open'); }); });

  // rotating hook
  var words = ['miss a dose.', 'feel alone.', 'wait for help.', 'be forgotten.'], wi = 0, rot = $('#rot');
  setInterval(function () {
    rot.classList.add('out');
    setTimeout(function () { wi = (wi + 1) % words.length; rot.textContent = words[wi]; rot.classList.remove('out'); }, 360);
  }, 2600);

  // reveal on scroll + counters
  function count(el) {
    var to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, t0 = performance.now(), dur = 1400;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      $$('[data-count]', e.target).forEach(count);
      if (e.target.hasAttribute('data-count')) count(e.target);
    });
  }, { threshold: .15 }) : null;
  $$('.reveal').forEach(function (el, i) { if (io) { el.style.transitionDelay = (i % 4) * 80 + 'ms'; io.observe(el); } else { el.classList.add('in'); $$('[data-count]', el).forEach(count); } });

  // 3D model controls (hero buttons and any [data-act]/[data-view] element)
  function model() { return window.latrosModel; }
  function run(el) {
    var m = model(); if (!m) return;
    if (el.dataset.view) m.view(el.dataset.view);
    var a = el.dataset.act;
    if (a === 'alarm') m.alarm();
    if (a === 'drawers') { el._o = !el._o; m.drawers(el._o); el.classList.toggle('on', el._o); }
    if (a === 'rear') { el._o = !el._o; m.rear(el._o); el.classList.toggle('on', el._o); }
  }
  $$('.model-ui button, #demo').forEach(function (b) { b.addEventListener('click', function () { run(b); if (b.id === 'demo') $('#top').scrollIntoView({ behavior: 'smooth' }); }); });

  // hero audience toggle
  var AUD = {
    p: 'Latros lights up the right drawer, speaks to you in your language and lets the family know you are doing fine, so nobody has to keep calling to check.',
    c: 'Know a dose was taken without making the call. Latros tells you when it is done, raises a calm alert when it is missed, and brings help with one SOS press.'
  };
  var lead = $('#lead'); lead.textContent = AUD.p;
  $$('.aud button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.aud button').forEach(function (x) { x.classList.toggle('on', x === b); });
      lead.style.opacity = 0; setTimeout(function () { lead.textContent = AUD[b.dataset.aud]; lead.style.opacity = 1; }, 180);
    });
  });
  lead.style.transition = 'opacity .2s';

  // highlight current section in the nav
  var secs = $$('main > section[id]'), links = $$('#links a');
  function spy() {
    var cur = 'top';
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < innerHeight * .4) cur = s.id; });
    links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + cur); });
  }
  addEventListener('scroll', spy, { passive: true }); spy();

  // why-Latros tabs
  var F = [
    ['Spring-loaded drawers', 'At dose time a latch lets go and a spring pops the right drawer open. The elder simply takes the dose.', ['16 drawers in a 4 by 4 grid', 'A light above each drawer shows which one', 'Simple and reliable, with nothing to jam']],
    ['Voice in your language', 'A spoken reminder is gentler than a beep and easier for elders who cannot read small screens.', ['A friendly voice, not a harsh alarm', 'Designed to be multilingual', 'The care app is available in multiple languages']],
    ['Dose confirmation', 'A beep cannot tell you whether the tablet was taken. Latros closes that gap for the family.', ['The family is told when a dose is taken', 'A missed dose raises a calm alert', 'Gentle by design, never nagging']],
    ['SOS in one press', 'Two SOS buttons on the lid send an alert when held for about three seconds. A hidden cancel button stops false alarms.', ['Alerts reach the family as an SMS', 'No Wi-Fi needed', 'Hold-to-send avoids accidental presses']],
    ['Works at home, even offline', 'Latros carries its own care app, so it keeps working in homes with weak or no internet.', ['Dose times stay accurate', 'Battery backup for power cuts', 'Simple charging, no special adapter']],
    ['Built for the family', 'Latros is meant to reassure the people who cannot be there all day.', ['Caregiver app with a dose log', 'Easy to return, no lock-in', 'An elderly peer network to ease loneliness']]
  ];
  var tabs = $$('#tabs button'), pt = $('#pt'), pd = $('#pd'), pl = $('#pl'), panel = $('#panel'), cur = 0;
  function show(i) {
    var f = F[i]; pt.textContent = f[0]; pd.textContent = f[1];
    pl.innerHTML = f[2].map(function (x) { return '<li>' + x + '</li>'; }).join('');
    panel.classList.remove('swap'); void panel.offsetWidth; panel.classList.add('swap');
    tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); });
  }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { cur = i; show(i); }); });
  $('#see').addEventListener('click', function () { run(tabs[cur]); $('#top').scrollIntoView({ behavior: 'smooth' }); });
  show(0);

  // comparison table: other dispensers (combined) vs Latros
  var rows = [
    ['LED alert', 1], ['Buzzer alert', 1], ['Voice alert', 1], ['Regional-language voice', 1], ['SMS to caregiver', 1], ['Low monthly subscription', 1],
    ['Dose confirmation for the family', 0], ['Emergency ambulance coordination', 0], ['Peer community for elders', 0], ['Easy return and refund', 0]
  ];
  var tot = 0, html = '<thead><tr><th>Feature</th><th>Other dispensers (combined)</th><th class="us">Latros</th></tr></thead><tbody>';
  rows.forEach(function (r) {
    tot += r[1];
    html += '<tr' + (r[1] ? '' : ' class="gap"') + '><td>' + r[0] + '</td><td>' + (r[1] ? '<span class="y">✓</span>' : '<span class="x">–</span>') + '</td><td class="us"><span class="y">✓</span></td></tr>';
  });
  html += '</tbody><tfoot><tr><td>Features out of 10</td><td>' + tot + '</td><td class="us">10</td></tr></tfoot>';
  $('#cmp').innerHTML = html;
  $('#gaps').addEventListener('change', function (e) { e.target.closest('section').querySelector('.table-wrap').classList.toggle('gaps-on', e.target.checked); });

  // Basic vs Premium
  var P = [
    ['Spring-loaded drawers with a light on each', 1, 1], ['Voice reminders', 1, 1], ['Caregiver app with dose log', 1, 1],
    ['SMS alert to the family on a missed dose', 1, 1], ['SOS button on the lid', 1, 1],
    ['Dose confirmation for the family', 0, 1], ['Priority SOS with ambulance coordination', 0, 1], ['Priority support', 0, 1], ['Elderly peer network', 0, 1]
  ];
  var ph = '<thead><tr><th>What you get</th><th>Basic<br><small>Rs 299</small></th><th class="us">Premium<br><small>Rs 499</small></th></tr></thead><tbody>';
  P.forEach(function (r) {
    ph += '<tr' + (r[1] ? '' : ' class="prem"') + '><td>' + r[0] + (r[3] ? '<span class="soon">' + r[3] + '</span>' : '') + '</td><td>' + (r[1] ? '<span class="y">✓</span>' : '<span class="x">–</span>') + '</td><td class="us"><span class="y">✓</span></td></tr>';
  });
  $('#plans').innerHTML = ph + '</tbody>';
  $('#onlyprem').addEventListener('change', function (e) { $('#plans').classList.toggle('only', e.target.checked); });
  $$('#ptog button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#ptog button').forEach(function (x) { x.classList.toggle('on', x === b); });
      var p = +b.dataset.plan; $('#price').textContent = p; $('#pname').textContent = b.dataset.name; $('#perday').textContent = Math.round(p / 30);
    });
  });
})();

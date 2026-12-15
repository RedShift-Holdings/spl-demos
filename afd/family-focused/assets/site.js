/* Atlantic Family Dentistry - Concept 1 prototype. One shared script, no libraries.
   Nothing in this file sends data anywhere: no fetch, XHR, beacon or form action. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* ---- Office hours: as shown on atlanticdental.net contact page (read 2026-12-14 by an
     earlier session; the site adds that hours may vary). Minutes from midnight, office time. ---- */
  var TZ = 'America/New_York';
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var HOURS = {
    0: null,
    1: [510, 1020], 2: [510, 1020], 3: [510, 1020], 4: [510, 1020], // 8:30 AM to 5:00 PM
    5: [510, 780],                                                   // 8:30 AM to 1:00 PM
    6: null
  };
  window.AFD_HOURS = HOURS;

  function fmt(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + (m < 10 ? '0' + m : m) + ' ' + ap;
  }
  function officeNow() {
    var q = new URLSearchParams(location.search).get('now'); // ?now=2026-12-14T10:00 to test
    if (q) {
      var m = q.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
      if (m) {
        var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
        return { day: d.getUTCDay(), mins: +m[4] * 60 + +m[5] };
      }
    }
    var parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {};
    parts.forEach(function (p) { o[p.type] = p.value; });
    return { day: DAYS.indexOf(o.weekday), mins: (+o.hour % 24) * 60 + +o.minute };
  }
  function status() {
    var n = officeNow(), today = HOURS[n.day];
    if (today && n.mins >= today[0] && n.mins < today[1]) {
      return { state: 'open', text: 'Open now', detail: 'until ' + fmt(today[1]) };
    }
    if (today && n.mins < today[0]) {
      return { state: 'closed', text: 'Closed', detail: 'opens today ' + fmt(today[0]) };
    }
    for (var i = 1; i <= 7; i++) {
      var d = (n.day + i) % 7;
      if (HOURS[d]) {
        return { state: 'closed', text: 'Closed', detail: 'opens ' + (i === 1 ? 'tomorrow' : DAYS[d]) + ' ' + fmt(HOURS[d][0]) };
      }
    }
    return { state: 'closed', text: 'Closed', detail: '' };
  }
  function paintStatus() {
    var s = status(), today = officeNow().day;
    document.querySelectorAll('[data-status]').forEach(function (el) {
      el.dataset.state = s.state;
      el.textContent = el.dataset.status === 'short' ? s.text : s.text + (s.detail ? ' · ' + s.detail : '');
    });
    document.querySelectorAll('[data-hours]').forEach(function (tb) {
      var html = '';
      [1, 2, 3, 4, 5, 6, 0].forEach(function (d) {
        html += '<tr' + (d === today ? ' class="is-today"' : '') + '><th scope="row">' + DAYS[d] + (d === today ? ' <span class="sr-only">(today)</span>' : '') +
          '</th><td>' + (HOURS[d] ? fmt(HOURS[d][0]) + ' to ' + fmt(HOURS[d][1]) : 'Closed') + '</td></tr>';
      });
      tb.innerHTML = html;
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ---- Reveal on scroll: gentle fade-up. Skipped for reduced motion, no IntersectionObserver, and automated screenshots. ---- */
  (function () {
    var els = document.querySelectorAll('.reveal');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!els.length || reduce || !('IntersectionObserver' in window) || navigator.webdriver) return;
    document.documentElement.classList.add('js-reveal');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---- Header shadow ---- */
  var header = document.querySelector('.header');
  function onScroll() { if (header) header.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Mobile menu ---- */
  var burger = document.querySelector('.burger'), drawer = document.getElementById('drawer');
  function setMenu(open) {
    if (!burger || !drawer) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  if (burger && drawer) {
    burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
  }

  /* ---- FAQ accordions ---- */
  document.querySelectorAll('.faq__btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    panel.hidden = btn.getAttribute('aria-expanded') !== 'true';
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      panel.hidden = open;
    });
  });

  /* ---- Hotlinked photo fallback ---- */
  document.querySelectorAll('.ph img').forEach(function (img) {
    function fail() { img.closest('.ph').classList.add('is-failed'); }
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener('error', fail);
  });

  /* ---- Request-an-appointment form (client side only) ---- */
  var form = document.getElementById('book-form');
  if (!form) return;
  var sum = document.getElementById('book-errors'), success = document.getElementById('book-success');
  var f = form.elements;

  var reason = new URLSearchParams(location.search).get('reason');
  if (reason && f.reason) {
    Array.prototype.forEach.call(f.reason.options, function (o) { if (o.value === reason) f.reason.value = reason; });
  }
  f.phone.addEventListener('input', function () {
    var d = f.phone.value.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10), out = d;
    if (d.length > 6) out = '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6);
    else if (d.length > 3) out = '(' + d.slice(0, 3) + ') ' + d.slice(3);
    f.phone.value = out;
  });
  var today = new Date();
  var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  f.date.min = iso;

  function radio(name) { var r = form.querySelector('input[name="' + name + '"]:checked'); return r ? r.value : ''; }
  var rules = [
    ['first', 'first', function () { return f.first.value.trim() ? '' : 'Enter your first name.'; }],
    ['last', 'last', function () { return f.last.value.trim() ? '' : 'Enter your last name.'; }],
    ['phone', 'phone', function () { return f.phone.value.replace(/\D/g, '').length === 10 ? '' : 'Enter a 10 digit phone number.'; }],
    ['email', 'email', function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()) ? '' : 'Enter an email address, like name@example.com.'; }],
    ['patient', 'patient-new', function () { return radio('patient') ? '' : 'Tell us if you are a new or returning patient.'; }],
    ['reason', 'reason', function () { return f.reason.value ? '' : 'Choose a reason for your visit.'; }],
    ['date', 'date', function () {
      var v = f.date.value;
      if (!v) return 'Choose a preferred day.';
      if (v < iso) return 'Choose a day that is today or later.';
      var p = v.split('-'), dow = new Date(+p[0], +p[1] - 1, +p[2]).getDay();
      return HOURS[dow] ? '' : 'The office is closed on ' + DAYS[dow] + 's. Choose a weekday.';
    }],
    ['time', 'time-morning', function () { return radio('time') ? '' : 'Choose a time of day.'; }],
    ['consent', 'consent', function () { return f.consent.checked ? '' : 'Check the box so the office can contact you about this request.'; }]
  ];
  function setError(name, msg) {
    var box = document.getElementById('err-' + name);
    if (box) box.textContent = msg;
    form.querySelectorAll('[name="' + name + '"]').forEach(function (el) {
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    });
  }
  function validate(focusSummary) {
    var errs = [];
    rules.forEach(function (r) {
      var msg = r[2]();
      setError(r[0], msg);
      if (msg) errs.push([r[1], msg]);
    });
    if (errs.length) {
      sum.hidden = false;
      sum.innerHTML = '<h3>Please fix ' + errs.length + (errs.length === 1 ? ' item' : ' items') + ' before sending</h3><ul>' +
        errs.map(function (e) { return '<li><a href="#' + e[0] + '">' + e[1] + '</a></li>'; }).join('') + '</ul>';
      if (focusSummary) sum.focus();
    } else { sum.hidden = true; sum.innerHTML = ''; }
    return !errs.length;
  }
  var tried = false;
  form.addEventListener('input', function () { if (tried) validate(false); });
  form.addEventListener('change', function () { if (tried) validate(false); });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); // prototype: nothing is sent
    tried = true;
    if (!validate(true)) return;
    var p = f.date.value.split('-');
    var nice = new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    var set = function (id, v) { document.getElementById(id).textContent = v; };
    set('s-name', f.first.value.trim() + ' ' + f.last.value.trim());
    set('s-when', nice + ', ' + radio('time').toLowerCase());
    set('s-reason', f.reason.options[f.reason.selectedIndex].text);
    set('s-contact', f.phone.value + ' / ' + f.email.value.trim());
    form.hidden = true; success.hidden = false; success.focus();
  });
  document.getElementById('book-again').addEventListener('click', function () {
    form.reset(); tried = false; sum.hidden = true;
    rules.forEach(function (r) { setError(r[0], ''); });
    success.hidden = true; form.hidden = false; f.first.focus();
  });
})();

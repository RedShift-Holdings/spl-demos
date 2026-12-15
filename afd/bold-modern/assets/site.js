/* ==========================================================================
   Atlantic Family Dentistry : Look C "Bold Modern" : shared script
   No trackers. No network requests. The booking form never sends data.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     >>> OFFICE HOURS TABLE <<<
     These hours are the ones shown on the Contact page of the practice's
     current website, atlanticdental.net (read 2026-12-15). That page adds:
     "Hours may vary and be extended, please call for details."
     Have the practice confirm them before launch.
     Times are 24h "HH:MM" in the office time zone. null = closed that day.
     Index 0 = Sunday ... 6 = Saturday.
     ------------------------------------------------------------------------ */
  var AFD_HOURS = {
    timeZone: 'America/New_York',
    days: [
      { name: 'Sunday',    open: null,    close: null },
      { name: 'Monday',    open: '08:30', close: '17:00' },
      { name: 'Tuesday',   open: '08:30', close: '17:00' },
      { name: 'Wednesday', open: '08:30', close: '17:00' },
      { name: 'Thursday',  open: '08:30', close: '17:00' },
      { name: 'Friday',    open: '08:30', close: '13:00' },
      { name: 'Saturday',  open: null,    close: null }
    ]
  };
  /* ------------------------------------------------------------------------ */

  var doc = document;
  doc.documentElement.classList.add('js');

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }

  /* ---------- Open now / Closed ---------- */
  function toMin(hhmm) { var p = hhmm.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function fmt(hhmm) {
    var p = hhmm.split(':'), h = +p[0], m = p[1];
    var ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + (m === '00' ? '' : ':' + m) + ' ' + ap;
  }
  function officeNow(date) {
    // Day of week + minutes in the office time zone, whatever the visitor's zone is.
    var d = date || new Date();
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: AFD_HOURS.timeZone, weekday: 'long', hour: 'numeric', minute: 'numeric', hour12: false
      }).formatToParts(d);
      var o = {};
      parts.forEach(function (p) { o[p.type] = p.value; });
      var names = AFD_HOURS.days.map(function (x) { return x.name; });
      return { day: names.indexOf(o.weekday), min: (parseInt(o.hour, 10) % 24) * 60 + parseInt(o.minute, 10) };
    } catch (e) {
      return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
    }
  }
  function getStatus(date) {
    var now = officeNow(date), days = AFD_HOURS.days, today = days[now.day];
    if (today.open && now.min >= toMin(today.open) && now.min < toMin(today.close)) {
      return { open: true, label: 'Open now', detail: 'until ' + fmt(today.close), day: now.day };
    }
    if (today.open && now.min < toMin(today.open)) {
      return { open: false, label: 'Closed', detail: 'opens today ' + fmt(today.open), day: now.day };
    }
    for (var i = 1; i <= 7; i++) {
      var d = days[(now.day + i) % 7];
      if (d.open) {
        return { open: false, label: 'Closed', detail: 'opens ' + (i === 1 ? 'tomorrow' : d.name) + ' ' + fmt(d.open), day: now.day };
      }
    }
    return { open: false, label: 'Closed', detail: '', day: now.day };
  }
  function renderStatus() {
    var s = getStatus();
    $all('[data-open-badge]').forEach(function (el) {
      el.classList.toggle('is-open', s.open);
      el.classList.toggle('is-closed', !s.open);
      el.innerHTML = '<span class="open-badge__dot" aria-hidden="true"></span><span>' + s.label +
        '</span><span class="open-badge__detail">' + s.detail + '</span>';
      el.setAttribute('title', 'Hours from the current website. Hours may vary.');
    });
    $all('[data-hours-table]').forEach(function (tbl) {
      var body = '';
      // Monday first
      [1, 2, 3, 4, 5, 6, 0].forEach(function (i) {
        var d = AFD_HOURS.days[i];
        body += '<tr' + (i === s.day ? ' class="is-today"' : '') + '><th scope="row">' + d.name + '</th><td>' +
          (d.open ? fmt(d.open) + ' to ' + fmt(d.close) : 'Closed') + '</td></tr>';
      });
      tbl.innerHTML = '<caption>Hours may vary. Please call to confirm.</caption><tbody>' + body + '</tbody>';
    });
  }
  renderStatus();
  setInterval(renderStatus, 60000);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('.menu-btn'), menu = $('#mobile-menu');
  function setMenu(open, returnFocus) {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    menu.setAttribute('aria-hidden', String(!open));
    doc.body.classList.toggle('menu-open', open);
    $all('a, button', menu).forEach(function (el) { el.tabIndex = open ? 0 : -1; });
    if (open) { var first = $('a', menu); if (first) first.focus(); }
    else if (returnFocus) menuBtn.focus();
  }
  if (menuBtn && menu) {
    setMenu(false);
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true', true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    doc.addEventListener('keydown', function (e) {
      if (menuBtn.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { setMenu(false, true); return; }
      if (e.key === 'Tab') { // keep focus inside menu + toggle button
        var f = [menuBtn].concat($all('a, button', menu));
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1200) setMenu(false); });
  }

  /* ---------- FAQ accordions ---------- */
  $all('.faq').forEach(function (faq) {
    var btns = $all('.faq__btn', faq);
    btns.forEach(function (btn, i) {
      var panel = doc.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.hasAttribute('data-open');
      btn.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        btns.forEach(function (other) { // one open at a time
          if (other !== btn) { other.setAttribute('aria-expanded', 'false'); doc.getElementById(other.getAttribute('aria-controls')).hidden = true; }
        });
        btn.setAttribute('aria-expanded', String(!isOpen));
        panel.hidden = isOpen;
      });
      btn.addEventListener('keydown', function (e) {
        var t = null;
        if (e.key === 'ArrowDown') t = btns[(i + 1) % btns.length];
        if (e.key === 'ArrowUp') t = btns[(i - 1 + btns.length) % btns.length];
        if (e.key === 'Home') t = btns[0];
        if (e.key === 'End') t = btns[btns.length - 1];
        if (t) { e.preventDefault(); t.focus(); }
      });
    });
  });

  /* ---------- Image fallbacks (hotlinked photos can fail) ---------- */
  function imgFailed(img) {
    if (img.dataset.failed) return;
    img.dataset.failed = '1';
    if (img.closest('.logo')) { // swap the logo for a text wordmark
      var t = doc.createElement('span');
      t.className = 'logo__text';
      t.innerHTML = 'ATLANTIC<small>FAMILY DENTISTRY</small>';
      img.replaceWith(t);
      return;
    }
    var holder = img.closest('[data-media]');
    if (holder) holder.classList.add('is-missing');
    img.remove(); // the block keeps its navy gradient background
  }
  $all('img').forEach(function (img) {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) imgFailed(img);
    img.addEventListener('error', function () { imgFailed(img); });
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $all('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety net: never leave content hidden.
    setTimeout(function () { reveals.forEach(function (el) { el.classList.add('is-in'); }); }, 2500);
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Placeholder highlighter (owner preview aid) ---------- */
  var phToggle = $('.ph-toggle');
  if (phToggle) {
    phToggle.addEventListener('click', function () {
      var on = doc.body.classList.toggle('show-ph');
      phToggle.setAttribute('aria-pressed', String(on));
      phToggle.textContent = on ? 'Hide placeholder highlights' : 'Highlight placeholders';
    });
  }

  /* ---------- Footer year ---------- */
  $all('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Request-an-appointment form ----------
     Client-side only. On success we show a confirmation panel.
     NOTHING is sent, stored, or logged anywhere. */
  var form = $('#request-form');
  if (form) {
    var alertBox = $('#form-alert'), success = $('#form-success'), urgentHint = $('#urgent-hint');
    var reason = form.elements.reason, dateEl = form.elements.date, msg = form.elements.message, counter = $('#message-count');

    // Prefill reason from ?reason=... (links from other pages)
    try {
      var q = new URLSearchParams(window.location.search).get('reason');
      if (q && $all('option', reason).some(function (o) { return o.value === q; })) reason.value = q;
    } catch (e) { /* ignore */ }

    function localISO(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    dateEl.min = localISO(new Date());

    function digits(v) { return v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, ''); }
    function formatPhone(v) { var d = digits(v); return d.length === 10 ? '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6) : v; }

    var rules = {
      name: function (v) { v = v.trim(); if (!v) return 'Enter your full name.'; if (v.length < 2 || !/[A-Za-z]/.test(v)) return 'Enter a name with at least 2 letters.'; return ''; },
      phone: function (v) {
        if (!v.trim()) return 'Enter a phone number so we can call you back.';
        var d = digits(v);
        if (d.length !== 10) return 'Enter a 10 digit phone number, like (386) 555-0123.';
        if (/^[01]/.test(d)) return 'That area code does not look right. Check the number.';
        return '';
      },
      email: function (v) { v = v.trim(); if (!v) return 'Enter your email address.'; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter an email like name@example.com.'; return ''; },
      patient: function () { return form.querySelector('input[name="patient"]:checked') ? '' : 'Choose new patient or existing patient.'; },
      reason: function (v) { return v ? '' : 'Choose the reason for your visit.'; },
      date: function (v) {
        if (!v) return ''; // optional
        var p = v.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]);
        if (isNaN(d.getTime())) return 'Enter a valid date.';
        if (v < localISO(new Date())) return 'Pick today or a later date.';
        if (!AFD_HOURS.days[d.getDay()].open) return 'The office is closed on ' + AFD_HOURS.days[d.getDay()].name + 's. Pick another day.';
        return '';
      },
      message: function (v) { return v.length > 500 ? 'Keep your note to 500 characters or fewer.' : ''; },
      consent: function () { return form.elements.consent.checked ? '' : 'Check the box so we can contact you about this request.'; }
    };
    var labels = { name: 'Full name', phone: 'Phone', email: 'Email', patient: 'New or existing patient', reason: 'Reason for visit', date: 'Preferred date', message: 'Note', consent: 'Permission to contact you' };

    function fieldWrap(name) { return doc.getElementById('f-' + name); }
    function control(name) { var el = form.elements[name]; return el && el.length && !el.tagName ? el[0] : el; }
    function validate(name) {
      var el = form.elements[name], wrap = fieldWrap(name), errEl = doc.getElementById('err-' + name);
      var value = el && el.tagName ? el.value : '';
      var message = rules[name](value);
      wrap.classList.toggle('has-error', !!message);
      errEl.textContent = message;
      var ctrls = el && el.tagName ? [el] : Array.prototype.slice.call(el);
      ctrls.forEach(function (c) {
        if (message) c.setAttribute('aria-invalid', 'true'); else c.removeAttribute('aria-invalid');
      });
      return message;
    }

    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      var ctrls = el && el.tagName ? [el] : Array.prototype.slice.call(el);
      ctrls.forEach(function (c) {
        c.addEventListener('blur', function () {
          if (name === 'phone') c.value = formatPhone(c.value);
          // Do not nag on an untouched required field when simply tabbing through radios
          if (name === 'patient') return;
          if (c.value || fieldWrap(name).classList.contains('has-error')) validate(name);
        });
        var live = function () { if (fieldWrap(name).classList.contains('has-error')) validate(name); };
        c.addEventListener('input', live);
        c.addEventListener('change', live);
      });
    });

    function syncUrgent() { urgentHint.classList.toggle('is-visible', reason.value === 'emergency'); }
    reason.addEventListener('change', syncUrgent);
    syncUrgent();

    function syncCount() { counter.textContent = msg.value.length + ' / 500'; }
    msg.addEventListener('input', syncCount);
    syncCount();

    form.addEventListener('submit', function (e) {
      e.preventDefault(); // never leaves the browser
      var errors = [];
      Object.keys(rules).forEach(function (name) {
        var m = validate(name);
        if (m) errors.push({ name: name, message: m });
      });
      if (errors.length) {
        alertBox.innerHTML = '<h4>Please fix ' + errors.length + (errors.length === 1 ? ' thing' : ' things') + ' to continue</h4><ul>' +
          errors.map(function (er) { return '<li><a href="#' + control(er.name).id + '">' + labels[er.name] + '</a>: ' + er.message + '</li>'; }).join('') + '</ul>';
        alertBox.classList.add('is-visible');
        alertBox.focus();
        return;
      }
      alertBox.classList.remove('is-visible');
      alertBox.innerHTML = '';

      var first = form.elements.name.value.trim().split(/\s+/)[0];
      var reasonText = reason.options[reason.selectedIndex].text;
      var when = [];
      if (dateEl.value) {
        var p = dateEl.value.split('-');
        when.push(new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }));
      }
      var timeSel = form.elements.time;
      if (timeSel.value) when.push(timeSel.options[timeSel.selectedIndex].text);
      $('#success-name').textContent = first;
      $('#success-reason').textContent = reasonText;
      $('#success-when').textContent = when.length ? when.join(', ') : 'No preference';
      $('#success-contact').textContent = formatPhone(form.elements.phone.value);
      form.hidden = true;
      success.classList.add('is-visible');
      $('#success-title').focus();
    });

    alertBox.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      e.preventDefault();
      var t = doc.getElementById(a.getAttribute('href').slice(1));
      if (t) t.focus();
    });

    $('#success-reset').addEventListener('click', function () {
      form.reset();
      Object.keys(rules).forEach(function (name) {
        fieldWrap(name).classList.remove('has-error');
        doc.getElementById('err-' + name).textContent = '';
        var el = form.elements[name];
        (el.tagName ? [el] : Array.prototype.slice.call(el)).forEach(function (c) { c.removeAttribute('aria-invalid'); });
      });
      syncUrgent(); syncCount();
      success.classList.remove('is-visible');
      form.hidden = false;
      form.elements.name.focus();
    });
  }

  // Exposed for the prototype's own tests only.
  window.AFD_PROTOTYPE = { hours: AFD_HOURS, getStatus: getStatus };
})();

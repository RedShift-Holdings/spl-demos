/* Atlantic Family Dentistry : Look C : light / dark tone switch for the design demo.
   The page starts light, or dark if the device asks for dark (prefers-color-scheme) and no choice is saved.
   A click on the sun / moon button in the demo bar flips the tone and saves that one choice in this
   browser (localStorage key "afd-tone"), so it carries across pages. Nothing is sent anywhere. */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'afd-tone';
  var LOGOS = { light: 'assets/afd-logo-for-light-backgrounds.svg', dark: 'assets/afd-logo-for-dark-backgrounds.svg' };
  var btn = document.querySelector('.demo-toggle');
  function current() { return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function apply(tone) {
    root.setAttribute('data-theme', tone);
    Array.prototype.forEach.call(document.querySelectorAll('.logo img'), function (img) {
      if (img.getAttribute('src') !== LOGOS[tone]) img.setAttribute('src', LOGOS[tone]);
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tone === 'light' ? '#ffffff' : '#0a1a33');
    if (btn) {
      btn.setAttribute('aria-pressed', String(tone === 'dark'));
      btn.setAttribute('title', tone === 'dark' ? 'Switch to light' : 'Switch to dark');
    }
  }
  apply(current()); /* the small script in <head> already picked the tone; this syncs logo and button */
  if (!btn) return;
  btn.addEventListener('click', function () {
    var next = current() === 'light' ? 'dark' : 'light';
    apply(next);
    try { localStorage.setItem(KEY, next); } catch (e) { /* private mode: the choice just lasts for this page */ }
  });
})();

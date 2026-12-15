/* Atlantic Family Dentistry : Look C : tiny light / dark switch for the owner preview.
   Flips <html data-theme>, swaps the logo colorway. Stores nothing, sends nothing,
   so it resets to light on every page load. */
(function () {
  'use strict';
  var root = document.documentElement;
  var btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  var LOGOS = { light: 'assets/afd-logo-for-light-backgrounds.svg', dark: 'assets/afd-logo-for-dark-backgrounds.svg' };
  btn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    Array.prototype.forEach.call(document.querySelectorAll('.logo img'), function (img) { img.setAttribute('src', LOGOS[next]); });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'light' ? '#ffffff' : '#0a1a33');
    btn.setAttribute('aria-pressed', String(next === 'dark'));
    btn.textContent = next === 'light' ? 'Switch to dark version' : 'Switch to light version';
  });
})();

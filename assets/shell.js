/* Header menu and floating controls shared by every page (markup: tools/shell.mjs). */
(function () {
  'use strict';
  var root = document.documentElement;
  var header = document.getElementById('sn');
  var toggle = document.getElementById('sn-toggle');
  var links = document.getElementById('sn-links');

  // ---------- Mobile menu ----------
  function setMenu(open, returnFocus) {
    toggle.setAttribute('aria-expanded', String(open));
    links.classList.toggle('open', open);
    root.classList.toggle('menu-open', open);
    if (!open && returnFocus) toggle.focus();
  }
  function isOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }
  toggle.addEventListener('click', function () { setMenu(!isOpen()); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) setMenu(false, true); });
  document.addEventListener('click', function (e) { if (isOpen() && !header.contains(e.target)) setMenu(false); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  // Tabbing out of the header closes the menu instead of leaving focus behind it
  header.addEventListener('focusout', function (e) { if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false); });
  window.matchMedia('(min-width: 1000px)').addEventListener('change', function () { setMenu(false); });
  // Back/forward can restore the page exactly as it was left
  window.addEventListener('pageshow', function (e) { if (e.persisted) setMenu(false); });

  // ---------- Header shadow and back to top ----------
  var toTop = document.querySelector('.to-top');
  var lastY = window.scrollY;
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    // Only while scrolling up or at the end of the page: it never covers text someone is reading on the way down
    var atEnd = y + window.innerHeight > root.scrollHeight - 200;
    if (y < window.innerHeight * 1.5) toTop.classList.remove('show');
    else if (atEnd || Math.abs(y - lastY) > 4) toTop.classList.toggle('show', atEnd || y < lastY);
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Sticky bar and assistant wait until the opening section is gone ----------
  var hero = document.querySelector('.hero, .page-hero');
  var bar = document.getElementById('m-cta');
  function pastHero(past) {
    root.classList.toggle('past-hero', past);
    if (bar) bar.classList.toggle('show', past);
  }
  var tool = document.querySelector('[data-tool]');
  if ('IntersectionObserver' in window) {
    if (hero) new IntersectionObserver(function (entries) { pastHero(!entries[entries.length - 1].isIntersecting); }).observe(hero);
    else pastHero(true);
    if (tool) new IntersectionObserver(function (entries) { root.classList.toggle('tool-in-view', entries[entries.length - 1].isIntersecting); }).observe(tool);
  } else {
    pastHero(true);
  }
})();

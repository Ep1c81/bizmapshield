/* Behaviour for the homepage and the solution pages. Every module checks that its markup is on the page.
 * Builder: soluciones.js · Menu and floating controls: shell.js · Assistant: /shieldy.js */
(function () {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;

  // Analytics guards: assets/analytics.js is deferred and may be blocked (ad-blockers), so never let
  // a missing or failing tracker break a CTA.
  const track = (name, params) => {
    try { if (typeof window.bmsTrack === 'function') window.bmsTrack(name, params); } catch (e) { /* tracking is best-effort */ }
  };
  const tagWhatsApp = (href) => {
    try { return typeof window.bmsTagWhatsApp === 'function' ? window.bmsTagWhatsApp(href) : href; } catch (e) { return href; }
  };

  // Reveal on scroll (show everything immediately if IntersectionObserver is unavailable)
  if (hasIO) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal, .reveal-img').forEach(el => observer.observe(el));
  } else {
    document.querySelectorAll('.reveal, .reveal-img').forEach(el => el.classList.add('visible'));
  }

  // Background orbs only drift while their section is on screen
  document.querySelectorAll('.orbs').forEach(orbs => {
    if (!hasIO) { orbs.classList.add('live'); return; }
    new IntersectionObserver(([entry]) => orbs.classList.toggle('live', entry.isIntersecting)).observe(orbs);
  });

  // Cursor tilt on product photos and price cards. Mouse/trackpad only: on touch it would fight scrolling.
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.tilt').forEach(el => {
      const max = parseFloat(el.dataset.tilt) || 8;
      let frame = 0;
      const reset = () => {
        cancelAnimationFrame(frame);
        el.classList.remove('is-tilting');
        ['--rx', '--ry', '--gx', '--gy'].forEach(p => el.style.removeProperty(p));
      };
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        // Price cards wait until their scroll entrance has finished
        if (el.classList.contains('reveal') && !el.classList.contains('visible')) return;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const px = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
          const py = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1);
          el.style.setProperty('--ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
          el.style.setProperty('--rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
          el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
          el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
          el.classList.add('is-tilting');
        });
      });
      el.addEventListener('pointerleave', reset);
    });
  }

  // How-it-works video: nothing downloads until it nears the viewport, then it plays only while on
  // screen. Reduced-motion visitors keep the poster and get controls to play it themselves.
  const howVideo = document.getElementById('how-video');
  if (howVideo) {
    const play = () => { const p = howVideo.play(); if (p) p.catch(() => { /* autoplay blocked: poster stays */ }); };
    if (reduceMotion) {
      howVideo.controls = true;
    } else if (hasIO) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) play();
        else howVideo.pause();
      }, { rootMargin: '200px 0px' }).observe(howVideo);
    } else {
      play();
    }
  }

  // Free-diagnosis form → WhatsApp with the business name pre-filled
  const scanForm = document.getElementById('diagnostico');
  if (scanForm) scanForm.negocio.addEventListener('focus', () => track('diagnosis_started', { source: 'final_cta' }), { once: true });
  if (scanForm) scanForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const business = scanForm.negocio.value.trim();
    const text = business
      ? `Hola, quiero el diagnóstico gratis de mi perfil de Google. Mi negocio: ${business}`
      : 'Hola, quiero el diagnóstico gratis de mi perfil de Google.';
    track('diagnosis_submitted', { source: 'final_cta', form_filled: business ? 'yes' : 'no' });
    track('generate_lead', { method: 'whatsapp', cta_location: 'diagnostico', form_filled: business ? 'yes' : 'no' });
    window.open(tagWhatsApp('https://wa.me/50663889598?text=' + encodeURIComponent(text)), '_blank', 'noopener');
  });

  // FAQ: which objections people open
  document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) track('faq_open', { faq_question: item.querySelector('summary').textContent.trim().slice(0, 100) });
    });
  });

  // Product carousel: native scrolling with snap points; the buttons, dots and arrow keys only move it.
  // It never rotates by itself.
  document.querySelectorAll('[data-carousel]').forEach(root => {
    const list = root.querySelector('.pc-track');
    const cards = [...list.children];
    const dots = [...root.querySelectorAll('.pc-dots button')];
    const prev = root.querySelector('[data-dir="-1"]'), next = root.querySelector('[data-dir="1"]');
    const wide = window.matchMedia('(min-width: 720px)');
    const last = cards.length - 1;
    let current = 0, frame = 0;
    const offset = (i) => Math.min(cards[i].offsetLeft - cards[0].offsetLeft, list.scrollWidth - list.clientWidth);
    const paint = () => {
      const gap = cards.map((_, i) => Math.abs(offset(i) - list.scrollLeft));
      // Two cards can share the end position on wide phones: the later one counts as reached
      current = gap.lastIndexOf(Math.min(...gap));
      dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)));
      prev.setAttribute('aria-disabled', String(current === 0));
      next.setAttribute('aria-disabled', String(current === last));
    };
    const go = (i) => list.scrollTo({ left: offset(Math.min(last, Math.max(0, i))), behavior: reduceMotion ? 'auto' : 'smooth' });
    const layout = () => { list.tabIndex = wide.matches ? -1 : 0; if (!wide.matches) paint(); };
    prev.addEventListener('click', () => go(current - 1));
    next.addEventListener('click', () => go(current + 1));
    dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
    list.addEventListener('keydown', (e) => {
      const to = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last }[e.key];
      if (to === undefined || wide.matches || e.target !== list) return;
      e.preventDefault();
      go(to);
    });
    list.addEventListener('scroll', () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(paint); }, { passive: true });
    window.addEventListener('resize', layout);
    layout();
  });

  // Tabs: the links become a tablist. The open tab is kept in the address, so it can be shared.
  document.querySelectorAll('[data-tabs]').forEach(list => {
    const tabs = [...list.querySelectorAll('a')];
    const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
    const select = (i) => tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === i));
      tab.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
    const pick = (i) => { select(i); history.replaceState(history.state, '', tabs[i].hash); };
    const fromHash = () => {
      const i = tabs.findIndex(tab => tab.hash === location.hash);
      if (i === -1) return;
      select(i);
      list.scrollIntoView({ block: 'start', behavior: 'auto' });
    };
    list.setAttribute('role', 'tablist');
    tabs.forEach((tab, i) => {
      tab.setAttribute('role', 'tab');
      tab.id = 'tab-' + panels[i].id;
      tab.setAttribute('aria-controls', panels[i].id);
      panels[i].setAttribute('role', 'tabpanel');
      panels[i].setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        pick(i);
      });
      tab.addEventListener('keydown', (e) => {
        const to = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: tabs.length - 1, ' ': i }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        const target = (to + tabs.length) % tabs.length;
        pick(target);
        tabs[target].focus();
      });
    });
    select(0);
    fromHash();
    window.addEventListener('hashchange', fromHash);
  });

  // A link to a collapsed item (industrias.html#hotel) opens it
  const openTarget = () => {
    const el = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (!el || el.tagName !== 'DETAILS') return;
    el.open = true;
    el.scrollIntoView({ block: 'start', behavior: 'auto' });
  };
  openTarget();
  window.addEventListener('hashchange', openTarget);
})();

(function () {
  'use strict';
  var noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var track = function (name, params) {
    try { if (typeof window.bmsTrack === 'function') window.bmsTrack(name, params); } catch (e) { /* tracking is best-effort */ }
  };
  var fmtNum = function (v) { return Math.round(v).toLocaleString('en-US'); };
  var fmtCRC = function (v) { return '₡' + fmtNum(v); };

  // Animates node's number from its current value to `to`. Re-targets cleanly if called mid-animation.
  function tween(node, to, format, dur) {
    if (node._raf) cancelAnimationFrame(node._raf);
    var from = typeof node._val === 'number' ? node._val : to;
    if (noMotion || from === to) { node._val = to; node.textContent = format(to); return; }
    var t0 = performance.now();
    dur = dur || 650;
    (function step(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      node._val = from + (to - from) * e;
      node.textContent = format(node._val);
      node._raf = p < 1 ? requestAnimationFrame(step) : 0;
    })(t0);
  }

  // ---------- Revenue calculator ----------
  (function () {
    var root = document.getElementById('calc');
    if (!root) return;
    var DAYS = 26, LOST_RATE = 0.08, GAIN_RATE = 0.12;
    var traffic = document.getElementById('calc-traffic');
    var ticket = document.getElementById('calc-ticket');
    var trafficOut = document.getElementById('calc-traffic-out');
    var ticketOut = document.getElementById('calc-ticket-out');
    var lostEl = document.getElementById('calc-lost');
    var gainEl = document.getElementById('calc-gain');
    var lostBar = document.getElementById('calc-lost-bar');
    var gainBar = document.getElementById('calc-gain-bar');
    var status = document.getElementById('calc-status');
    var cta = document.getElementById('calc-cta');
    // Bars use a square-root scale against the slider maximums, so small businesses still see movement
    var MAX_GAIN = +traffic.max * +ticket.max * DAYS * GAIN_RATE;
    var started = false, statusTimer, tracked = false;

    function fill(input) {
      var p = (input.value - input.min) / (input.max - input.min) * 100;
      input.style.setProperty('--fill', p + '%');
    }

    function update() {
      var t = +traffic.value, k = +ticket.value;
      var monthly = t * k * DAYS, lost = monthly * LOST_RATE, gain = monthly * GAIN_RATE;
      fill(traffic); fill(ticket);
      trafficOut.textContent = fmtNum(t);
      ticketOut.textContent = fmtCRC(k);
      traffic.setAttribute('aria-valuetext', fmtNum(t) + ' clientes al día');
      ticket.setAttribute('aria-valuetext', fmtNum(k) + ' colones');
      if (started) {
        tween(lostEl, lost, fmtCRC);
        tween(gainEl, gain, fmtCRC);
        lostBar.style.width = (Math.sqrt(lost / MAX_GAIN) * 100).toFixed(1) + '%';
        gainBar.style.width = (Math.sqrt(gain / MAX_GAIN) * 100).toFixed(1) + '%';
      }
      cta.href = 'https://wa.me/50663889598?text=' + encodeURIComponent(
        'Hola, usé la calculadora de BizMapShield: ' + fmtNum(t) + ' clientes al día y ticket promedio de ' + fmtCRC(k) +
        '. Me gustaría un diagnóstico gratuito de mi perfil de Google y una cotización.');
      clearTimeout(statusTimer);
      statusTimer = setTimeout(function () {
        status.textContent = 'Estimación ilustrativa. Ingresos en riesgo: ' + fmtNum(lost) + ' colones. Escenario de ejemplo con más reseñas: ' + fmtNum(gain) + ' colones al mes.';
      }, 700);
    }

    [traffic, ticket].forEach(function (input) {
      input.addEventListener('input', update);
      input.addEventListener('change', function () {
        if (tracked) return;
        tracked = true;
        track('roi_calculator', { daily_customers: +traffic.value, avg_ticket: +ticket.value });
      });
    });

    function start() {
      if (started) return;
      started = true;
      lostEl._val = 0; gainEl._val = 0;
      update();
    }
    update();
    if ('IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { start(); obs.disconnect(); }
      }, { threshold: 0.3 });
      obs.observe(root);
    } else {
      start();
    }
    // Sliders moved before the card scrolled into view (e.g. keyboard): start right away
    root.addEventListener('input', start, { once: true });
  })();

  // ---------- Before / after switch ----------
  (function () {
    var section = document.querySelector('section#diferencia'); // on the homepage that id is only an old anchor
    if (!section) return;
    var toggle = section.querySelector('.ba-toggle');
    var score = section.querySelector('.bl-score');
    var count = section.querySelector('.bl-count [data-on]');
    var rank = section.querySelector('.bl-rank');
    var status = document.getElementById('ba-status');
    var fmtScore = function (v) { return v.toFixed(1); };

    function set(on, user) {
      section.setAttribute('data-ba', on ? 'on' : 'off');
      toggle.setAttribute('aria-checked', on ? 'true' : 'false');
      tween(score, parseFloat(score.getAttribute(on ? 'data-on' : 'data-off')), fmtScore, 900);
      tween(count, +count.getAttribute(on ? 'data-on' : 'data-off'), fmtNum, 900);
      rank.textContent = rank.getAttribute(on ? 'data-on' : 'data-off');
      if (user) {
        section.classList.add('ba-touched');
        status.textContent = on
          ? 'Ejemplo con BizMapShield: 38 reseñas, la última de hace 2 días.'
          : 'Ejemplo sin BizMapShield: 12 reseñas, la última de hace 5 meses.';
        track('ba_toggle', { state: on ? 'on' : 'off' });
      }
    }

    score._val = 4.4; count._val = 12;
    toggle.addEventListener('click', function () { set(toggle.getAttribute('aria-checked') !== 'true', true); });
    section.querySelectorAll('.ba-toggle-label').forEach(function (label) {
      label.addEventListener('click', function () {
        var on = label.getAttribute('data-set') === 'on';
        if (on !== (toggle.getAttribute('aria-checked') === 'true')) set(on, true);
      });
    });
    section.classList.add('ba-ready');
  })();
})();

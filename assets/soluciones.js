/* BizMapShield: solution packages, recommendation rules and the "Diseñá tu solución" builder.
 *
 * Single source of truth for packages, prices and industry presets. Used by the package cards
 * (paquetes.html), the builder (configurador.html) and Shieldy (shieldy.js). No dependencies, no API calls.
 *
 * LINKS THAT PRE-FILL THE BUILDER (every value is validated; anything else is ignored)
 *   configurador.html?tipo=hotel&sucursales=3&tarjetas=2&stands=1&stickers=4&distintas=1
 *   tipo: an id from CONFIG.industries. Quantities are per location; the missing ones use the industry preset.
 *
 * If a preset in CONFIG.industries changes, update the suggested quantities in industrias.html too.
 *
 * HOW TO PUBLISH OR CHANGE A PACKAGE PRICE (owner approval required)
 *   In CONFIG.packages set startingPrice and priceApproved: true. The card then shows "Desde ₡…".
 *   The approved Esencial price is also static text in index.html, paquetes.html, shieldy.js and
 *   tarjetas-nfc-resenas-google-costa-rica.html (cards, FAQ, metadata): update them if that price changes.
 *   Do NOT store prices that are still pending approval here: this file is public, and anyone can
 *   read it in the browser even while priceApproved is false.
 *
 * OFFICIAL DEVICE PRICES (CRC): CONFIG.products. Every price on the site is rendered from here
 *   (elements with data-price / data-edition) and used by the quote totals and the WhatsApp message.
 *   IVA and delivery are not stated here: each quote confirms them.
 */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '50663889598',

    // maxPoints: largest number of collection points (one location) the package is recommended for
    packages: {
      esencial:    { name: 'BizMapShield Esencial',    maxPoints: 2,        startingPrice: 19900, priceApproved: true },
      crecimiento: { name: 'BizMapShield Crecimiento', maxPoints: 5,        startingPrice: null, priceApproved: false },
      profesional: { name: 'BizMapShield Profesional', maxPoints: 10,       startingPrice: null, priceApproved: false },
      corporativo: { name: 'BizMapShield Corporativo', maxPoints: Infinity, startingPrice: null, priceApproved: false }
    },

    // Official device prices per unit, in colones. Editions: standard and premium (Premium Custom).
    // KEYS in this file map to the product ids below (cards, stands, stickers).
    // Sticker is a programmable NFC sticker (confirmed). Do not describe it as QR-only.
    products: {
      cards:    { name: { standard: 'Tarjeta NFC + QR',                premium: 'Tarjeta personalizada NFC + QR' },
                  prices: { standard: 19900, premium: 29900 } },
      stands:   { name: { standard: 'Stand NFC + QR',                   premium: 'Stand personalizado NFC + QR' },
                  prices: { standard: 29900, premium: 44900 } },
      stickers: { name: { standard: 'Sticker inteligente NFC',         premium: 'Sticker inteligente NFC personalizado' },
                  prices: { standard: 7900,  premium: 12900 } }
    },
    editions: {
      standard: { name: 'Standard' },
      premium:  { name: 'Premium Custom' }
    },

    // Featured package. Retail value is calculated from products above; only the package price is stored.
    bundles: {
      bms360: {
        name: 'BizMapShield 360',
        price: 49900,
        items: [
          { key: 'stands',   edition: 'standard', qty: 1 },
          { key: 'stickers', edition: 'standard', qty: 2 },
          { key: 'cards',    edition: 'standard', qty: 1 }
        ]
      }
    },

    // Suggested devices per location. crmType: the business types the CRM already receives from Shieldy.
    industries: {
      barberia:    { label: 'Barbería',          cards: 3, stands: 1, stickers: 2, crmType: 'Barbería o salón' },
      restaurante: { label: 'Restaurante',       cards: 2, stands: 1, stickers: 6, crmType: 'Restaurante o cafetería' },
      cafeteria:   { label: 'Cafetería',         cards: 2, stands: 1, stickers: 4, crmType: 'Restaurante o cafetería' },
      dental:      { label: 'Clínica dental',    cards: 2, stands: 1, stickers: 1, crmType: 'Clínica' },
      rentacar:    { label: 'Rent a car',        cards: 2, stands: 1, stickers: 2, crmType: 'Servicios' },
      hotel:       { label: 'Hotel',             cards: 3, stands: 2, stickers: 4, crmType: 'Servicios' },
      comercio:    { label: 'Tienda / Comercio', cards: 2, stands: 1, stickers: 2, crmType: 'Tienda' },
      otro:        { label: 'Otro negocio',      cards: 1, stands: 1, stickers: 1, crmType: 'Otro' }
    },

    limits: {
      locations: { min: 1, max: 200 },
      cards:     { min: 0, max: 50 },
      stands:    { min: 0, max: 50 },
      stickers:  { min: 0, max: 50 }
    }
  };

  var DEVICES = {
    cards:    ['tarjeta NFC + QR', 'tarjetas NFC + QR'],
    stands:   ['stand NFC + QR', 'stands NFC + QR'],
    stickers: ['sticker inteligente NFC', 'stickers inteligentes NFC']
  };
  var LABELS = { cards: 'Tarjetas NFC + QR', stands: 'Stands NFC + QR', stickers: 'Stickers inteligentes NFC' };
  var KEYS = ['cards', 'stands', 'stickers'];

  // ---------- Rules (pure functions) ----------

  // Any input → whole number inside the field's limits. Empty or non-numeric input becomes the minimum.
  function clamp(field, value) {
    var lim = CONFIG.limits[field];
    var n = Math.floor(Number(String(value).trim().replace(',', '.')));
    if (!isFinite(n)) n = lim.min;
    return Math.min(lim.max, Math.max(lim.min, n));
  }

  function recommend(points, locations) {
    if (points < 1) return null;
    if (locations > 1) return 'corporativo';
    var ids = Object.keys(CONFIG.packages);
    for (var i = 0; i < ids.length; i++) {
      if (points <= CONFIG.packages[ids[i]].maxPoints) return ids[i];
    }
    return 'corporativo';
  }

  // { industry, locations, cards, stands, stickers, varies } (quantities per location) → validated totals.
  // varies: each branch needs its own setup, so the quantities are only a reference for the consultation.
  function compute(input) {
    var industry = Object.prototype.hasOwnProperty.call(CONFIG.industries, input.industry) ? input.industry : 'otro';
    var locations = clamp('locations', input.locations);
    var per = {}, total = {}, perPoints = 0;
    KEYS.forEach(function (k) {
      per[k] = clamp(k, input[k]);
      total[k] = per[k] * locations;
      perPoints += per[k];
    });
    var points = perPoints * locations;
    return { industry: industry, locations: locations, per: per, total: total, perPoints: perPoints, points: points,
      varies: locations > 1 && input.varies === true, pkg: recommend(points, locations) };
  }

  // Shieldy interview → suggested system. Starts from where customers are attended and how many people
  // attend them; the industry preset fills the gaps. Every preferred device gets at least one unit.
  // { industry, locations, varies, areas: [ids], staff: id, devices: [keys] }; empty lists mean "not sure".
  function fromInterview(a) {
    var preset = CONFIG.industries[a.industry] || CONFIG.industries.otro;
    var has = function (id) { return a.areas.indexOf(id) !== -1; };
    var per = { cards: preset.cards, stands: preset.stands, stickers: preset.stickers };
    if (a.areas.length) {
      per.stands = (has('caja') ? 1 : 0) + (has('recepcion') ? 1 : 0);
      per.stickers = (has('entrada') ? 1 : 0) + (has('espera') ? 1 : 0) +
        (has('mesas') ? Math.max(2, preset.stickers - 1) : 0) + (has('estaciones') ? 2 : 0);
    }
    per.cards = { '1-2': 1, '3-5': 2, '6-10': 4, '10+': 6 }[a.staff] || preset.cards;
    if (a.devices.length) {
      KEYS.forEach(function (k) { per[k] = a.devices.indexOf(k) === -1 ? 0 : Math.max(1, per[k]); });
    }
    return compute({ industry: a.industry, locations: a.locations, varies: a.varies, cards: per.cards, stands: per.stands, stickers: per.stickers });
  }

  function count(key, n) { return n + ' ' + DEVICES[key][n === 1 ? 0 : 1]; }

  function listDevices(quantities) {
    return KEYS.filter(function (k) { return quantities[k] > 0; })
      .map(function (k) { return count(k, quantities[k]); }).join(', ');
  }

  // Every device is listed, including zeros, so the request is unambiguous
  function breakdown(quantities) {
    return KEYS.map(function (k) { return '- ' + LABELS[k] + ': ' + quantities[k]; });
  }

  // ---------- Prices ----------
  function formatCRC(n) { return '₡' + Number(n).toLocaleString('en-US'); }

  // Unit price of a device for an edition, or null when unknown
  function unitPrice(key, edition) {
    var p = CONFIG.products[key];
    return p && Object.prototype.hasOwnProperty.call(p.prices, edition) ? p.prices[edition] : null;
  }

  // Featured package: retail value from the centralized unit prices, package price and savings
  function bundleSummary(id) {
    var b = CONFIG.bundles[id];
    var retail = b.items.reduce(function (sum, it) { return sum + unitPrice(it.key, it.edition) * it.qty; }, 0);
    return { id: id, name: b.name, price: b.price, retail: retail, savings: retail - b.price, items: b.items };
  }

  // Commercial name of a device in an edition
  function productName(key, edition) {
    var p = CONFIG.products[key];
    var ed = Object.prototype.hasOwnProperty.call(p.name, edition) ? edition : 'standard';
    return p.name[ed];
  }

  // Reference total for the devices in a result (totals for all locations), using the official unit prices
  function quote(result, edition) {
    var ed = Object.prototype.hasOwnProperty.call(CONFIG.editions, edition) ? edition : 'standard';
    var rows = KEYS.map(function (k) {
      var unit = unitPrice(k, ed), qty = result.total[k];
      return { key: k, name: productName(k, ed), qty: qty, unit: unit, subtotal: unit * qty };
    });
    var total = rows.reduce(function (sum, r) { return sum + r.subtotal; }, 0);
    return { edition: ed, editionName: CONFIG.editions[ed].name, rows: rows, total: total };
  }

  // extra: optional lines ("Áreas de atención: …") added by Shieldy
  function message(result, extra) {
    var many = result.locations > 1;
    var lines = [
      '¡Hola! Diseñé mi sistema de captación de reseñas en bizmapshieldcr.com y quiero una cotización personalizada.',
      '',
      'Tipo de negocio: ' + CONFIG.industries[result.industry].label,
      'Sucursales: ' + result.locations,
      '',
      many ? 'Cantidades POR SUCURSAL:' : 'Cantidades para 1 sucursal:'
    ].concat(breakdown(result.per), '- Puntos de captación: ' + result.perPoints);
    if (many) {
      lines = lines.concat('', 'TOTAL en ' + result.locations + ' sucursales:', breakdown(result.total), '- Puntos de captación: ' + result.points);
    }
    if (result.varies) {
      lines.push('', 'Mis sucursales necesitan configuraciones diferentes. Estas cantidades son de referencia: quiero una asesoría para definir cada sucursal.');
    }
    if (result.edition) {
      var q = quote(result, result.edition);
      lines = lines.concat('', 'Edición: ' + q.editionName, 'Referencia de equipos (precio unitario × cantidad):');
      q.rows.forEach(function (r) {
        if (r.qty > 0) lines.push('- ' + r.name + ': ' + r.qty + ' × ' + formatCRC(r.unit) + ' = ' + formatCRC(r.subtotal));
      });
      lines.push('Total referencial de equipos: ' + formatCRC(q.total), 'Impuestos, envío e instalación se confirman en la cotización.');
    }
    lines.push('', 'Solución recomendada: ' + CONFIG.packages[result.pkg].name);
    return lines.concat(extra || []).join('\n');
  }

  // ---------- Builder links ----------
  var PARAMS = { locations: 'sucursales', cards: 'tarjetas', stands: 'stands', stickers: 'stickers' };

  // Query string → builder state, or null when it carries nothing usable
  function fromQuery(search) {
    var q = new URLSearchParams(search);
    var known = Object.prototype.hasOwnProperty.call(CONFIG.industries, q.get('tipo'));
    var industry = known ? q.get('tipo') : Object.keys(CONFIG.industries)[0];
    var state = { industry: industry, locations: 1, varies: q.get('distintas') === '1' };
    var found = known;
    KEYS.forEach(function (k) { state[k] = CONFIG.industries[industry][k]; });
    Object.keys(PARAMS).forEach(function (f) {
      var raw = q.get(PARAMS[f]);
      if (!/^\d{1,4}$/.test(raw || '')) return;
      state[f] = clamp(f, raw);
      found = true;
    });
    return found ? compute(state) : null;
  }

  // Builder state → query string. Other parameters (utm_…) are kept.
  function toQuery(result, search) {
    var q = new URLSearchParams(search || '');
    q.set('tipo', result.industry);
    q.set(PARAMS.locations, result.locations);
    KEYS.forEach(function (k) { q.set(PARAMS[k], result.per[k]); });
    if (result.varies) q.set('distintas', '1'); else q.delete('distintas');
    return '?' + q.toString();
  }

  function whatsappUrl(text) {
    return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
  }

  // Published price of a package, or null while it has not been approved
  function publicPrice(id) {
    var p = CONFIG.packages[id];
    return p && p.priceApproved === true && p.startingPrice > 0 ? '₡' + p.startingPrice.toLocaleString('en-US') : null;
  }

  window.BMS_SOLUCIONES = {
    config: CONFIG, clamp: clamp, recommend: recommend, compute: compute, fromInterview: fromInterview,
    listDevices: listDevices, message: message, whatsappUrl: whatsappUrl, publicPrice: publicPrice,
    fromQuery: fromQuery, toQuery: toQuery, unitPrice: unitPrice, productName: productName, formatCRC: formatCRC, quote: quote,
    bundleSummary: bundleSummary
  };

  // ---------- Official prices and names: rendered from CONFIG so every page shows the same values ----------
  document.querySelectorAll('[data-price][data-edition]').forEach(function (el) {
    var v = unitPrice(el.getAttribute('data-price'), el.getAttribute('data-edition'));
    if (v !== null) el.textContent = formatCRC(v);
  });
  document.querySelectorAll('[data-product-name][data-edition]').forEach(function (el) {
    el.textContent = productName(el.getAttribute('data-product-name'), el.getAttribute('data-edition'));
  });

  // ---------- Package cards: prices appear only once approved ----------
  document.querySelectorAll('[data-pkg-price]').forEach(function (el) {
    var price = publicPrice(el.getAttribute('data-pkg-price'));
    if (!price) return; // the static text already says how it is quoted
    el.textContent = 'Desde ' + price;
    el.classList.add('has-price');
  });

  // ---------- Interactive builder ----------
  var form = document.getElementById('sb-form');
  if (!form) return;

  var byId = function (id) { return document.getElementById(id); };
  var typeSelect = byId('sb-type');
  var FIELDS = ['locations'].concat(KEYS);
  var inputs = {};
  FIELDS.forEach(function (f) { inputs[f] = byId('sb-' + f); });
  var varies = byId('sb-varies');
  var cta = byId('sb-cta'), status = byId('sb-status'), error = byId('sb-error');
  var statusTimer, urlTimer, started = false;

  function trackStart() {
    if (started) return;
    started = true;
    try { if (typeof window.bmsTrack === 'function') window.bmsTrack('solution_builder_start', { business_type: typeSelect.value }); } catch (e) { /* tracking is best-effort */ }
  }

  // Only a visitor's own changes are written to the address
  var touched = false;
  ['input', 'change', 'click'].forEach(function (type) {
    form.addEventListener(type, function () { touched = true; }, true);
  });

  function read() {
    var state = { industry: typeSelect.value, varies: varies.checked };
    FIELDS.forEach(function (f) { state[f] = inputs[f].value; });
    var r = compute(state);
    var checked = form.querySelector('input[name="sb-edition"]:checked');
    r.edition = checked ? checked.value : 'standard';
    return r;
  }

  function showError(field) {
    FIELDS.forEach(function (f) { inputs[f].removeAttribute('aria-invalid'); });
    error.hidden = !field;
    if (!field) { error.textContent = ''; return; }
    var lim = CONFIG.limits[field];
    inputs[field].setAttribute('aria-invalid', 'true');
    error.textContent = inputs[field].getAttribute('data-name') + ': usá un número entero entre ' + lim.min + ' y ' + lim.max + '.';
  }

  function isValid(field) {
    var raw = inputs[field].value.trim();
    return raw !== '' && Number(raw) === clamp(field, raw);
  }

  function render() {
    var r = read();
    byId('sb-out-locations').textContent = r.locations;
    KEYS.forEach(function (k) {
      byId('sb-per-' + k).textContent = r.per[k];
      byId('sb-out-' + k).textContent = r.total[k];
    });
    byId('sb-varies-row').hidden = r.locations < 2;
    byId('sb-varies-note').hidden = !r.varies;
    byId('sb-out-points').textContent = r.points;
    byId('sb-out-points-label').textContent = r.points === 1 ? 'punto estratégico de captación' : 'puntos estratégicos de captación';
    byId('sb-out-math').textContent = r.locations > 1 ? r.perPoints + ' por sucursal × ' + r.locations + ' sucursales' : 'En 1 sucursal';
    byId('sb-out-pkg').textContent = r.pkg ? CONFIG.packages[r.pkg].name : 'Agregá al menos un punto de captación';

    var q = quote(r, r.edition);
    byId('sb-quote-edition').textContent = q.editionName;
    q.rows.forEach(function (row) {
      byId('sb-unit-' + row.key).textContent = formatCRC(row.unit);
      byId('sb-q-' + row.key).textContent = row.qty;
      byId('sb-sub-' + row.key).textContent = formatCRC(row.subtotal);
    });
    byId('sb-quote-total').textContent = formatCRC(q.total);

    FIELDS.forEach(function (f) {
      var value = clamp(f, inputs[f].value);
      form.querySelector('[data-step="-1"][data-field="' + f + '"]').disabled = value <= CONFIG.limits[f].min;
      form.querySelector('[data-step="1"][data-field="' + f + '"]').disabled = value >= CONFIG.limits[f].max;
    });

    if (r.pkg) {
      cta.href = whatsappUrl(message(r));
      cta.removeAttribute('aria-disabled');
    } else {
      cta.removeAttribute('href');
      cta.setAttribute('aria-disabled', 'true');
    }

    // Keep the combination in the address: reloading, sharing or coming back with the browser restores it
    clearTimeout(urlTimer);
    urlTimer = setTimeout(function () {
      if (!touched) return;
      try { history.replaceState(history.state, '', toQuery(r, location.search) + location.hash); } catch (e) { /* not essential */ }
    }, 250);

    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
      status.textContent = r.pkg
        ? 'Total: ' + r.points + (r.points === 1 ? ' punto' : ' puntos') + ' de captación. Solución recomendada: ' + CONFIG.packages[r.pkg].name + '.'
        : 'Agregá al menos un punto de captación.';
    }, 600);
  }

  function load(r) {
    typeSelect.value = r.industry;
    inputs.locations.value = r.locations;
    varies.checked = r.varies;
    KEYS.forEach(function (k) { inputs[k].value = r.per[k]; });
    showError(null);
    render();
  }

  function applyPreset() {
    var preset = CONFIG.industries[typeSelect.value];
    KEYS.forEach(function (k) { inputs[k].value = preset[k]; });
    showError(null);
    render();
  }

  typeSelect.addEventListener('change', function () { trackStart(); applyPreset(); });
  byId('sb-reset').addEventListener('click', applyPreset);
  varies.addEventListener('change', render);
  form.querySelectorAll('input[name="sb-edition"]').forEach(function (radio) {
    radio.addEventListener('change', function () { trackStart(); render(); });
  });

  form.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-step]');
    if (!btn) return;
    trackStart();
    var field = btn.getAttribute('data-field');
    inputs[field].value = clamp(field, clamp(field, inputs[field].value) + Number(btn.getAttribute('data-step')));
    showError(null);
    render();
    if (btn.disabled) inputs[field].focus(); // a disabled button would drop keyboard focus
  });

  FIELDS.forEach(function (f) {
    inputs[f].addEventListener('input', function () {
      trackStart();
      // An empty field is just someone typing; it is corrected on change
      showError(inputs[f].value === '' && !inputs[f].validity.badInput ? null : isValid(f) ? null : f);
      render();
    });
    // Leaving the field: write back the number that is really being used
    inputs[f].addEventListener('change', function () {
      var ok = isValid(f);
      inputs[f].value = clamp(f, inputs[f].value);
      if (ok) showError(null);
      render();
    });
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });

  // Shieldy hands over its recommendation so the visitor can fine-tune it here
  document.addEventListener('bms:solucion', function (e) { touched = true; load(compute(e.detail || {})); });

  // Links from industrias.html, empresas.html or Shieldy on another page
  var linked = fromQuery(location.search);
  if (linked) load(linked); else render();
})();

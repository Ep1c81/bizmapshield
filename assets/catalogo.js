/* BizMapShield: catálogo de productos y cotización rápida (catalogo.html).
 *
 * Precios, nombres y el paquete BizMapShield 360 salen de assets/soluciones.js (CONFIG).
 * Sin registro, sin pagos en línea y sin envíos automáticos: el cliente decide cuándo abrir WhatsApp.
 */
(function () {
  'use strict';

  var S = window.BMS_SOLUCIONES;
  var root = document.getElementById('catalogo');
  if (!S || !root) return;

  var CFG = S.config;
  var STORAGE_KEY = 'bms-cotizacion-v1';
  var MAX_QTY = 50;

  // Seis productos. Cada uno tiene su propia imagen (assets/catalog). Las imágenes son ilustrativas.
  var PRODUCTS = [
    { id: 'stand-standard',   key: 'stands',   edition: 'standard', type: 'stands',   img: 'assets/catalog/01-stand-standard.webp',
      desc: 'Convertí tu mostrador en un punto de conexión directa con las reseñas de Google.', alt: 'Stand NFC + QR Standard sobre un mostrador' },
    { id: 'stand-premium',    key: 'stands',   edition: 'premium',  type: 'stands',   img: 'assets/catalog/02-stand-premium.webp',
      desc: 'Tu identidad corporativa y nuestra tecnología, integradas en una solución exclusiva para tu negocio.', alt: 'Stand personalizado con la identidad de un negocio ficticio' },
    { id: 'tarjeta-standard', key: 'cards',    edition: 'standard', type: 'tarjetas', img: 'assets/catalog/03-tarjeta-standard.webp',
      desc: 'Facilitá que tus clientes compartan su experiencia desde cualquier punto de atención.', alt: 'Tarjeta NFC + QR Standard' },
    { id: 'tarjeta-premium',  key: 'cards',    edition: 'premium',  type: 'tarjetas', img: 'assets/catalog/04-tarjeta-premium.webp',
      desc: 'Una experiencia profesional personalizada con los colores y el logo de tu negocio.', alt: 'Tarjeta personalizada con la identidad de un negocio ficticio' },
    { id: 'sticker-standard', key: 'stickers', edition: 'standard', type: 'stickers', img: 'assets/catalog/05-sticker-standard.webp',
      desc: 'Aprovechá puntos estratégicos de tu establecimiento para facilitar nuevas reseñas.', alt: 'Sticker inteligente NFC Standard' },
    { id: 'sticker-premium',  key: 'stickers', edition: 'premium',  type: 'stickers', img: 'assets/catalog/06-sticker-premium.webp',
      desc: 'Integrá la tecnología NFC con la identidad visual de tu marca.', alt: 'Sticker NFC personalizado con la identidad de un negocio ficticio' }
  ];
  var BUNDLE_IMG = 'assets/catalog/bms360.webp';

  var EDITION_FEATURES = {
    standard: ['Configuración NFC y QR, según el dispositivo.', 'Conexión directa a reseñas de Google.', 'Programación y pruebas de funcionamiento.', 'Asesoría de implementación.'],
    premium: ['Todo lo incluido en Standard.', 'Personalización con logo y colores corporativos.', 'Diseño gráfico profesional.', 'Acabado personalizado.', 'Una revisión de diseño incluida.']
  };

  function byId(id) { return document.getElementById(id); }
  function fmt(n) { return S.formatCRC(n); }
  function unit(p) { return S.unitPrice(p.key, p.edition); }
  function nameOf(p) { return S.productName(p.key, p.edition); }
  function editionName(ed) { return CFG.editions[ed].name; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- Basket (localStorage, no account) ----------
  // Lines: { id, qty } where id is a product id or 'bms360'
  function loadBasket() {
    try {
      var raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(function (l) { return l && l.id && l.qty > 0; }) : [];
    } catch (e) { return []; }
  }
  var basket = loadBasket();
  function saveBasket() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(basket)); } catch (e) { /* private mode: the basket still works for this visit */ }
  }
  function clampQty(q) { q = Math.floor(Number(q)); return isFinite(q) ? Math.min(MAX_QTY, Math.max(1, q)) : 1; }

  function addToBasket(id, qty) {
    var line = basket.filter(function (l) { return l.id === id; })[0];
    if (line) line.qty = clampQty(line.qty + qty); else basket.push({ id: id, qty: clampQty(qty) });
    saveBasket(); renderBasket();
  }
  function setQty(id, qty) {
    var line = basket.filter(function (l) { return l.id === id; })[0];
    if (!line) return;
    line.qty = clampQty(qty); saveBasket(); renderBasket();
  }
  function removeLine(id) {
    basket = basket.filter(function (l) { return l.id !== id; });
    saveBasket(); renderBasket();
  }

  function findProduct(id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; }

  // Each basket line → { label, edition, unit, qty, subtotal }
  function describeLine(l) {
    if (l.id === 'bms360') {
      var b = S.bundleSummary('bms360');
      return { id: l.id, label: b.name + ' (paquete)', edition: 'Paquete', unit: b.price, qty: l.qty, subtotal: b.price * l.qty, bundle: true };
    }
    var p = findProduct(l.id);
    if (!p) return null;
    return { id: l.id, label: nameOf(p), edition: editionName(p.edition), unit: unit(p), qty: l.qty, subtotal: unit(p) * l.qty };
  }

  function basketLines() { return basket.map(describeLine).filter(Boolean); }
  function basketTotal(lines) { return lines.reduce(function (s, x) { return s + x.subtotal; }, 0); }
  function basketCount() { return basket.reduce(function (s, l) { return s + l.qty; }, 0); }

  // ---------- WhatsApp quotation (opened by the visitor, never sent automatically) ----------
  function quoteMessage(lines) {
    var out = ['Hola, quiero una cotización de BizMapShield.', '', 'Productos seleccionados:'];
    lines.forEach(function (x) {
      out.push('- ' + x.qty + ' × ' + x.label + ' (' + x.edition + '): ' + fmt(x.unit) + ' c/u = ' + fmt(x.subtotal));
    });
    out.push('', 'Total referencial: ' + fmt(basketTotal(lines)));
    out.push('Impuestos, envío e instalación se confirman en la cotización.');
    return out.join('\n');
  }
  function quoteUrl(lines) { return S.whatsappUrl(quoteMessage(lines)); }

  // ---------- Rendering ----------
  function priceTag(amount) { return '<span class="cat-price" data-amount="' + amount + '">' + fmt(amount) + '</span>'; }

  function qtyControl(prefix, id, value) {
    return '<div class="cat-qty" role="group" aria-label="Cantidad">' +
      '<button type="button" data-qty-step="-1" data-target="' + prefix + id + '" aria-label="Quitar uno">−</button>' +
      '<input type="number" inputmode="numeric" min="1" max="' + MAX_QTY + '" value="' + value + '" id="' + prefix + id + '" data-qty-input="' + prefix + id + '" aria-label="Cantidad" />' +
      '<button type="button" data-qty-step="1" data-target="' + prefix + id + '" aria-label="Agregar uno">+</button></div>';
  }

  function productCard(p, index) {
    var ed = p.edition;
    return '<article class="cat-card" id="producto-' + p.id + '" data-type="' + p.type + '" data-edition="' + ed + '" style="--d:' + (index * 0.06).toFixed(2) + 's">' +
      '<figure class="cat-media"><button type="button" class="cat-zoom" data-zoom="' + p.id + '" aria-label="Ampliar imagen: ' + esc(nameOf(p)) + '">' +
      '<img src="' + p.img + '" width="960" height="720" loading="lazy" decoding="async" alt="' + esc(p.alt) + '" />' +
      '<span class="cat-zoom-hint" aria-hidden="true">Ampliar</span></button>' +
      '<figcaption>Imagen ilustrativa</figcaption></figure>' +
      '<div class="cat-body">' +
      '<span class="cat-chip cat-chip-' + ed + '">' + esc(editionName(ed)) + '</span>' +
      '<h3>' + esc(nameOf(p)) + '</h3>' +
      '<p class="cat-desc">' + esc(p.desc) + '</p>' +
      '<div class="cat-buy">' +
      '<div class="cat-price-row">' + priceTag(unit(p)) + '<span class="cat-unit">c/u</span></div>' +
      qtyControl('qty-', p.id, 1) +
      '</div>' +
      '<div class="cat-actions">' +
      '<button type="button" class="cat-btn-ghost" data-detail="' + p.id + '">Ver detalles</button>' +
      '<button type="button" class="cat-btn-primary" data-add="' + p.id + '">Agregar a mi cotización</button>' +
      '</div></div></article>';
  }

  function renderGrid() {
    var grid = byId('cat-grid');
    grid.innerHTML = PRODUCTS.map(productCard).join('');
  }

  function renderFeatured() {
    var b = S.bundleSummary('bms360');
    byId('bms-name').textContent = b.name;
    byId('bms-retail').textContent = fmt(b.retail);
    byId('bms-price').textContent = fmt(b.price);
    byId('bms-savings').textContent = fmt(b.savings);
    byId('bms-retail-note').textContent = 'Valor de los productos por separado';
    var list = byId('bms-items');
    list.innerHTML = b.items.map(function (it) {
      var p = PRODUCTS.filter(function (x) { return x.key === it.key && x.edition === it.edition; })[0];
      return '<li><span>' + it.qty + ' × ' + esc(S.productName(it.key, it.edition)) + '</span><b>' + fmt(S.unitPrice(it.key, it.edition) * it.qty) + '</b></li>';
    }).join('');
    byId('bms-add').setAttribute('data-add', 'bms360');
  }

  // Filters: type and edition, applied instantly without reloading
  var filter = { type: 'all', edition: 'all' };
  function applyFilters() {
    var visible = 0;
    document.querySelectorAll('#cat-grid .cat-card').forEach(function (card) {
      var okType = filter.type === 'all' || card.getAttribute('data-type') === filter.type;
      var okEd = filter.edition === 'all' || card.getAttribute('data-edition') === filter.edition;
      var show = okType && okEd && filter.type !== 'paquetes';
      card.hidden = !show;
      if (show) visible++;
    });
    var featured = byId('bms-featured');
    var showFeatured = (filter.type === 'all' || filter.type === 'paquetes') && (filter.edition === 'all' || filter.edition === 'standard');
    featured.hidden = !showFeatured;
    if (showFeatured) visible++;
    byId('cat-empty').hidden = visible > 0;
    byId('cat-count').textContent = visible === 1 ? '1 solución' : visible + ' soluciones';
    setPressed('filter-type', filter.type);
    setPressed('filter-edition', filter.edition);
  }
  function setPressed(group, value) {
    document.querySelectorAll('[data-' + group + ']').forEach(function (btn) {
      var v = btn.getAttribute('data-' + group);
      btn.setAttribute('aria-pressed', v === value ? 'true' : 'false');
    });
  }

  function renderBasket() {
    var lines = basketLines();
    var total = basketTotal(lines);
    var count = basketCount();
    byId('cot-count').textContent = count;
    byId('cot-fab').setAttribute('aria-label', 'Abrir mi cotización: ' + count + (count === 1 ? ' artículo' : ' artículos'));
    byId('cot-fab').classList.toggle('has-items', count > 0);
    var body = byId('cot-lines');
    if (!lines.length) {
      body.innerHTML = '<p class="cot-empty">Tu cotización está vacía. Elegí productos del catálogo y agregalos aquí.</p>';
      byId('cot-total').textContent = fmt(0);
      byId('cot-wa').setAttribute('aria-disabled', 'true');
      byId('cot-wa').removeAttribute('href');
      return;
    }
    body.innerHTML = lines.map(function (x) {
      return '<li class="cot-line" data-line="' + x.id + '">' +
        '<div class="cot-line-info"><b>' + esc(x.label) + '</b><span class="cat-chip cat-chip-' + (x.bundle ? 'bundle' : (x.edition === 'Premium Custom' ? 'premium' : 'standard')) + '">' + esc(x.edition) + '</span>' +
        '<small>' + fmt(x.unit) + ' c/u</small></div>' +
        '<div class="cot-line-qty">' + qtyControl('cot-', x.id, x.qty) + '</div>' +
        '<div class="cot-line-sub"><b>' + fmt(x.subtotal) + '</b>' +
        '<button type="button" class="cot-remove" data-remove="' + x.id + '" aria-label="Quitar ' + esc(x.label) + ' de mi cotización">Quitar</button></div>' +
        '</li>';
    }).join('');
    byId('cot-total').textContent = fmt(total);
    var wa = byId('cot-wa');
    wa.setAttribute('href', quoteUrl(lines));
    wa.removeAttribute('aria-disabled');
  }

  // ---------- Dialogs ----------
  var lastFocus = null;
  function openDialog(d, opener) {
    lastFocus = opener || document.activeElement;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function closeDialog(d) {
    if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function openZoom(id) {
    var p = findProduct(id);
    if (!p) return;
    var img = byId('zoom-img');
    img.src = p.img; img.alt = p.alt;
    byId('zoom-caption').textContent = nameOf(p) + ' · Imagen ilustrativa';
    openDialog(byId('zoom'), document.querySelector('[data-zoom="' + id + '"]'));
  }

  function openDetail(id) {
    var p = findProduct(id);
    if (!p) return;
    byId('detail-img').src = p.img; byId('detail-img').alt = p.alt;
    byId('detail-chip').textContent = editionName(p.edition);
    byId('detail-chip').className = 'cat-chip cat-chip-' + p.edition;
    byId('detail-name').textContent = nameOf(p);
    byId('detail-desc').textContent = p.desc;
    byId('detail-price').textContent = fmt(unit(p));
    byId('detail-features').innerHTML = EDITION_FEATURES[p.edition].map(function (f) { return '<li><span class="check" aria-hidden="true">✓</span> ' + esc(f) + '</li>'; }).join('');
    byId('detail-add').setAttribute('data-add', p.id);
    var q = byId('qty-' + p.id);
    byId('detail-qty').value = q ? q.value : 1;
    openDialog(byId('detail'), document.querySelector('[data-detail="' + p.id + '"]'));
  }

  // ---------- Events ----------
  root.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;

    if (t.hasAttribute('data-filter-type')) { filter.type = t.getAttribute('data-filter-type'); applyFilters(); return; }
    if (t.hasAttribute('data-filter-edition')) { filter.edition = t.getAttribute('data-filter-edition'); applyFilters(); return; }
    if (t.hasAttribute('data-zoom')) { openZoom(t.getAttribute('data-zoom')); return; }
    if (t.hasAttribute('data-detail')) { openDetail(t.getAttribute('data-detail')); return; }
    if (t.hasAttribute('data-close')) { closeDialog(t.closest('dialog')); return; }
    if (t.hasAttribute('data-remove')) { removeLine(t.getAttribute('data-remove')); return; }
    if (t.id === 'cot-fab') { openDialog(byId('cotizacion'), byId('cot-fab')); renderBasket(); return; }
    if (t.id === 'cot-clear') { basket = []; saveBasket(); renderBasket(); return; }
    if (t.hasAttribute('data-add')) {
      var id = t.getAttribute('data-add');
      var qty = 1;
      if (t.id === 'detail-add') qty = clampQty(byId('detail-qty').value);
      else if (id !== 'bms360') qty = clampQty((byId('qty-' + id) || { value: 1 }).value);
      addToBasket(id, qty);
      announce('Agregado a tu cotización: ' + (id === 'bms360' ? 'BizMapShield 360' : nameOf(findProduct(id))) + '. Tenés ' + basketCount() + (basketCount() === 1 ? ' artículo.' : ' artículos.'));
      if (t.hasAttribute('data-open-after')) { openDialog(byId('cotizacion'), byId('cot-fab')); renderBasket(); }
      return;
    }
    if (t.hasAttribute('data-qty-step')) {
      var target = byId(t.getAttribute('data-target'));
      if (!target) return;
      target.value = clampQty(Number(target.value) + Number(t.getAttribute('data-qty-step')));
      target.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  root.addEventListener('change', function (e) {
    var input = e.target;
    if (!input.hasAttribute('data-qty-input')) return;
    var name = input.getAttribute('data-qty-input');
    input.value = clampQty(input.value);
    if (name.indexOf('cot-') === 0) setQty(name.slice(4), Number(input.value));
  });

  byId('detail-qty').addEventListener('change', function (e) { e.target.value = clampQty(e.target.value); });

  // Click on the backdrop closes a dialog
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) closeDialog(d); });
  });

  byId('zoom-img').addEventListener('click', function () { closeDialog(byId('zoom')); });

  // Live region for screen readers
  function announce(msg) { var el = byId('cat-status'); if (el) { el.textContent = ''; setTimeout(function () { el.textContent = msg; }, 50); } }

  // ---------- Init ----------
  renderGrid();
  renderFeatured();
  applyFilters();
  renderBasket();
  // Featured package CTA opens the basket after adding
  byId('bms-add').setAttribute('data-open-after', '');

  // Deep link from the homepage: catalogo.html#producto-<id>
  var hash = location.hash.replace('#', '');
  if (hash.indexOf('producto-') === 0) {
    var target = byId(hash);
    if (target && !target.hidden) target.scrollIntoView({ block: 'center' });
  }
})();

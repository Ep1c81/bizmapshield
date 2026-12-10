// Shieldy: BizMapShield's website assistant. Rule-based, no AI or paid services.
// Package rules and presets come from assets/soluciones.js, which must load first.
(() => {
  'use strict';
  if (document.getElementById('shieldy-root')) return;
  const WA = '50663889598';
  const root = document.createElement('div');
  root.id = 'shieldy-root';
  root.innerHTML = `<aside id="shieldy-panel" role="dialog" aria-label="Asistente Shieldy" hidden><div id="shieldy-head"><span class="robot" aria-hidden="true">🤖</span><div><strong>Shieldy 🛡️</strong><small>Asistente de BizMapShield</small></div><button id="shieldy-close" aria-label="Cerrar conversación" type="button">×</button></div><div id="shieldy-messages" role="log" aria-live="polite"></div><div id="shieldy-actions"></div><form id="shieldy-form" hidden><label for="sh-name">Tu nombre</label><input id="sh-name" name="nombre" required maxlength="80" autocomplete="name"><label for="sh-business">Nombre del negocio</label><input id="sh-business" name="negocio" required maxlength="100"><label for="sh-zone">Zona del negocio</label><input id="sh-zone" name="zona" required maxlength="80" placeholder="Ej. Santa Ana"><label for="sh-type">Tipo de negocio</label><select id="sh-type" name="tipo" required><option value="">Seleccioná una opción</option><option>Barbería o salón</option><option>Restaurante o cafetería</option><option>Clínica</option><option>Tienda</option><option>Servicios</option><option>Otro</option></select><label for="sh-plan">Solución de interés</label><select id="sh-plan" name="plan"><option>No estoy seguro</option><option>BizMapShield Esencial</option><option>BizMapShield Crecimiento</option><option>BizMapShield Profesional</option><option>BizMapShield Corporativo</option></select><label for="sh-phone">WhatsApp del negocio</label><input id="sh-phone" name="telefono" type="tel" required maxlength="30" autocomplete="tel" placeholder="Ej. 8888-8888" pattern="[0-9 +\\(\\)\\-]{8,30}"><label for="sh-consent"><input id="sh-consent" type="checkbox" name="consentimiento" required> Autorizo a BizMapShield a guardar estos datos y contactarme sobre la prueba gratis solicitada.</label><label for="sh-wa-consent"><input id="sh-wa-consent" type="checkbox" name="consentimiento_whatsapp" required> Autorizo a BizMapShield a contactarme por WhatsApp sobre mi prueba gratis de 14 días, con información y ofertas de sus servicios. Puedo darme de baja en cualquier momento respondiendo SALIR.</label><input name="website_url" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px" aria-label="Dejar vacío"><small class="sh-terms"><strong>Prueba de 14 días con tarjetas NFC/QR prestadas, sin obligación de compra.</strong> Tarjeta no devuelta o dañada: US$60 c/u (aprox. ₡27,300 al tipo de cambio del día). <a href="/legal.html#prueba-gratis" target="_blank" rel="noopener">Ver condiciones</a></small><small>Al continuar intentaremos registrar tu solicitud en nuestro CRM y abriremos WhatsApp con el mensaje preparado. Revisá el mensaje y tocá Enviar. Si el registro falla, todavía podés escribirnos por WhatsApp.</small><button type="submit">Activar prueba gratis y abrir WhatsApp ↗</button></form><form id="shieldy-quote" hidden><label for="sq-name">Tu nombre</label><input id="sq-name" name="nombre" required maxlength="80" autocomplete="name"><label for="sq-business">Nombre del negocio</label><input id="sq-business" name="negocio" required maxlength="100" autocomplete="organization"><label for="sq-zone">Zona del negocio</label><input id="sq-zone" name="zona" required maxlength="80" placeholder="Ej. Santa Ana"><label for="sq-phone">WhatsApp o teléfono</label><input id="sq-phone" name="telefono" type="tel" required maxlength="30" autocomplete="tel" placeholder="Ej. 8888-8888" pattern="[0-9 +\\(\\)\\-]{8,30}"><label for="sq-consent"><input id="sq-consent" type="checkbox" name="consentimiento" required> Autorizo a BizMapShield a guardar estos datos y contactarme únicamente sobre esta cotización.</label><input name="website_url" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px" aria-label="Dejar vacío"><small>No te vamos a enviar promociones por dejar estos datos. <a href="/legal.html#privacidad" target="_blank" rel="noopener">Política de Privacidad</a></small><button type="submit">Guardar mis datos para la cotización</button></form></aside><button id="shieldy-open" type="button" aria-label="Abrir asistente Shieldy" aria-expanded="false" aria-controls="shieldy-panel">🤖</button>`;
  document.body.appendChild(root);
  const panel = root.querySelector('#shieldy-panel'),
    open = root.querySelector('#shieldy-open'),
    close = root.querySelector('#shieldy-close'),
    log = root.querySelector('#shieldy-messages'),
    actions = root.querySelector('#shieldy-actions'),
    form = root.querySelector('#shieldy-form'),
    quote = root.querySelector('#shieldy-quote');
  let greeted = false;
  function say(t, who = 'bot') {
    const p = document.createElement('p');
    p.className = who;
    p.textContent = t;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function choices(items) {
    actions.replaceChildren();
    items.forEach(([label, fn, primary]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      if (primary) b.className = 'primary';
      b.addEventListener('click', () => {
        say(label, 'user');
        fn();
      });
      actions.appendChild(b);
    });
  }
  function menu() {
    form.hidden = quote.hidden = true;
    choices([
      ...(SOL ? [['Diseñar mi solución', design, true]] : []),
      ['¿Cómo funciona?', () => answer('funciona')],
      ['Ver precios', () => answer('precios')],
      ['¿Qué garantía tengo?', () => answer('garantia')],
      ['¿Necesito instalar una app?', () => answer('app')],
      ['¿Las reseñas son auténticas?', () => answer('reseñas')],
      ['Activar prueba gratis de 14 días', lead, true],
      ['Hablar por WhatsApp', whatsapp, true],
    ]);
  }
  const answers = {
    funciona:
      'Analizamos por dónde pasan tus clientes y diseñamos una combinación de tarjetas NFC, stands y stickers QR para tu negocio. Tus clientes tocan o escanean y llegan a la página oficial de reseñas de tu negocio en Google. Cada persona decide libremente si deja una opinión y qué calificación dar.',
    precios:
      'BizMapShield Esencial empieza desde ₡19,900. El precio final depende de los dispositivos que elijás y de la implementación. Crecimiento y Profesional se cotizan según tu caso, y para varias sucursales preparamos una propuesta corporativa.',
    garantia:
      'Garantizamos la correcta configuración y funcionamiento de tu sistema de captación de reseñas NFC y QR. Si se presenta algún inconveniente técnico atribuible a nuestra implementación durante los primeros 30 días hábiles, lo solucionamos sin costo adicional. No garantizamos una cantidad de reseñas, ventas ni posiciones en Google Maps.',
    app: 'No necesitás instalar ninguna aplicación. El cliente puede acercar su teléfono al NFC o escanear el código QR.',
    reseñas:
      'Sí. Solo invitamos a clientes reales a compartir opiniones voluntarias. No compramos reseñas ni garantizamos cinco estrellas o posiciones en Google Maps.',
  };
  function answer(k) {
    say(answers[k]);
    say('Si querés, te ayudo a diseñar tu solución o podés probar gratis por 14 días, sin compromiso. 😊');
    choices([
      ...(SOL ? [['Diseñar mi solución', design, true]] : []),
      ['Activar prueba gratis de 14 días', lead, true],
      ['Hablar por WhatsApp', whatsapp],
      ['← Más preguntas', menu],
    ]);
  }
  function link(message) {
    const a = document.createElement('a');
    a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(message);
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
    say('Te preparé el mensaje para WhatsApp. Revisalo y tocá Enviar para que lo recibamos.');
  }
  function whatsapp() {
    link('¡Hola! Vengo de Shieldy en la web de BizMapShield y quiero más información.');
  }
  function lead() {
    say(
      '¡Con mucho gusto! Completá estos datos para activar tu prueba gratis de 14 días. Te prestamos tarjetas NFC/QR sin costo. Al finalizar la prueba, te presentamos una propuesta personalizada según las necesidades y características de tu negocio. Sin obligación de compra. Si no continuás, retiramos las tarjetas. Tarjeta no devuelta o dañada: US$60 c/u (aprox. ₡27,300 al tipo de cambio del día).',
    );
    quote.hidden = true;
    form.hidden = false;
    choices([['← Volver a preguntas', menu]]);
    root.querySelector('#sh-name').focus();
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const d = new FormData(form),
      v = (k) => String(d.get(k) || '').trim();
    const msg =
      '¡Hola! Me registré para la prueba gratis de 14 días de BizMapShield.\nNegocio: ' +
      v('negocio') +
      '\nZona: ' +
      v('zona') +
      '\nEnviado desde Shieldy.';
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = 'Registrando solicitud…';
    try {
      const response = await fetch('/api/shieldy-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: v('nombre'),
          business: v('negocio'),
          zone: v('zona'),
          business_type: v('tipo'),
          plan: v('plan'),
          phone: v('telefono'),
          website_url: v('website_url'),
          consent: d.get('consentimiento') === 'on',
          consent_whatsapp: d.get('consentimiento_whatsapp') === 'on',
        }),
      });
      if (!response.ok) throw Error('CRM unavailable');
      say('¡Listo! Registramos tu prueba. Ahora tocá Enviar en WhatsApp y te respondemos al instante.');
    } catch (error) {
      say('No pudimos confirmar el registro en el CRM. Podés continuar por WhatsApp para que recibamos tu solicitud.');
    } finally {
      submit.disabled = false;
      submit.textContent = 'Activar prueba gratis y abrir WhatsApp ↗';
      link(msg);
      form.hidden = true;
      choices([['← Volver al inicio', menu]]);
    }
  });
  // ---------- "Diseñar mi solución": guided interview → recommendation → quote ----------
  // Rule-based (assets/soluciones.js): no AI calls. Nothing is stored or sent until the visitor submits
  // the quote form with consent, or sends the prepared WhatsApp message themselves.
  const SOL = window.BMS_SOLUCIONES;
  const AREAS = {
    caja: 'Caja o mostrador',
    recepcion: 'Recepción',
    entrada: 'Entrada o puerta',
    mesas: 'Mesas',
    espera: 'Sala de espera',
    estaciones: 'Espejos o estaciones de trabajo',
    entregas: 'Entregas o servicio a domicilio',
  };
  const STAFF = { '1-2': '1 a 2 personas', '3-5': '3 a 5 personas', '6-10': '6 a 10 personas', '10+': 'Más de 10 personas' };
  const DEVICES = { cards: 'Tarjetas NFC + QR', stands: 'Stands NFC + QR', stickers: 'Stickers QR' };
  let interview = {};
  const track = (name, params) => {
    try {
      if (typeof window.bmsTrack === 'function') window.bmsTrack(name, params);
    } catch (e) {
      /* tracking is best-effort */
    }
  };
  // The answer buttons shrink the message area: bring the latest message back into view, then focus
  const focusFirst = () => {
    showLast();
    actions.querySelector('button, a')?.focus({ preventScroll: true });
  };
  function showLast() {
    const last = log.lastElementChild;
    if (last) log.scrollTop += last.getBoundingClientRect().top - log.getBoundingClientRect().top - 12;
  }

  function pick(question, options, next) {
    say(question);
    choices([...Object.entries(options).map(([id, label]) => [label, () => next(id)]), ['← Salir', menu]]);
    focusFirst();
  }
  // Several answers: toggle buttons plus "Continuar"
  function pickMany(question, options, emptyLabel, next) {
    say(question);
    const chosen = new Set();
    actions.replaceChildren();
    Object.entries(options).forEach(([id, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => {
        if (!chosen.delete(id)) chosen.add(id);
        b.setAttribute('aria-pressed', String(chosen.has(id)));
        done.textContent = chosen.size ? 'Continuar →' : emptyLabel;
      });
      actions.appendChild(b);
    });
    const done = document.createElement('button');
    done.type = 'button';
    done.className = 'primary';
    done.textContent = emptyLabel;
    done.addEventListener('click', () => {
      const ids = Object.keys(options).filter((id) => chosen.has(id));
      say(ids.length ? ids.map((id) => options[id]).join(', ') : emptyLabel, 'user');
      next(ids);
    });
    actions.appendChild(done);
    focusFirst();
  }

  function design() {
    form.hidden = quote.hidden = true;
    interview = {};
    track('shieldy_design_start', {});
    const types = Object.fromEntries(Object.entries(SOL.config.industries).map(([id, i]) => [id, i.label]));
    pick('¡Diseñemos tu solución! Son unas preguntas rápidas. ¿Qué tipo de negocio tenés?', types, (id) => {
      interview.industry = id;
      askLocations();
    });
  }
  function askLocations() {
    say('¿Cuántas sucursales tenés?');
    actions.replaceChildren();
    const { min, max } = SOL.config.limits.locations;
    const f = document.createElement('form');
    f.className = 'sh-number';
    f.innerHTML = `<input type="number" inputmode="numeric" min="${min}" max="${max}" step="1" value="1" required aria-label="Cantidad de sucursales"><button type="submit" class="primary">Continuar →</button>`;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      interview.locations = SOL.clamp('locations', f.firstChild.value);
      say(String(interview.locations), 'user');
      if (interview.locations > 1) askSame();
      else askAreas();
    });
    actions.appendChild(f);
    showLast();
    f.firstChild.focus();
  }
  function askSame() {
    pick('¿Todas las sucursales usarían la misma configuración?', { same: 'Sí, la misma', varies: 'No, son diferentes' }, (id) => {
      interview.varies = id === 'varies';
      if (interview.varies) say('Perfecto. Contame de una sucursal típica como referencia, y las demás las definimos con vos en una asesoría.');
      askAreas();
    });
  }
  function askAreas() {
    pickMany('¿En qué áreas interactuás con tus clientes? Podés marcar varias.', AREAS, 'No estoy seguro', (ids) => {
      interview.areas = ids;
      pick('¿Cuántas personas atienden clientes en cada sucursal?', STAFF, (id) => {
        interview.staff = id;
        askDevices();
      });
    });
  }
  function askDevices() {
    pickMany('¿Qué dispositivos preferís? Si no sabés, te recomendamos nosotros.', DEVICES, 'Recomendame vos', (ids) => {
      interview.devices = ids;
      result();
    });
  }
  function result() {
    const r = SOL.fromInterview(interview);
    interview.result = r;
    const pkg = SOL.config.packages[r.pkg].name;
    track('shieldy_design_complete', { package: r.pkg, points: r.points });
    say(
      'Te recomiendo ' + pkg + ':\n' + SOL.listDevices(r.per) + (r.locations > 1 ? ' por sucursal' : '') +
        '.\n\nTotal: ' + r.points + (r.points === 1 ? ' punto' : ' puntos') + ' de captación' +
        (r.locations > 1 ? ' en ' + r.locations + ' sucursales' : '') +
        (r.varies ? '.\n\nSon cantidades de referencia: definimos cada sucursal con vos en una asesoría.' : '.\n\nEs una propuesta inicial: la ajustamos con vos antes de cotizar.') +
        ' Todos tus clientes llegan a la misma página de reseñas y cada quien decide si opina.',
    );
    resultActions();
  }
  function resultActions() {
    quote.hidden = true;
    choices([
      ['Dejar mis datos para la cotización', openQuote, true],
      ['Ajustar cantidades', adjust],
      ['Empezar de nuevo', design],
      ['← Más preguntas', menu],
    ]);
    actions.prepend(quoteLink());
    focusFirst();
  }
  // A real link (not a scripted click): never popup-blocked and tracked like every other WhatsApp CTA
  function quoteLink() {
    const a = document.createElement('a');
    const extra = [
      'Áreas de atención: ' + (interview.areas.map((id) => AREAS[id]).join(', ') || 'Por definir'),
      'Personal por sucursal: ' + STAFF[interview.staff],
      'Dispositivos preferidos: ' + (interview.devices.map((id) => DEVICES[id]).join(', ') || 'Los que recomienden'),
      'Enviado desde Shieldy.',
    ];
    a.href = SOL.whatsappUrl(SOL.message(interview.result, extra));
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.className = 'primary';
    a.dataset.cta = 'shieldy_design';
    a.textContent = 'Pedir cotización por WhatsApp ↗';
    return a;
  }
  function adjust() {
    const r = interview.result;
    const section = document.getElementById('disena-tu-solucion');
    const type = document.getElementById('sb-type');
    if (!type) {
      // The builder has its own page: carry the recommendation in the link
      location.href = '/configurador.html' + SOL.toQuery(r);
      return;
    }
    document.dispatchEvent(new CustomEvent('bms:solucion', { detail: { industry: r.industry, locations: r.locations, varies: r.varies, ...r.per } }));
    resultActions();
    toggle(false);
    section.scrollIntoView({ block: 'start' });
    type.focus({ preventScroll: true });
  }
  function openQuote() {
    say('Dejanos tus datos y te contactamos con la cotización.');
    quote.hidden = false;
    choices([['← Volver a mi solución', resultActions]]);
    root.querySelector('#sq-name').focus();
  }
  quote.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!quote.reportValidity()) return;
    const d = new FormData(quote),
      v = (k) => String(d.get(k) || '').trim();
    const r = interview.result;
    const submit = quote.querySelector('button[type="submit"]');
    const label = submit.textContent;
    submit.disabled = true;
    submit.textContent = 'Guardando…';
    let saved = false;
    try {
      const response = await fetch('/api/shieldy-lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: v('nombre'),
          business: v('negocio'),
          zone: v('zona'),
          business_type: SOL.config.industries[r.industry].crmType,
          plan: SOL.config.packages[r.pkg].name,
          phone: v('telefono'),
          website_url: v('website_url'),
          consent: d.get('consentimiento') === 'on',
          consent_whatsapp: false, // quote only: never enrols the contact in the trial/WhatsApp funnel
        }),
      });
      saved = response.ok;
    } catch (error) {
      /* reported below */
    }
    submit.disabled = false;
    submit.textContent = label;
    track(saved ? 'shieldy_lead_saved' : 'shieldy_lead_failed', { source: 'design' });
    if (saved) quote.reset();
    say(
      saved
        ? '¡Listo! Guardamos tus datos. Para que veamos también el detalle de tu solución, mandanos el mensaje que te dejé preparado en WhatsApp.'
        : 'No pudimos guardar tus datos en este momento. Pedí tu cotización por WhatsApp y te atendemos por ahí.',
    );
    resultActions();
  });

  function toggle(show) {
    panel.hidden = !show;
    open.setAttribute('aria-expanded', String(show));
    if (show) {
      if (!greeted) {
        say('¡Pura vida! 👋 Soy Shieldy, tu asistente virtual de BizMapShield. ¿En qué te puedo ayudar?');
        menu();
        greeted = true;
      }
      close.focus();
    } else open.focus();
  }
  open.addEventListener('click', () => toggle(panel.hidden));
  close.addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) toggle(false);
  });
  document.addEventListener('click', (e) => {
    const t = e.target.closest && e.target.closest('[data-shieldy="trial"]');
    if (!t || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    toggle(true);
    lead();
  });
  if (/[?&]prueba=1(&|$)/.test(location.search)) {
    toggle(true);
    lead();
  }
})();

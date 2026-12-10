// Header, footer and floating controls shared by every page.
//
//   node tools/shell.mjs          writes the blocks into the pages listed below
//   node tools/shell.mjs --check  only reports pages that are out of date (exit code 1)
//
// Each page keeps the result as plain HTML between <!-- shell:NAME --> and <!-- /shell:NAME -->, so the site
// needs no build step and works without JavaScript. Edit the templates here, never inside the markers.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));

// active: navigation item to highlight · shieldy: load the assistant · bar: sticky bar on phones
// updated: "Actualizado" date shown in the footer
const PAGES = {
  'index.html': { active: './', shieldy: true, bar: true },
  'soluciones.html': { active: 'soluciones.html', shieldy: true, bar: true },
  'paquetes.html': { active: 'paquetes.html', shieldy: true, bar: true },
  'industrias.html': { active: 'industrias.html', shieldy: true, bar: true },
  'empresas.html': { active: 'empresas.html', shieldy: true, bar: true },
  'configurador.html': { active: 'configurador.html', shieldy: true },
  'casos-de-exito.html': { active: 'casos-de-exito.html', shieldy: true, updated: '8 de diciembre de 2026' },
  'caso-la-liko.html': { parent: 'casos-de-exito.html', shieldy: true },
  'caso-pixelart.html': { parent: 'casos-de-exito.html', shieldy: true },
  'tarjetas-nfc-resenas-google-costa-rica.html': { parent: 'soluciones.html', shieldy: true, updated: '8 de diciembre de 2026' },
  'como-aparecer-en-google-maps.html': { shieldy: true, updated: '8 de diciembre de 2026' },
  'posicionamiento-google-maps-pymes.html': { shieldy: true, updated: '8 de diciembre de 2026' },
  'como-conseguir-mas-resenas-en-google.html': { shieldy: true, updated: '2 de diciembre de 2026' },
  'como-conseguir-mas-clientes.html': { shieldy: true, updated: '2 de diciembre de 2026' },
  'legal.html': {},
};

const NAV = [
  ['./', 'Inicio'],
  ['soluciones.html', 'Soluciones'],
  ['paquetes.html', 'Paquetes'],
  ['industrias.html', 'Industrias'],
  ['empresas.html', 'Empresas'],
  ['casos-de-exito.html', 'Resultados'],
];

const WA = 'https://wa.me/50663889598';
const wa = (text) => `${WA}?text=${encodeURIComponent(text)}`;
const LOGO =
  '<svg width="26" height="30" viewBox="0 0 56 64" aria-hidden="true"><path d="M28 2 52 11v20c0 15-10 26-24 31C14 57 4 46 4 31V11z" fill="#d81f26"/><path d="M28 18a9 9 0 0 0-9 9c0 7 9 16 9 16s9-9 9-16a9 9 0 0 0-9-9zm0 12.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z" fill="#fff"/></svg>';

const ICONS = {
  facebook: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.51 1.49-3.9 3.78-3.9 1.09 0 2.24.2 2.24.2v2.46H15.2c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12z"/></svg>',
  instagram: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.3" fill="currentColor" stroke="none"/></svg>',
};
// Official profiles. Keep the same list in "sameAs" of the #business structured data in each page.
const SOCIAL = [
  ['facebook', 'https://www.facebook.com/profile.php?id=61593895952541', 'Facebook', 'Facebook de BizMapShield'],
  ['instagram', 'https://www.instagram.com/bizmapshieldcr/', '@bizmapshieldcr', 'Instagram @bizmapshieldcr, perfil principal'],
  ['instagram', 'https://www.instagram.com/bizmapshield26/', '@bizmapshield26', 'Instagram @bizmapshield26, perfil secundario'],
];

const blocks = {
  // html.js switches on the menu button, carousel and tabs; without it everything is simply visible
  head: () => `<script>document.documentElement.classList.add('js');</script>
<link rel="stylesheet" href="assets/shell.css" />
<script src="assets/shell.js" defer></script>`,

  header: ({ active, parent }) => `<header class="sn" id="sn">
  <div class="sn-in">
    <a class="sn-brand" href="./" aria-label="BizMapShield, ir al inicio">${LOGO}<span><b>Biz</b>Map<b>Shield</b></span></a>
    <button class="sn-toggle" id="sn-toggle" type="button" aria-expanded="false" aria-controls="sn-links"><span class="sn-bars" aria-hidden="true"></span><span class="sn-sr">Menú</span></button>
    <nav class="sn-links" id="sn-links" aria-label="Principal">
${NAV.map(([href, label]) => `      <a href="${href}"${href === active ? ' aria-current="page"' : href === parent ? ' aria-current="true"' : ''}>${label}</a>`).join('\n')}
      <a class="sn-menu-cta" href="configurador.html" data-cta="menu" data-track="open_builder"${active === 'configurador.html' ? ' aria-current="page"' : ''}>Diseñá tu solución</a>
    </nav>
    <a class="sn-cta" href="configurador.html" data-cta="navbar" data-track="open_builder"${active === 'configurador.html' ? ' aria-current="page"' : ''}>Diseñá tu solución</a>
  </div>
</header>`,

  footer: ({ updated }) => `<footer class="sf">
  <div class="sf-in">
    <div class="sf-grid">
      <div class="sf-about" data-cta="footer">
        <p class="sf-brand">${LOGO}<span><b>Biz</b>Map<b>Shield</b></span></p>
        <p>Google Review Collection Engine</p>
        <p>San José, Mata Redonda, Costa Rica</p>
        <p>Lunes a sábado, 9:00 a.&nbsp;m. – 5:00 p.&nbsp;m. · Domingo cerrado</p>
        <p><a href="${WA}" target="_blank" rel="noopener">WhatsApp +506 6388 9598</a></p>
        <p><a href="mailto:premium@auralinkdigital.com">premium@auralinkdigital.com</a></p>
        <ul class="sf-social" aria-label="Redes sociales">
${SOCIAL.map(([icon, href, text, label]) => `          <li><a href="${href}" target="_blank" rel="noopener noreferrer" aria-label="${label} (se abre en una nueva pestaña)">${ICONS[icon]}<span>${text}</span></a></li>`).join('\n')}
        </ul>
      </div>
      <div>
        <h2>Soluciones</h2>
        <ul>
          <li><a href="soluciones.html">Tarjetas, stands y stickers</a></li>
          <li><a href="configurador.html">Diseñá tu solución</a></li>
          <li><a href="paquetes.html">Paquetes y precios</a></li>
          <li><a href="paquetes.html#prueba-gratis">Prueba gratis de 14 días</a></li>
          <li><a href="industrias.html">Por industria</a></li>
          <li><a href="empresas.html">Empresas y franquicias</a></li>
        </ul>
      </div>
      <div>
        <h2>Aprendé más</h2>
        <ul>
          <li><a href="casos-de-exito.html">Casos de éxito</a></li>
          <li><a href="tarjetas-nfc-resenas-google-costa-rica.html">Tarjetas NFC para reseñas</a></li>
          <li><a href="como-aparecer-en-google-maps.html">Aparecer en Google Maps</a></li>
          <li><a href="posicionamiento-google-maps-pymes.html">Posicionamiento en Maps</a></li>
          <li><a href="como-conseguir-mas-resenas-en-google.html">Conseguir más reseñas</a></li>
          <li><a href="como-conseguir-mas-clientes.html">Conseguir más clientes</a></li>
        </ul>
      </div>
      <div>
        <h2>Legal</h2>
        <ul>
          <li><a href="legal.html#terminos">Términos y Condiciones</a></li>
          <li><a href="legal.html#privacidad">Política de Privacidad</a></li>
          <li><a href="legal.html#reembolso">Garantía y Reembolso</a></li>
        </ul>
      </div>
    </div>
    <div class="sf-fine">
      <p>BizMapShield no representa ni está afiliado a Google LLC. Google, Google Maps y Perfil de Negocio de Google son marcas de Google LLC. La información de este sitio cumple con la <strong>Ley 7472</strong> de Promoción de la Competencia y Defensa Efectiva del Consumidor. Precios en colones costarricenses (CRC). Aceptamos SINPE Móvil, transferencia bancaria y efectivo (este último al momento de la instalación). La factura electrónica está en proceso de habilitación.</p>
      <p>© 2026 BizMapShield · Todos los derechos reservados${updated ? ` · Actualizado: ${updated}` : ''}</p>
    </div>
  </div>
</footer>`,

  // Floating controls: back to top on the left; WhatsApp and Shieldy stacked on the right
  end: ({ bar, shieldy }) => `${bar ? `<div class="m-cta" id="m-cta" data-cta="sticky_bar" role="region" aria-label="Contacto rápido">
  <a href="paquetes.html" class="m-cta-sec" data-track="view_pricing">Ver precios</a>
  <a href="${wa('Hola, quiero que revisen mi negocio gratis en Google.')}" target="_blank" rel="noopener" class="m-cta-main"><span aria-hidden="true">💬</span> Revisá tu negocio gratis</a>
</div>
` : ''}<aside class="sn-float" aria-label="Accesos rápidos">
  <a class="to-top" href="#top" aria-label="Volver arriba"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></a>
  <a class="wa-float" href="${wa('Hola, quiero información de BizMapShield')}" target="_blank" rel="noopener" data-cta="floating" aria-label="Escribir por WhatsApp (se abre en una nueva pestaña)"><span aria-hidden="true">💬</span></a>
</aside>${shieldy ? `
<link rel="stylesheet" href="/shieldy.css" />
<script src="/assets/soluciones.js" defer></script>
<script src="/shieldy.js" defer></script>` : ''}`,
};

const check = process.argv.includes('--check');
let stale = 0;
for (const [file, options] of Object.entries(PAGES)) {
  const path = ROOT + file;
  const source = readFileSync(path, 'utf8');
  const eol = source.includes('\r\n') ? '\r\n' : '\n';
  let html = source.replace(/\r\n/g, '\n');
  for (const [name, render] of Object.entries(blocks)) {
    const open = `<!-- shell:${name} -->`, close = `<!-- /shell:${name} -->`;
    const a = html.indexOf(open), b = html.indexOf(close);
    if (a < 0 || b < a) throw new Error(`${file}: missing ${open} … ${close}`);
    html = html.slice(0, a + open.length) + '\n' + render(options) + '\n' + html.slice(b);
  }
  html = html.replace(/\n/g, eol);
  if (html === source) continue;
  stale++;
  console.log((check ? 'out of date: ' : 'updated: ') + file);
  if (!check) writeFileSync(path, html);
}
if (check && stale) process.exit(1);

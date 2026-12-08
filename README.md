# bizmapshieldVcard
Digital business card for BizMapShield

## Website structure

Static HTML, CSS and JavaScript on Vercel, with no build step.

| Page | Content |
|---|---|
| `index.html` | Compact homepage |
| `soluciones.html` | Cards, stands, stickers, customer journey, how it works |
| `paquetes.html` | Packages, free trial, payment, guarantee |
| `industrias.html` | Suggested combinations per industry |
| `empresas.html` | Multi-location companies |
| `configurador.html` | Solution builder (accepts `?tipo=hotel&sucursales=3…`, see `assets/soluciones.js`) |
| `casos-de-exito.html` | Results (`/resultados.html` redirects here) |

- `assets/shell.css`, `assets/shell.js`: header, mobile menu, footer and floating controls, on every page.
- `assets/site.css`, `assets/site.js`: homepage and solution pages. Guides and results use `assets/guias.css`.
- To change the header or footer, edit `tools/shell.mjs` and run `node tools/shell.mjs`. It rewrites the blocks between the `<!-- shell:… -->` markers in each page. `--check` only reports pages that are out of date.
- Old homepage anchors (`/#pricing`, `/#como-funciona`…) forward to the new pages; the list is in the `<head>` of `index.html`.

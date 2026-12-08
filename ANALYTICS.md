# Analytics (GA4) — BizMapShield

Property: `G-H999LY10ZN`. All tracking lives in [`assets/analytics.js`](assets/analytics.js), which every page loads in `<head>` (with `defer` on `index.html`). Page scripts call it only through guards, so a blocked or failed `analytics.js` never breaks a CTA.

## Events sent

| Event | When | Key params |
|---|---|---|
| `generate_lead` | Any click on a WhatsApp (`wa.me`), `tel:` or `mailto:` link, anywhere on any page (including Shieldy's WhatsApp buttons), plus the diagnosis form submit (final CTA section). **This is the `whatsapp_clicked` event** when `method = whatsapp`: it means WhatsApp was opened, not that a message was sent | `method` (`whatsapp` / `phone` / `email`), `cta_location` (`hero`, `package_esencial` / `package_crecimiento` / `package_profesional` / `package_corporativo`, `solution_builder`, `corporativo`, `shieldy_design`, `diagnostico`, `navbar`, `roi_calculator`, `faq`, `final_cta`, `sticky_bar`, `floating`, `footer`, `shieldy`, `card`…), `link_text` |
| `diagnosis_started` | First focus on the diagnosis field | `source` (`final_cta`; `hero` before December 2026) |
| `diagnosis_submitted` | Diagnosis form submitted (opens WhatsApp) | `source`, `form_filled` (`yes` / `no`) |
| `shieldy_lead_saved` | `/api/shieldy-lead` accepted a lead from Shieldy's quote form | `source` (`design`) |
| `shieldy_lead_failed` | The quote-form lead was **not** saved | `source` (`design`) |
| `solution_builder_start` | First interaction with the "Diseñá tu sistema" builder (once per page view) | `business_type` |
| `shieldy_design_start` / `shieldy_design_complete` | Shieldy's solution interview is started / reaches a recommendation | `package`, `points` (complete only) |
| `view_solutions` | Links to `soluciones.html` from the hero and the product carousel | `cta_location` (`hero`, `carousel`) |
| `open_builder` | Any link to `configurador.html` | `cta_location` (`navbar`, `menu`, `home_builder`, `industria_hotel`, `paquetes_builder`, …) |
| `explore_card` | The four "explore" cards on the homepage | `cta_location` (`explore_paquetes`, `explore_industrias`, `explore_casos_de_exito`, `explore_empresas`) |
| `pricing_plan_clicked` | A plan's or package's WhatsApp button (sent together with that click's `generate_lead`) | `plan` (`esencial` / `crecimiento` / `profesional` / `corporativo`; `basico` / `pro` / `premium` before December 2026), `method` |
| `view_pricing` | "Ver precios" / "Ver paquetes" links (diagnosis form, mobile sticky bar, closing sections) | `cta_location` (`diagnostico`, `sticky_bar`) |
| `faq_open` | A FAQ question is expanded | `faq_question` |
| `save_contact` | "Guardar contacto" on `card.html` | `cta_location` |
| `roi_calculator` | First time a visitor releases a revenue-calculator slider (once per page view) | `daily_customers`, `avg_ticket` |
| `ba_toggle` | The "Sin / Con BizMapShield" switch is flipped | `state` (`on` / `off`) |
| `qr_demo_open` | "Toca aquí / O ábrelo aquí" link under the live QR demo (`soluciones.html`) | `cta_location` (`hero_qr`) |

No event ever contains the visitor's name, business, phone or message. Shieldy events only carry the values above.

`generate_lead` keeps its name (rather than being renamed to `whatsapp_clicked`) so the GA4 key-event setup and history stay intact. For true lead counts use `shieldy_lead_saved` plus WhatsApp conversations actually received; consider marking `shieldy_lead_saved` as a key event too.

The calculator's WhatsApp button is a normal `generate_lead` with `cta_location: roi_calculator`. The mobile sticky bar's WhatsApp button is `generate_lead` with `cta_location: sticky_bar`.

Outbound clicks to other sites (e.g. the Google review demo link) are already logged by GA4 Enhanced Measurement as `click` with `outbound: true`, so there is no custom outbound event.

New contact links are tracked automatically. Add `data-cta="some_name"` to a link (or a parent) to name its location.

> The old events (`click_whatsapp`, `click_call`) are no longer sent. They were never marked as key events, which is why GA4 showed **0 key events**.

## Consent

GA4 currently loads for every visitor; the privacy policy (`legal.html#privacidad`) discloses it and explains how to block cookies. There is no consent banner or Google Consent Mode yet. Whether one is required depends on your legal advice under Ley 8968; if you add one, gate `gtag('config', …)` in `analytics.js` on consent and the `bmsTrack` calls will keep working unchanged.

## Campaign attribution (UTM)

When a visitor lands with `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `gclid` or `fbclid` in the URL, `analytics.js` saves them in `sessionStorage` for the rest of the visit. Every WhatsApp link that has a prefilled message (including the diagnosis form) then gets a short tag appended, e.g. `… [ref: instagram/social/octubre]`, so you can see in WhatsApp which campaign a chat came from. GA4 attributes the session to the campaign itself, so nothing extra is needed there.

Always tag the links you share, e.g. `https://bizmapshield.vercel.app/?utm_source=instagram&utm_medium=social&utm_campaign=octubre`.

## Required GA4 admin setup (one-time, ~5 min)

Without these steps, GA4 still shows 0 key events, whatever the code does.

1. **Mark the lead as a key event.** Admin → Data display → Events → wait until `generate_lead` appears (up to 24 h after the first click), then toggle **Mark as key event**. You can also create it ahead of time: Admin → Key events → *New key event* → `generate_lead`.
2. **Define internal traffic.** Admin → Data streams → (web stream) → Configure tag settings → Show more → *Define internal traffic*. Add a rule `traffic_type = internal` for your office/home IP. The code also sets `traffic_type=internal` for any browser flagged with `?internal=1` (see below), and that works even on mobile data.
3. **Activate the filter.** Admin → Data collection and modification → Data filters → *Internal Traffic* → set to **Active** (it ships as *Testing*). Also activate the **Developer Traffic** filter.
4. **Exclude unwanted referrals.** Data stream → Configure tag settings → *List unwanted referrals* → add `vercel.com`, `github.com`, `localhost` (not `vercel.app`: the live site is `bizmapshield.vercel.app`). This stops your own dashboard-to-site clicks from appearing as "referral" sessions.
5. (Optional) **Hostname check.** Explore → filter by *Hostname*. Only `bizmapshield.vercel.app` should be real traffic (plus `bizmapshield.com` if that domain is restored).

## Keeping internal and dev traffic out

- **Dev and preview hosts never send data.** `localhost`, `127.0.0.1`, LAN IPs, `file://`, Vercel preview builds (any `*.vercel.app` host other than `bizmapshield.vercel.app`), `*.netlify.app`, `*.pages.dev`, `*.ngrok.app` and `*.local` are all blocked in `analytics.js`. On those hosts events are printed to the browser console as `[analytics:dev] …` instead, so you can still check that every button fires.
- **Your own browsers on the live site:** open `https://bizmapshield.vercel.app/?internal=1` once on each phone or laptop you use. The flag is stored in localStorage. Those visits are sent with `traffic_type=internal` (dropped by the filter) and `debug_mode` (visible in Admin → DebugView), so you can test the live site without polluting reports. `?internal=0` removes the flag. Clearing site data also removes it, so set it again afterwards.

## How to verify tracking

1. Open the live site with `?internal=1`.
2. GA4 → Admin → **DebugView**: click a WhatsApp button and confirm `generate_lead` shows up with `method` and `cta_location`.
3. With an ad blocker on, nothing is sent. That's expected; some visitors will always be invisible to GA4.

# Shieldy → Auralink Leads CRM integration (draft)

## Required Vercel configuration

1. In **auralink-leads** Vercel project, add environment variable `SHIELDY_INGEST_SECRET` with a newly generated long random value (32+ bytes).
2. In **bizmapshield** Vercel project, add **the same** `SHIELDY_INGEST_SECRET` as a server-side environment variable (do not prefix with `NEXT_PUBLIC_` or `VITE_`).
3. Merge/deploy the CRM PR first, then merge/deploy the BizMapShield PR.
4. Redeploy both projects after changing environment variables.
5. Submit a test lead via Shieldy and verify it appears on the CRM's root `leads` dashboard with `metadata.source = "shieldy"`, and that WhatsApp still opens.

The public site sends POST `/api/shieldy-lead` to its same-origin Vercel serverless function. The serverless function forwards to `https://auralink-leads.vercel.app/api/integrations/shieldy` with a server-only bearer secret. Supabase service role credentials remain in the CRM project only.

**Limitations:** No automated rate limiting or bot challenge is configured yet; add rate limiting before high-volume promotion. The CRM's existing dashboards/API routes have separate authentication risks and should be secured independently. The optional phone field may be empty, so follow-up can still depend on the user's WhatsApp message. The form only claims a CRM save when the endpoint confirms it.

## Solution interview ("Diseñar mi solución")

Shieldy asks for business type, branches, customer areas, staff and preferred devices, and recommends a package with the rules in `assets/soluciones.js`. No AI is used.

- **Without the form:** the visitor can send the full configuration as a prepared WhatsApp message. Nothing is stored.
- **With the quote form:** requires consent and posts to the same `/api/shieldy-lead` endpoint with `consent_whatsapp: false`, so the contact is never enrolled in the trial/WhatsApp funnel. `plan` carries the recommended package name and `business_type` one of the values the trial form already sends.

### Pending in the CRM project (auralink-leads, not changed here)

The CRM endpoint only stores name, business, zone, type, plan and phone, and ignores anything else. Until it accepts the fields below, they arrive only in the WhatsApp message, which always carries the full configuration. Suggested optional object `solution`, validated and saved in `leads.metadata.solution`:

| Field | Type | Values |
|---|---|---|
| `industry` | string | `barberia`, `restaurante`, `cafeteria`, `dental`, `rentacar`, `hotel`, `comercio`, `otro` |
| `locations` | integer | 1–200 |
| `varies` | boolean | Branches need different configurations (consultation requested) |
| `per_location` | object | `cards`, `stands`, `stickers`: integers 0–50 |
| `total` | object | Same keys, multiplied by `locations` (recompute on the server) |
| `points` | integer | Total collection points |
| `package` | string | `esencial`, `crecimiento`, `profesional`, `corporativo` |
| `areas` | string[] | `caja`, `recepcion`, `entrada`, `mesas`, `espera`, `estaciones`, `entregas` |
| `staff` | string | `1-2`, `3-5`, `6-10`, `10+` (per branch) |
| `devices` | string[] | Preferred: `cards`, `stands`, `stickers`; empty means "recommend" |

Steps when the CRM is updated: accept and validate `solution` there, forward it from `api/shieldy-lead.js` (it currently whitelists fields; the body limit is 4 KB on both sides), and send it from the quote form in `shieldy.js`. Also note that the CRM ignores repeated submissions with the same name and business, so a second configuration from the same contact would not be stored unless that is changed.

**Allowed origins:** `api/shieldy-lead.js` accepts `https://bizmapshieldcr.com`, `https://bizmapshield.vercel.app` and this project's preview URLs. Update it if the domain changes.

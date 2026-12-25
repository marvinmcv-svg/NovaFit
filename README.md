# NovaFit website

Static multi-page site for NovaFit (Santa Cruz de la Sierra). No build step.

**Live:** https://novafit.marvinmcv.workers.dev
**Deploys:** every push to `main` is built and deployed by Cloudflare Workers Builds (worker `novafit`, config in `wrangler.jsonc`, assets served from the repo root; `.assetsignore` keeps docs and tests out).

## Pages
| File | What it is |
|---|---|
| `index.html` | Home: hero, "seven doors" zoom of the real branches, disciplines scroller (horizontal on desktop, stacked cards on mobile), today's next classes, plans, live branch status, community, booking funnel |
| `disciplinas.html` | Each discipline in detail: intensity, who it's for, what to bring, real Doble Vía times, trial booking |
| `horarios.html` | Full class schedule with timeline, shift tabs and discipline filter |
| `planes.html` | All plans, group plans, Meganova, savings calculator, FAQ |
| `sucursales.html` | Every branch with live open/closed status, hours, WhatsApp, maps and Instagram |
| `reservar.html` | Booking funnel → pre-filled WhatsApp message to the chosen branch (deep links: `?goal=trial&d=zumba&b=moscu&plan=Mensual`) |

## Code
- `assets/js/data.js` holds every fact (branches, hours, prices, schedule, socials) and is the only place to edit content.
- `assets/js/core.js` injects the nav, footer and chat on every page and runs page transitions, Lenis smooth scroll and the reusable reveal animations.
- `assets/js/home.js`, `assets/js/pages.js`: page-specific rendering and motion.
- `assets/js/booking.js`: the WhatsApp booking funnel.
- `assets/js/chat.js`: "Nova", the on-page assistant (answers only from data.js).
- Libraries vendored in `assets/vendor` (GSAP 3.13 + ScrollTrigger, Lenis 1.3.4). Font: Archivo (Google Fonts).

## Tests
End-to-end tests with Playwright run on 7 viewports (1440, 1366, 1280×650, iPad, iPhone 13, iPhone SE, Pixel 7):

```
cd e2e && npm install && npm test
```

They check every page for errors and horizontal overflow, that every discipline card becomes fully visible while scrolling, the seven-doors section, the booking funnel's WhatsApp link, deep links, the menu, the footer socials, the filters and the chat.

See SOURCES.md for where each fact comes from and what to confirm with the client.

# Nova Fit website (preview)

Static site: open `index.html` or run `python3 -m http.server` in this folder.

- `assets/js/data.js` holds every fact (branches, hours, prices, schedule) and is the only place to edit content.
- `assets/js/main.js` handles rendering, live open/closed status (America/La_Paz time), and GSAP + ScrollTrigger + Lenis motion.
- `assets/js/chat.js` is "Nova", the chat assistant, which answers only from data.js and hands off to WhatsApp. To upgrade it to an LLM, replace `answer()` with a call to a server route grounded on data.js.
- Libraries are vendored in `assets/vendor` (GSAP 3.13, Lenis 1.3.4); fonts come from Google Fonts (Archivo).
- See SOURCES.md for where each fact comes from and what to confirm with the client.

Not published. Private preview only.

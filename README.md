# One More Nine

An interactive engineering course: 171 lessons, each with animated diagrams. Next.js renders every page on the server.

```sh
npm install
npm run dev          # http://localhost:3000
npm test             # build, then all checks (the first time: npx playwright install chromium)
npm run check:links  # test the addresses of the lesson sources
npm run build && npm start
```

The sitemap and the link previews need the public address. Vercel gives it. On another host, set `SITE_URL` at build time.

To move the site to a new address, do these steps:

1. Add the new address to the project on the host. Keep the old address, and do not redirect it there: the page itself takes the progress along.
2. Set `NEXT_PUBLIC_MOVE="https://old.example https://new.example"` at build time and release.
3. Open the old address with some progress. The new address must open with it.

`node scripts/check-move.mjs` tests this move on this computer. Without the setting, nothing changes.

The names of the parts are below the blocks. `node scripts/check-labels.mjs` finds names and labels that lie on other parts. To repair one, move the part in `SPREAD` or `MOVES` in `src/server/pages.js`.

`node scripts/check-overlap.mjs <address>` looks for text on top of other text in each diagram. It uses a lot of memory.

| Folder | Content |
|---|---|
| `app/` | Routes: the pages, `/data/…` (page data as JSON) and the sitemap |
| `src/server/pages.js` | Finds the data of an address and makes its HTML |
| `src/server/search.js` | The search. It reads `search-index.js`, which `npm run index` makes. `npm run dev` and `npm run build` do this first. Git does not keep the file |
| `src/content/` | Lessons, exercises, questions, sources. No code |
| `src/lib/` | Diagram engine (`stage.js`), HTML templates, icons |
| `src/views/` | Practice, Blueprints, Cheatsheets, Interview |
| `src/styles/` | `theme.css` has the colours, lines and shadows of the design. It loads last and wins over the older rules |
| `src/client/` | Browser code: page changes, saved progress, tools |

The server sends full HTML with a still diagram. Then `src/client/main.js` starts the animation and changes pages without a reload.
Progress is only in the browser (`localStorage`, keys `sdt:*`). A lesson is complete when all steps are read and the check question is answered.

Each new design lesson is one file in `src/content/designs/`. Add it to `index.js` there, to `syllabus.js` and to a `step-tips` file. Newer mock interviews are in `src/content/mocks-more.js`. The interview questions are in `src/content/questions.js`, and `node scripts/check-questions.mjs` checks them.

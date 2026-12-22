# Dragon Ball Scouter

**Live: <https://dragon-ball-scouter-one.vercel.app/>**
([the widget on a plain page](https://dragon-ball-scouter-one.vercel.app/widget-demo.html))

Browse the Dragon Ball fighters, read their power levels and build a squad of six.
Vue 3 + TypeScript on the [Dragon Ball API](https://web.dragonball-api.com/documentation), in English
and French, with a `<fighter-card>` web component that any page can embed.

<p>
  <img src="docs/fighters.jpg" width="49%" alt="The fighter list, with search and race filters">
  <img src="docs/fighter.jpg" width="49%" alt="Goku's page, with his scouter reading">
</p>

## Run it

Node 22.12 or later.

```bash
npm install
npm run dev                        # http://localhost:5173
npm test                           # unit and component tests
npx playwright install chromium    # once, before the first end-to-end run
npm run test:e2e                   # builds the app, then tests it in Chromium (desktop and mobile)
npm run build && npm run preview   # production build; the widget demo is at /widget-demo.html
```

## What it does

| The brief | Where |
| --- | --- |
| Fighter list with images, search by name, race filter | `/` · [RosterPage.vue](src/pages/RosterPage.vue) |
| A detail page per fighter, with transformations | `/fighters/1` · [FighterPage.vue](src/pages/FighterPage.vue), [FighterTransformations.vue](src/components/FighterTransformations.vue) |
| "My squad": six at most, added through a validated form | `/squad` · [AddToSquadDialog.vue](src/components/AddToSquadDialog.vue), rules in [squad.ts](src/domain/squad.ts) |
| A `<fighter-card>` for a plain HTML page, with an event on selection | [src/widget](src/widget) · [widget-demo.html](public/widget-demo.html) |
| Tests for what matters most | 150 unit and component tests, 8 end-to-end tests on desktop and mobile |

Added after the brief, one commit each: the squad survives a refresh, the search and race filter
are kept in the URL (shareable, and Back works), the squad shows its total power, and the widget
can be themed. GitHub Actions runs every check on each push, and `vercel.json` sets up the deploy.

## The widget

```html
<script src="/widget/fighter-card.iife.js" defer></script>

<fighter-card fighter-id="1"></fighter-card>
<fighter-card fighter-id="5" locale="fr"></fighter-card>

<script>
  document.addEventListener('fighter-select', (event) => {
    console.log(event.detail) // { id: 1, name: 'Goku', race: 'Saiyan' }
    event.target.toggleAttribute('selected')
  })
</script>
```

| API | What it does |
| --- | --- |
| `fighter-id` | The fighter's id in the API. Change it and the card loads that fighter. |
| `locale` | `en` or `fr`. By default, the closest `lang` attribute on the page. |
| `selected` | Shows the card as selected (`aria-pressed`). |
| `fighter-select` | Event with `{ id, name, race }`. It bubbles and is composed, so one listener can hear every card. |
| `--fighter-card-*` | Theming: `width`, `font`, `aura`, `surface`, `text`, `reading`, `lock` (hover and selection). |

The page owns the selection, as with a native control: it hears the event and sets `selected`, so
it can allow one card or several. The demo page also shows a light theme made only with these
custom properties.

## Main choices

- **Business rules in plain TypeScript** ([src/domain](src/domain)), without Vue. Power levels and
  squad rules are tested directly, and the form, the store and the saved squad share the same checks.
- **Power levels are parsed, not shown as-is.** The API sends `"60.000.000"`, `"90 Septillion"`,
  `"unknown"` and even `"969 Googolplex"`, which no JavaScript number can hold. Each becomes a number
  plus a googolplex flag, so it can be compared, added up and formatted in either language.
- **Pinia stores:** the list is fetched once, fighter details are cached (with duplicate requests
  shared), and the squad is saved in `localStorage` and validated again when read back.
- **One card everywhere,** like the boxes of a character-select screen, each lit in its fighter's
  race colour. The list, the squad, the transformations and the widget share its styles and one
  component for the picture. The widget is a Vue 3 custom element (`defineCustomElement`, Shadow
  DOM) around the list's own `FighterCardView.vue`, built into one script that any page can load,
  including a Vue 2 app.
- **CSS custom properties, not style props, for theming.** They pass through the Shadow DOM, one rule
  can theme every card on a page, and they work the same from plain HTML, Vue 2 or Vue 3. The
  attributes stay about data.
- **A native `<dialog>` for the squad form:** focus stays inside and Escape closes it, with no library.
  Errors show on submit, then update as you type, and focus goes to the first field to fix.
- **Accessibility is part of each feature:** built for keyboard and screen readers (skip link, focus
  moved to the title on each page, announced results and errors), and no animation for people who
  ask for reduced motion, inside the widget too.

## Assumptions and trade-offs

- **The whole list loads once** (58 fighters, one request) and is filtered in the browser, so search
  is instant. With thousands of fighters, search and paging would move to the API.
- **Search uses the API's names:** "Freezer", not "Frieza".
- **Descriptions stay in Spanish**, as the API sends them. The page says so, and they're marked
  `lang="es"` so screen readers pronounce them correctly.
- **Portraits are placed by hand.** The API's pictures are all framed differently: one card showed a
  sword and no face. [framing.ts](src/components/fighter-card/framing.ts) lists where each face is,
  so the cards line up. A fighter added to the API later gets a default.
- **The squad form** takes a nickname of 2 to 20 letters, digits, spaces, `'` or `-`, unique in the
  squad, and a power level of at least 1, capped at the fighter's max ki when the API knows it. It's
  typed in the interface language (`3.5 billion` or `3,5 milliards`), and one button fills in the
  fighter's scouter reading.
- **The squad lives in this browser** (`localStorage`). There are no accounts.
- **Unknown pages say "not found" with a 200 status,** the usual cost of a single-page app on static
  hosting.

## Performance

Lighthouse 13.9 on the live site, median of three runs. Mobile is a simulated phone on slow 4G:

| Page | First paint, mobile | Largest paint, mobile | Desktop score |
| --- | --- | --- | --- |
| Fighter list | 1.6 s | 4.2 s | 100 |
| Fighter page (Goku) | 0.9 s | 3.5 s | 99 |
| My squad | 0.9 s | 2.3 s | 100 |
| Widget demo | 0.8 s | 3.7 s | 99 |

Accessibility and best practices score 100 on every page, and layout shift stays under 0.05. The
mobile score depends on the computer that runs the test, so these are the times behind it.

- **Images are the main cost,** and the price of the character-select look. The API only has
  full-size portraits (Goku's is 304 KB), and they're the largest paint on the list, the fighter page
  and the widget. The list weighs 1.8 MB on mobile, even with only the first six loaded eagerly.
- **JavaScript:** 68 KB gzipped for the app. The fighter and squad pages load on demand (3.5 KB and
  1.2 KB). The widget is one 30 KB file, Vue included.

## Tests

- **150 unit and component tests** (Vitest): power parsing, squad rules, stores and storage, the
  pages in English and French with their loading and error states, the form's validation, and the
  widget's contract.
- **8 end-to-end tests** (Playwright) on desktop and mobile Chromium: search, open a fighter, add
  them to the squad and reload; the URL and Back; every face in line on its card; a link under a
  tall picture; an unknown fighter; the widget on a plain page. The API is mocked with fixtures, so
  they don't depend on the network.
- The end-to-end tests run on the production build because one bug only showed there: outside a
  `.ce.vue` file, the widget lost its prop types, so `fighter-id="1"` stayed a string.

## With more time

- **Resized images,** through an image CDN and `srcset`: the biggest performance win.
- **A Vue 2 host page** for the widget, to show the migration case end to end.
- **Automated accessibility checks** (axe) in the end-to-end tests. Today they're manual.
- **Power gauges** that compare each fighter's ki with the strongest on screen.
- **Search aliases** (Frieza for Freezer) and English descriptions.
- **Precompiled translations,** to drop vue-i18n's message compiler (about 20 KB).
- **Remember the language** (or put it in the URL), and keep the squad in sync across tabs.
- **On the fighter page,** show what the list already knows while the full record loads.
- **For the widget:** a `fighter-error` event, `::part()` hooks, and a build that uses the page's
  Vue 3 instead of bundling its own.

## How I used AI

I built this with Claude Code, Anthropic's coding agent, as a pair programmer.

- **I set the direction:** the scope (the brief first, then the additions above, one at a time),
  English and French, the look (a character-select screen, from references I picked), the widget's
  role in a Vue 2 to Vue 3 migration, and Vercel for the deploy.
- **Claude wrote most of the code, tests and commit messages,** following the rules in
  [AGENTS.md](AGENTS.md): one commit per feature with its tests, accessibility as part of done, and
  text from the API treated as data, never HTML.
- **It also checked the work in a real browser and with Lighthouse.** That's how the production-only
  widget bug and two layout shifts were found and fixed.
- **I tested the app by hand and reviewed the code.** My notes led to fixes, such as every fighter's
  face showing on their card. I also went through the project's structure: which files go in which
  folder, and where each kind of code belongs.

## Where things are

```
src/
  api/          typed client for the Dragon Ball API
  domain/       power levels, search and squad rules (plain TypeScript)
  stores/       Pinia: the list, fighter details, the squad
  pages/        fighter list, fighter page, squad, not found
  components/   header, filters, squad form, transformations, the fighter card
  widget/       the <fighter-card> custom element
  i18n/         English and French text
e2e/            Playwright tests
```

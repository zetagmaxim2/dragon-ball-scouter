# Dragon Ball Scouter

[![CI](https://github.com/zetagmaxim2/dragon-ball-scouter/actions/workflows/ci.yml/badge.svg)](https://github.com/zetagmaxim2/dragon-ball-scouter/actions/workflows/ci.yml)

Browse the Dragon Ball fighters, read their power levels and build a squad of six, in English or
French. It's made with Vue 3, TypeScript, Vue Router, Pinia and vue-i18n, on top of the
[Dragon Ball API](https://web.dragonball-api.com/documentation). It also includes `<fighter-card>`,
a web component that works on any page.

**[Open the app](https://dragon-ball-scouter-one.vercel.app/)** or
**[see the widget on a plain page](https://dragon-ball-scouter-one.vercel.app/widget-demo.html)**.

<p>
  <img src="docs/fighters.jpg" width="49%" alt="The list of fighters, with a search by name and a filter by race">
  <img src="docs/fighter.jpg" width="49%" alt="Gohan's page, with his power levels and four transformations">
</p>
<p>
  <img src="docs/form.jpg" width="32.5%" alt="The form that adds Goku to the squad, with an error under each field">
  <img src="docs/squad.jpg" width="32.5%" alt="A full squad of six fighters, with its total power">
  <img src="docs/widget.jpg" width="32.5%" alt="Fighter cards on a plain HTML page, which shows the event it heard">
</p>

## Run it

You need Node 22.12 or later.

```bash
npm install
npm run dev                        # http://localhost:5173
npm test                           # unit and component tests
npx playwright install chromium    # once, before the first end-to-end run
npm run test:e2e                   # end-to-end tests, on desktop and phone sizes
npm run build && npm run preview   # production build, http://localhost:4173
```

The widget's demo page needs the production build: <http://localhost:4173/widget-demo.html>.

## The brief, point by point

| Asked for | Live | Code |
| --- | --- | --- |
| A list of fighters with images, a search by name and a filter by race | [The list](https://dragon-ball-scouter-one.vercel.app/) | [RosterPage.vue](src/pages/RosterPage.vue) |
| A page for each fighter, with their transformations | [Gohan](https://dragon-ball-scouter-one.vercel.app/fighters/10) | [FighterPage.vue](src/pages/FighterPage.vue) |
| "My squad": six at most, added through a form with validation | [Goku](https://dragon-ball-scouter-one.vercel.app/fighters/1), then "Add to squad" | [AddToSquadDialog.vue](src/components/AddToSquadDialog.vue), [squad.ts](src/domain/squad.ts) |
| A `<fighter-card>` for plain HTML pages, with an event when it's selected | [The demo page](https://dragon-ball-scouter-one.vercel.app/widget-demo.html) | [src/widget](src/widget) |
| Tests for what matters most | [CI runs](https://github.com/zetagmaxim2/dragon-ball-scouter/actions) | [What I test, and why](#tests) |

I also added five things the brief doesn't ask for, each in its own commit: English and French, a
squad that survives a refresh, searches you can share as a link, the squad's total power, and
theming for the widget.

## The widget

Paste this into an empty HTML file to try it:

```html
<script src="https://dragon-ball-scouter-one.vercel.app/widget/fighter-card.iife.js" defer></script>

<fighter-card fighter-id="1"></fighter-card>
<fighter-card fighter-id="10" locale="fr"></fighter-card>

<script>
  document.addEventListener('fighter-select', (event) => {
    console.log(event.detail) // { id: 1, name: 'Goku', race: 'Saiyan' }
    event.target.toggleAttribute('selected')
  })
</script>
```

The card says it was selected, and the page decides what to do, so it can allow one card or several.
It works in a Vue 2 template too, once Vue 2 knows the tag isn't one of its components
(`Vue.config.ignoredElements = ['fighter-card']`):

```html
<fighter-card :fighter-id="id" :selected="id === chosen" @fighter-select="onSelect"></fighter-card>
```

Its attributes, event and theming properties are listed in
[fighter-card.ts](src/widget/fighter-card.ts).

## Main choices

- **Rules live outside Vue.** Power levels and squad rules are plain TypeScript in
  [src/domain](src/domain): easy to test, and shared by the form, the store and the saved squad.
- **State lives in three small Pinia stores,** in [src/stores](src/stores). The list is fetched
  once, fighter details are cached, and the squad is saved in `localStorage`, then checked again
  when it's read back.
- **Power levels are parsed.** The API sends text: `"60.000.000"`, `"90 Septillion"`, `"unknown"`,
  even `"969 Googolplex"`, which no JavaScript number can hold. [power.ts](src/domain/power.ts)
  turns it into values the app can compare, add up and write in both languages. In French, Goku's 90
  septillion is "90 quadrillions".
- **One card for the app and the widget.** `<fighter-card>` is
  [the list's own card](src/components/fighter-card), wrapped with Vue's `defineCustomElement`. An
  older app could move to Vue 3 this way, one piece at a time.
- **CSS custom properties for theming, not style props.** They pass through the Shadow DOM, one rule
  can theme every card on a page, and they work the same from plain HTML, Vue 2 and Vue 3.
- **Accessibility is part of each feature.** You can do everything with the keyboard, the form's
  native `<dialog>` keeps the focus inside, screen readers hear results and errors, and animations
  respect reduced motion.

## Assumptions and trade-offs

- **The form's rules are mine.** A nickname has 2 to 20 characters and is used once per squad. A
  power level goes from 1 to the fighter's max ki, if the API knows it.
- **The API's words stay as they are.** You search for "Freezer", not "Frieza", and planets and
  descriptions are in Spanish.
- **The whole list loads at once:** 58 fighters in one request, so search is instant. With
  thousands, searching and paging would move to the API.
- **The widget brings its own Vue,** so it runs anywhere. The price is a 30 KB script, even on a
  page that already has Vue 3.
- **Portraits are placed by hand,** in [framing.ts](src/components/fighter-card/framing.ts), because
  the API frames each one differently: one card showed a sword and no face. New fighters get a
  default position.

## Performance

Lighthouse on the live site, median of three runs. The phone is simulated, on slow 4G.

| | List | Fighter page | My squad | Widget demo |
| --- | --- | --- | --- | --- |
| Performance score, desktop | 100 | 99 | 100 | 99 |
| Accessibility and best practices | 100 | 100 | 100 | 100 |
| First Contentful Paint, phone | 1.6 s | 0.9 s | 0.9 s | 0.8 s |
| Largest Contentful Paint, phone | 4.2 s | 3.5 s | 2.3 s | 3.7 s |

**The weak point is the largest paint on a phone, because of the pictures.** The API only has
full-size ones: Goku's is 311 KB, and on a phone the list weighs 1.9 MB, even with lazy loading.

The phone's performance score was 66 to 81, depending on the page, on a laptop running on battery.
The app's JavaScript is 68 KB gzipped.

## Tests

What matters most to me is what can break without anyone noticing:

- **Messy data:** every power level the API has today, and a damaged saved squad.
- **The squad's rules and the form:** a seventh fighter, a nickname used twice, a power above the
  max, and where the focus goes after an error.
- **The widget's contract:** its attributes, event and theming, because other pages depend on them.
- **Failures:** the API doesn't answer, or the fighter doesn't exist.

That's 150 unit and component tests (Vitest) and 8 end-to-end tests (Playwright, in Chromium). The
end-to-end tests use the production build, because one bug only showed there: the widget read
`fighter-id="1"` as text, not as a number.

## With more time

In this order:

1. **A Vue 2 demo page with a test.** The widget works in a Vue 2.7 app, but only a manual check
   says so today.
2. **Wider end-to-end tests:** Firefox and Safari's engine, and automated accessibility checks
   (axe).
3. **A friendlier search,** where "Frieza" finds Freezer, and descriptions in English and French.
4. **A remembered language,** and a squad that stays in sync between tabs.
5. **Power gauges** on the cards, to compare fighters at a glance.
6. **For the widget:** an error event, and a lighter build for Vue 3 pages.

## How I used AI

I built this with Claude Code, Anthropic's coding agent.

- **I decided** what to build and what to leave out, the look (from game screens I picked) and the
  hosting. Claude had to ask me before adding anything the brief doesn't mention.
- **Claude wrote** most of the code, tests, docs and commit messages, following the rules in
  [AGENTS.md](AGENTS.md), and checked the pages in a real browser.
- **I tested** the app by hand, and reviewed the code and how it's organized. My notes became fixes.
  For example, tall pictures blocked the "All fighters" link on half of the fighters' pages. The
  tests had missed it, and now there's one for it.

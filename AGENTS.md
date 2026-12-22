# AGENTS.md

Instructions for AI coding agents (and people) working on this repository.

## Commands

```bash
npm run dev        # app on http://localhost:5173
npm run check      # lint + type-check + unit tests + build: must pass before every commit
```

## Rules

1. **One commit per feature or fix**, written as a Conventional Commit (`feat:`, `fix:`, `test:`,
   `refactor:`, `perf:`, `docs:`, `ci:`, `chore:`). The body says *why*, not only *what*.
2. **Every feature ships with its tests**, including the error and edge cases.
3. **Text from the API is data, never HTML**: no `v-html`, no `innerHTML`.
4. **All UI text goes through i18n** (English and French). Power levels are parsed and formatted
   only through `src/domain/power.ts`, never by hand.
5. **Accessibility is part of done**: every control is keyboard reachable with a visible focus,
   inputs have labels, errors are announced, and `prefers-reduced-motion` turns animations off.
6. Keep `src/domain` free of Vue: plain TypeScript functions that are easy to test.

## When unsure

Ask instead of guessing, especially about the `<fighter-card>` public contract (its attributes,
properties, events and CSS custom properties): other pages depend on it.

// English interface text. French must have exactly the same keys: fr.ts is typed with Messages,
// so a missing or extra key is a type error, not a blank label in production.
export const en = {
  app: {
    name: 'Dragon Ball Scouter',
  },
  nav: {
    label: 'Main',
    skipToContent: 'Skip to content',
    fighters: 'Fighters',
    otherLanguage: 'Français',
  },
  footer: {
    credit: 'Fighter data and images come from the {api}.',
    apiName: 'Dragon Ball API',
    disclaimer: 'Unofficial fan app made for a coding exercise. Dragon Ball belongs to its creators.',
  },
  roster: {
    pageTitle: 'Fighters',
    title: 'Choose your fighters',
  },
  notFound: {
    title: 'Page not found',
    body: 'Nothing lives at this address. Check the link, or go back to the fighter list.',
    back: 'See all fighters',
  },
}

export type Messages = typeof en

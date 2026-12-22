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
    scanning: 'Scanning for fighters…',
    detected: 'No fighters detected | {n} fighter detected | {n} fighters detected',
    showing: 'No fighters match | Showing {n} of {total} fighters | Showing {n} of {total} fighters',
    errorTitle: 'Couldn’t load the fighters',
    retry: 'Try again',
    emptyTitle: 'No fighter matches',
    emptyBody: 'Check the spelling or pick another race. Some names are the API’s Spanish ones, like Freezer or Celula.',
    clearFilters: 'Clear search and race',
  },
  filters: {
    search: 'Search by name',
    searchPlaceholder: 'Goku, Vegeta, Freezer…',
    race: 'Race',
    allRaces: 'All races',
  },
  card: {
    ki: 'Ki',
    unknownKi: 'Unknown',
  },
  fighter: {
    back: 'All fighters',
    loading: 'Scanning fighter…',
    notFoundTitle: 'Fighter not found',
    errorTitle: 'Couldn’t load this fighter',
    race: 'Race',
    gender: 'Gender',
    affiliation: 'Affiliation',
    planet: 'Origin planet',
    destroyed: 'Destroyed',
    reading: 'Scouter reading',
    baseKi: 'Base ki',
    maxKi: 'Max ki',
    about: 'Profile',
    aboutNote: 'From the Dragon Ball API, in Spanish.',
    transformations: 'Transformations',
    noTransformations: 'The API lists no transformations for {name}.',
  },
  errors: {
    network: 'Check your internet connection, then try again.',
    timeout: 'The Dragon Ball API is taking too long to answer. Try again in a moment.',
    http: 'The Dragon Ball API ran into a problem. Try again in a moment.',
    invalid_response: 'The Dragon Ball API sent data the scouter can’t read. Try again in a moment.',
    not_found: 'There is no fighter at this address.',
  },
  notFound: {
    title: 'Page not found',
    body: 'Nothing lives at this address. Check the link, or go back to the fighter list.',
    back: 'See all fighters',
  },
}

export type Messages = typeof en

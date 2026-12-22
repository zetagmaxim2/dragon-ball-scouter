// English interface text. French must have exactly the same keys: fr.ts is typed with Messages,
// so a missing or extra key is a type error, not a blank label in production.
export const en = {
  app: {
    name: 'Dragon Ball Scouter',
  },
}

export type Messages = typeof en

import type { Messages } from './en'

// Canadian French interface text.
export const fr: Messages = {
  app: {
    name: 'Dragon Ball Scouter',
  },
  nav: {
    label: 'Principal',
    skipToContent: 'Aller au contenu',
    fighters: 'Combattants',
    otherLanguage: 'English',
  },
  footer: {
    credit: 'Les données et les images des combattants proviennent de {api}.',
    apiName: 'l’API Dragon Ball',
    disclaimer: 'Application de fan non officielle, créée pour un exercice de programmation. Dragon Ball appartient à ses créateurs.',
  },
  roster: {
    pageTitle: 'Combattants',
    title: 'Choisissez vos combattants',
  },
  notFound: {
    title: 'Page introuvable',
    body: 'Il n’y a rien à cette adresse. Vérifiez le lien ou revenez à la liste des combattants.',
    back: 'Voir tous les combattants',
  },
}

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
    scanning: 'Recherche de combattants…',
    detected: 'Aucun combattant détecté | {n} combattant détecté | {n} combattants détectés',
    errorTitle: 'Impossible de charger les combattants',
    retry: 'Réessayer',
  },
  card: {
    ki: 'Ki',
    unknownKi: 'Inconnu',
  },
  errors: {
    network: 'Vérifiez votre connexion Internet, puis réessayez.',
    timeout: 'L’API Dragon Ball met trop de temps à répondre. Réessayez dans un instant.',
    http: 'L’API Dragon Ball a rencontré un problème. Réessayez dans un instant.',
    invalid_response: 'L’API Dragon Ball a envoyé des données que le scouter ne peut pas lire. Réessayez dans un instant.',
    not_found: 'Aucun combattant ne se trouve à cette adresse.',
  },
  notFound: {
    title: 'Page introuvable',
    body: 'Il n’y a rien à cette adresse. Vérifiez le lien ou revenez à la liste des combattants.',
    back: 'Voir tous les combattants',
  },
}

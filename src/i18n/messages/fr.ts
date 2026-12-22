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
    showing: 'Aucun combattant ne correspond | {n} combattant sur {total} | {n} combattants sur {total}',
    errorTitle: 'Impossible de charger les combattants',
    retry: 'Réessayer',
    emptyTitle: 'Aucun combattant ne correspond',
    emptyBody: 'Vérifiez l’orthographe ou choisissez une autre race. Certains noms sont ceux de l’API, en espagnol, comme Celula.',
    clearFilters: 'Effacer la recherche et la race',
  },
  filters: {
    search: 'Rechercher par nom',
    searchPlaceholder: 'Goku, Vegeta, Freezer…',
    race: 'Race',
    allRaces: 'Toutes les races',
  },
  card: {
    ki: 'Ki',
    unknownKi: 'Inconnu',
  },
  fighter: {
    back: 'Tous les combattants',
    loading: 'Analyse du combattant…',
    notFoundTitle: 'Combattant introuvable',
    errorTitle: 'Impossible de charger ce combattant',
    race: 'Race',
    gender: 'Genre',
    affiliation: 'Affiliation',
    planet: 'Planète d’origine',
    destroyed: 'Détruite',
    reading: 'Lecture du scouter',
    baseKi: 'Ki de base',
    maxKi: 'Ki maximal',
    about: 'Profil',
    aboutNote: 'Texte de l’API Dragon Ball, en espagnol.',
    transformations: 'Transformations',
    noTransformations: 'L’API ne donne aucune transformation pour {name}.',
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

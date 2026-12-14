// Les groupes dont tu fais partie (fausses données pour l'instant).
// Dans un groupe, tout le monde répond au même "sujet" avec une capsule,
// et toutes les capsules se révèlent en même temps.

const JOUR = 24 * 60 * 60 * 1000;
const maintenant = Date.now();

export const GROUPES = [
  {
    id: 'g1',
    nom: 'Les amis',
    image: 'https://picsum.photos/seed/groupe-amis/800/500',
    membres: ['1', '2', '3', '4', 'moi'],
    sujet: {
      question: 'Quel film t’a le plus marqué ?',
      deposees: 4, // nombre de membres qui ont déjà déposé leur capsule
      revelation: maintenant + 2 * JOUR,
    },
    historique: [
      { id: 'h1', question: 'Ton meilleur souvenir de l’été ?', revelation: maintenant - 20 * JOUR, deposees: 5 },
      { id: 'h2', question: 'Une photo de ta vue préférée', revelation: maintenant - 45 * JOUR, deposees: 4 },
    ],
  },
];

// Les capsules des personnes que tu suis.
// Fausses données pour l'instant : plus tard, elles viendront d'un serveur.

const HEURE = 60 * 60 * 1000;
const JOUR = 24 * HEURE;
const maintenant = Date.now();

export const CAPSULES_PARTAGEES = [
  {
    id: '1',
    nom: 'Lucy',
    photo: 'https://i.pravatar.cc/150?img=47',
    miniature: 'https://picsum.photos/seed/lucy/400/400',
    media: { type: 'photo' },
    creation: maintenant - 2 * JOUR - HEURE,
    ouverture: maintenant - HEURE, // déjà ouverte depuis 1 h
  },
  {
    id: '2',
    nom: 'Ash',
    photo: 'https://i.pravatar.cc/150?img=12',
    miniature: 'https://picsum.photos/seed/nuage/400/400',
    media: { type: 'video', duree: 42000 },
    creation: maintenant - JOUR,
    ouverture: maintenant + 2 * JOUR,
  },
  {
    id: '3',
    nom: 'Kaeleen',
    photo: 'https://i.pravatar.cc/150?img=32',
    miniature: 'https://picsum.photos/seed/ville/400/400',
    media: { type: 'photo' },
    creation: maintenant - 2 * JOUR,
    ouverture: maintenant + 5 * JOUR,
  },
  {
    id: '4',
    nom: 'Saint',
    photo: 'https://i.pravatar.cc/150?img=15',
    miniature: 'https://picsum.photos/seed/nuit/400/400',
    media: { type: 'video', duree: 95000 },
    creation: maintenant - 3 * HEURE,
    ouverture: maintenant + 7 * JOUR,
  },
  // Quelques nouveaux amis qui ont aussi une capsule en attente
  {
    id: '5', nom: 'Inès', photo: 'https://i.pravatar.cc/150?img=5',
    miniature: 'https://picsum.photos/seed/plage/400/400',
    media: { type: 'photo' }, creation: maintenant - JOUR, ouverture: maintenant + 3 * JOUR,
  },
  {
    id: '6', nom: 'Malik', photo: 'https://i.pravatar.cc/150?img=13',
    miniature: 'https://picsum.photos/seed/foret/400/400',
    media: { type: 'video', duree: 31000 }, creation: maintenant - 2 * JOUR, ouverture: maintenant + 10 * JOUR,
  },
  {
    id: '9', nom: 'Sarah', photo: 'https://i.pravatar.cc/150?img=16',
    miniature: 'https://picsum.photos/seed/montagne/400/400',
    media: { type: 'photo' }, creation: maintenant - 5 * HEURE, ouverture: maintenant + 30 * HEURE,
  },
  {
    id: '11', nom: 'Léa', photo: 'https://i.pravatar.cc/150?img=20',
    miniature: 'https://picsum.photos/seed/lac/400/400',
    media: { type: 'photo' }, creation: maintenant - 4 * JOUR, ouverture: maintenant + 14 * JOUR,
  },
  {
    id: '14', nom: 'Hugo', photo: 'https://i.pravatar.cc/150?img=51',
    miniature: 'https://picsum.photos/seed/route/400/400',
    media: { type: 'video', duree: 58000 }, creation: maintenant - 3 * JOUR, ouverture: maintenant + 21 * JOUR,
  },
  {
    id: '17', nom: 'Jade', photo: 'https://i.pravatar.cc/150?img=29',
    miniature: 'https://picsum.photos/seed/fleurs/400/400',
    media: { type: 'photo' }, creation: maintenant - 6 * HEURE, ouverture: maintenant - 2 * HEURE,
  },
];

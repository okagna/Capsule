import { CAPSULES_PARTAGEES } from './capsulesPartagees';

// Les autres amis (fausses données pour l'instant).
// Les identifiants doivent être uniques : 1 à 4 sont déjà pris par Lucy, Ash, Kaeleen et Saint.
const AUTRES_AMIS = [
  { id: '5', nom: 'Inès', photo: 'https://i.pravatar.cc/150?img=5' },
  { id: '6', nom: 'Malik', photo: 'https://i.pravatar.cc/150?img=13' },
  { id: '7', nom: 'Chloé', photo: 'https://i.pravatar.cc/150?img=9' },
  { id: '8', nom: 'Yanis', photo: 'https://i.pravatar.cc/150?img=14' },
  { id: '9', nom: 'Sarah', photo: 'https://i.pravatar.cc/150?img=16' },
  { id: '10', nom: 'Noah', photo: 'https://i.pravatar.cc/150?img=33' },
  { id: '11', nom: 'Léa', photo: 'https://i.pravatar.cc/150?img=20' },
  { id: '12', nom: 'Kylian', photo: 'https://i.pravatar.cc/150?img=52' },
  { id: '13', nom: 'Aïcha', photo: 'https://i.pravatar.cc/150?img=25' },
  { id: '14', nom: 'Hugo', photo: 'https://i.pravatar.cc/150?img=51' },
  { id: '15', nom: 'Emma', photo: 'https://i.pravatar.cc/150?img=26' },
  { id: '16', nom: 'Moussa', photo: 'https://i.pravatar.cc/150?img=60' },
  { id: '17', nom: 'Jade', photo: 'https://i.pravatar.cc/150?img=29' },
  { id: '18', nom: 'Théo', photo: 'https://i.pravatar.cc/150?img=68' },
  { id: '19', nom: 'Nora', photo: 'https://i.pravatar.cc/150?img=31' },
];

// Tous tes amis : ceux qui ont une capsule partagée + les autres (sans doublon)
const DEPUIS_CAPSULES = CAPSULES_PARTAGEES.map(({ id, nom, photo }) => ({ id, nom, photo }));
export const AMIS = [
  ...DEPUIS_CAPSULES,
  ...AUTRES_AMIS.filter((a) => !DEPUIS_CAPSULES.some((d) => d.id === a.id)),
];

// ['1', '2', '3'] → "Lucy, Ash +1"
export function nomsDestinataires(ids, max = 2) {
  const noms = ids
    .map((id) => AMIS.find((a) => a.id === id))
    .filter(Boolean)
    .map((a) => a.nom);
  if (noms.length <= max) return noms.join(', ');
  return `${noms.slice(0, max).join(', ')} +${noms.length - max}`;
}

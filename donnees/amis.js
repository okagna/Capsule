import { CAPSULES_PARTAGEES } from './capsulesPartagees';

// Tes amis (fausses données pour l'instant) : les personnes que tu suis
export const AMIS = CAPSULES_PARTAGEES.map(({ id, nom, photo }) => ({ id, nom, photo }));

// ['1', '2', '3'] → "Lucy, Ash +1"
export function nomsDestinataires(ids, max = 2) {
  const noms = ids
    .map((id) => AMIS.find((a) => a.id === id))
    .filter(Boolean)
    .map((a) => a.nom);
  if (noms.length <= max) return noms.join(', ');
  return `${noms.slice(0, max).join(', ')} +${noms.length - max}`;
}

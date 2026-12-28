// Petites fonctions pour calculer et afficher les dates des capsules
import { MODE_TEST, DELAI_TEST } from '../config';

const HEURE = 60 * 60 * 1000; // une heure en millisecondes
const JOUR = 24 * HEURE;

const JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

// Renvoie la date d'ouverture (en millisecondes) à partir de la durée choisie
export function calculerOuverture(duree) {
  const maintenant = Date.now();
  if (MODE_TEST) return maintenant + DELAI_TEST; // tests : ouverture dans 1 min
  if (duree === '48 h') return maintenant + 48 * HEURE;
  if (duree === '7 j') return maintenant + 7 * JOUR;
  if (duree === '1 mois' || duree === '6 mois') {
    const d = new Date();
    d.setMonth(d.getMonth() + (duree === '1 mois' ? 1 : 6));
    return d.getTime();
  }
  if (duree === '1 an') {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.getTime();
  }
  return maintenant;
}

// true si la date d'ouverture est passée
export function estOuverte(ouverture) {
  return ouverture <= Date.now();
}

// "Dans 5 h", "Dans 3 jours" ou "Ouverte"
export function tempsRestant(ouverture) {
  const reste = ouverture - Date.now();
  if (reste <= 0) return 'Ouverte';
  if (reste < 48 * HEURE) {
    const heures = Math.ceil(reste / HEURE);
    return heures <= 1 ? "Dans moins d'1 h" : `Dans ${heures} h`;
  }
  return `Dans ${Math.ceil(reste / JOUR)} jours`;
}

// "Lundi 16 nov."
export function formaterDate(ouverture) {
  const d = new Date(ouverture);
  return `${JOURS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`;
}

// Compte à rebours découpé en morceaux à afficher en gros :
// plus de 48 h → [{ valeur: 5, unite: 'j' }, { valeur: 3, unite: 'h' }]
// moins de 48 h → [{ valeur: 47, unite: 'h' }, { valeur: 12, unite: 'min' }]
export function compteARebours(ouverture, maintenant = Date.now()) {
  const reste = Math.max(0, ouverture - maintenant);
  const minutesTotal = Math.floor(reste / (60 * 1000));
  const heuresTotal = Math.floor(minutesTotal / 60);

  if (reste >= 48 * HEURE) {
    return [
      { valeur: Math.floor(heuresTotal / 24), unite: 'j' },
      { valeur: heuresTotal % 24, unite: 'h' },
    ];
  }
  return [
    { valeur: heuresTotal, unite: 'h' },
    { valeur: minutesTotal % 60, unite: 'min' },
  ];
}

// "14 h 05"
export function formaterHeure(ouverture) {
  const d = new Date(ouverture);
  return `${d.getHours()} h ${d.getMinutes().toString().padStart(2, '0')}`;
}

// Avancement entre la création et l'ouverture : 0 au début, 1 à l'ouverture
export function progression(creation, ouverture, maintenant = Date.now()) {
  const total = ouverture - creation;
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (maintenant - creation) / total));
}

// true si la capsule s'est ouverte dans les dernières 24 h
export function ouverteAujourdhui(ouverture, maintenant = Date.now()) {
  return ouverture <= maintenant && maintenant - ouverture < JOUR;
}

// Interrupteurs des fonctionnalités de l'appli
// Passe à true pour réafficher la « Question du moment »
export const QUESTION_ACTIVE = false;

// Adresse affichée dans Réglages → « Aide et contact »
// Laisse vide ('') pour cacher la ligne
export const CONTACT_EMAIL = '';

// MODE TEST : toutes les nouvelles capsules s'ouvrent au bout de 1 minute,
// quelle que soit la durée choisie. Repasse à false avant de livrer au client !
// Version affichée dans Paramètres
export const VERSION = '1.0.0';

// Stockage gratuit par utilisateur (V1) : 2 Go, en octets
export const STOCKAGE_GRATUIT = 2 * 1024 * 1024 * 1024;

export const MODE_TEST = true;
export const DELAI_TEST = 60 * 1000; // 1 minute en millisecondes
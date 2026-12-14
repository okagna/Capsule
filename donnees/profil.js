// Ton profil (fausses données tant qu'il n'y a pas d'inscription)
export const MON_PROFIL = {
  id: 'moi',
  nom: 'Ton nom',
  pseudo: 'ton.pseudo',
  photo: null, // null = icône par défaut
  bio: 'Des souvenirs à ouvrir plus tard ⏳',
};

// Ce que contient un QR code Capsule : "capsule://ami/<identifiant>"
const PREFIXE = 'capsule://ami/';

export function texteQRCode(id) {
  return PREFIXE + id;
}

// Lit le texte d'un QR code scanné : renvoie l'identifiant, ou null si ce n'est pas un code Capsule
export function lireQRCode(texte) {
  if (typeof texte !== 'string' || !texte.startsWith(PREFIXE)) return null;
  const id = texte.slice(PREFIXE.length).trim();
  return id.length > 0 ? id : null;
}

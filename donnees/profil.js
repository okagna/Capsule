// Les QR codes Capsule (le profil lui-même vient de la base Supabase)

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

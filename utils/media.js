// Petites fonctions pour les photos et vidéos des capsules

const IMAGE_PAR_DEFAUT = 'https://picsum.photos/seed/coucher/400/400';

// L'image à afficher en miniature pour une capsule
// (la photo choisie, ou une image de remplacement pour les vidéos / anciennes capsules)
export function miniatureDe(capsule) {
  if (capsule.media && capsule.media.type === 'image' && capsule.media.uri) {
    return capsule.media.uri;
  }
  return IMAGE_PAR_DEFAUT;
}

// 65000 millisecondes → "1:05"
export function formaterDuree(ms) {
  if (!ms) return '';
  const totalSecondes = Math.round(ms / 1000);
  const minutes = Math.floor(totalSecondes / 60);
  const secondes = totalSecondes % 60;
  return `${minutes}:${secondes.toString().padStart(2, '0')}`;
}

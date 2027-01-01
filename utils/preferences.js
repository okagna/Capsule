import { supabase } from './supabase';

// Les clés de réglages qui concernent les notifications (copiées à part pour un futur serveur d'envoi)
export const CLES_NOTIFICATIONS = [
  'notifOuverture',
  'rappelVeille',
  'notifNouvellesCapsules',
  'notifInvitationsGroupes',
  'notifActiviteGroupes',
  'notifGenerales',
];

// Lit mes préférences sur le serveur (null s'il n'y en a pas encore)
export async function chargerPreferences(profilId) {
  const { data, error } = await supabase
    .from('preferences')
    .select('reglages')
    .eq('profil_id', profilId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? data.reglages : null;
}

// Enregistre mes préférences sur le serveur (crée la ligne la première fois)
export async function enregistrerPreferences(profilId, reglages) {
  const notifications = {};
  CLES_NOTIFICATIONS.forEach((cle) => {
    notifications[cle] = !!reglages[cle];
  });
  const { error } = await supabase.from('preferences').upsert({
    profil_id: profilId,
    reglages,
    notifications,
    modifie_le: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

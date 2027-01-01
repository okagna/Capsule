import { supabase } from './supabase';

// --- Support : contact, problème, signalement, suggestion ---
export async function envoyerMessageSupport(moiId, type, message, ciblePseudo = null) {
  const { error } = await supabase.from('messages_support').insert({
    auteur_id: moiId,
    type,
    message: message.trim(),
    cible_pseudo: ciblePseudo ? ciblePseudo.trim().replace(/^@/, '') : null,
  });
  if (error) throw new Error(error.message);
}

// --- Utilisateurs bloqués ---
export async function listeBloques(moiId) {
  const { data, error } = await supabase
    .from('blocages')
    .select('bloque_id, cree_le, profil:profils!blocages_bloque_id_fkey(pseudo, photo)')
    .eq('bloqueur_id', moiId)
    .order('cree_le', { ascending: false });
  if (error) throw new Error(error.message);
  return data.map((b) => ({ id: b.bloque_id, nom: b.profil?.pseudo || '?', photo: b.profil?.photo || null }));
}

// Bloquer : on enregistre le blocage et on coupe l'amitié (dans les deux sens)
export async function bloquer(moiId, profilId) {
  const { error } = await supabase.from('blocages').insert({ bloqueur_id: moiId, bloque_id: profilId });
  if (error && error.code !== '23505') throw new Error(error.message); // 23505 = déjà bloqué
  await supabase
    .from('amities')
    .delete()
    .or(`and(demandeur_id.eq.${moiId},ami_id.eq.${profilId}),and(demandeur_id.eq.${profilId},ami_id.eq.${moiId})`);
}

export async function debloquer(moiId, profilId) {
  const { error } = await supabase.from('blocages').delete().eq('bloqueur_id', moiId).eq('bloque_id', profilId);
  if (error) throw new Error(error.message);
}

// --- Profil : apparaître ou non dans la recherche ---
export async function changerVisibiliteRecherche(moiId, visible) {
  const { error } = await supabase.from('profils').update({ visible_recherche: visible }).eq('id', moiId);
  if (error) throw new Error(error.message);
}

// --- Stockage : la liste de mes fichiers avec leur taille ---
export async function monStockage() {
  const { data, error } = await supabase.rpc('mon_stockage');
  if (error) throw new Error(error.message);
  return data; // [{ nom, dossier, octets, cree_le }]
}

// "1,4 Mo", "820 Ko"...
export function formaterTaille(octets) {
  if (octets < 1024) return `${octets} o`;
  const unites = ['Ko', 'Mo', 'Go'];
  let valeur = octets / 1024;
  let i = 0;
  while (valeur >= 1024 && i < unites.length - 1) {
    valeur /= 1024;
    i += 1;
  }
  return `${valeur.toLocaleString('fr-FR', { maximumFractionDigits: valeur < 10 ? 1 : 0 })} ${unites[i]}`;
}

// --- Compte : suppression définitive (fonction serveur "supprimer-compte") ---
export async function supprimerMonCompte() {
  const { data, error } = await supabase.functions.invoke('supprimer-compte', { method: 'POST' });
  if (error || (data && data.erreur)) throw new Error((data && data.erreur) || error.message);
  await supabase.auth.signOut().catch(() => {}); // le compte n'existe plus : on vide la session
}

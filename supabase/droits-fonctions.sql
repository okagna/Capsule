-- =====================================================================
-- Déjà appliqué sur Supabase le 14/12/2026 (gardé ici pour l'historique)
-- Les fonctions d'aide des règles ne sont plus appelables sans être connecté
-- =====================================================================

revoke execute on function public.est_ami(uuid, uuid) from public, anon;
revoke execute on function public.est_membre(uuid) from public, anon;
revoke execute on function public.est_createur(uuid) from public, anon;
revoke execute on function public.est_auteur(uuid) from public, anon;
revoke execute on function public.est_destinataire(uuid) from public, anon;
revoke execute on function public.a_des_destinataires(uuid) from public, anon;
revoke execute on function public.groupe_du_sujet(uuid) from public, anon;
grant execute on function public.est_ami(uuid, uuid), public.est_membre(uuid), public.est_createur(uuid),
  public.est_auteur(uuid), public.est_destinataire(uuid), public.a_des_destinataires(uuid),
  public.groupe_du_sujet(uuid) to authenticated;

-- creer_profil ne sert qu'au trigger d'inscription : personne ne doit l'appeler
revoke execute on function public.creer_profil() from public, anon, authenticated;

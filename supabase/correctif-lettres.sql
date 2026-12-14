-- =====================================================================
-- Correctif : une lettre "pour Moi" ne doit être visible QUE par son auteur.
-- Avant : une lettre sans destinataire était visible par les amis (comme une photo "Mes abonnés").
-- Maintenant : une lettre n'est visible que par son auteur et ses destinataires.
-- Supabase → SQL Editor → New query → coller → Run
-- =====================================================================

drop policy "voir les capsules autorisées" on capsules;

create policy "voir les capsules autorisées" on capsules
  for select to authenticated using (
    auteur_id = auth.uid()
    or est_destinataire(id)
    or (sujet_id is not null and est_membre(groupe_du_sujet(sujet_id)))
    or (
      sujet_id is null
      and type <> 'lettre' -- les lettres ne sont jamais publiques
      and not a_des_destinataires(id)
      and (
        visibilite = 'Tout le monde'
        or (visibilite = 'Mes abonnés' and est_ami(auteur_id, auth.uid()))
      )
    )
  );

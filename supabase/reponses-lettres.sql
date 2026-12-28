-- =====================================================================
-- Répondre à une lettre reçue
-- Déjà appliqué sur Supabase le 14/12/2026 (gardé ici pour l'historique)
-- =====================================================================

-- La lettre à laquelle cette capsule répond (vide pour une capsule normale)
alter table capsules
  add column repond_a uuid references capsules (id) on delete set null;

create index on capsules (repond_a);

-- On ne peut répondre qu'avec une lettre, et seulement à une lettre qu'on a reçue
drop policy "créer une capsule" on capsules;

create policy "créer une capsule" on capsules
  for insert to authenticated with check (
    auteur_id = auth.uid()
    and (sujet_id is null or est_membre(groupe_du_sujet(sujet_id)))
    and (repond_a is null or (type = 'lettre' and est_destinataire(repond_a)))
  );

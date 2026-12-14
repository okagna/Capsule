-- =====================================================================
-- Capsule : stockage des photos / vidéos (à lancer APRÈS schema.sql)
-- Supabase → SQL Editor → New query → coller → Run
--
-- Un "bucket" privé nommé capsules. Chaque fichier est rangé dans le
-- dossier de son auteur :  <id de l'auteur>/<nom du fichier>
-- =====================================================================

-- Le bucket (privé : il faut une URL signée pour voir un fichier)
insert into storage.buckets (id, name, public)
values ('capsules', 'capsules', false)
on conflict (id) do nothing;

-- Envoyer un fichier : seulement dans SON dossier
create policy "envoyer dans mon dossier" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'capsules'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Voir un fichier :
--   - le sien
--   - celui d'une capsule qu'on a le droit de voir (les règles de la table capsules s'appliquent)
--   - l'image d'un groupe dont on est membre (les règles de la table groupes s'appliquent)
create policy "voir les fichiers autorisés" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'capsules'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (select 1 from public.capsules c where c.media_url = storage.objects.name)
      or exists (select 1 from public.groupes g where g.image = storage.objects.name)
    )
  );

-- Supprimer : seulement ses fichiers
create policy "supprimer mes fichiers" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'capsules'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

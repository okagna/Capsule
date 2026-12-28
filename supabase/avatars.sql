-- =====================================================================
-- Déjà appliqué sur Supabase le 14/12/2026 (gardé ici pour l'historique)
-- Photos de profil + format du pseudo
-- =====================================================================

-- Bucket public (une photo de profil est visible par tous), 5 Mo max, images seulement
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/heic', 'image/webp'])
on conflict (id) do nothing;

-- Chacun envoie / remplace / supprime seulement dans SON dossier : avatars/<id>/...
create policy "avatar : envoyer dans mon dossier" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatar : modifier mes fichiers" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatar : supprimer mes fichiers" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Le pseudo : 3 à 20 caractères, lettres / chiffres / _ / . (comme dans l'appli)
alter table public.profils
  add constraint pseudo_format check (pseudo ~ '^[a-zA-Z0-9_.]{3,20}$');

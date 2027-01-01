-- =====================================================================
-- Capsule : tout ce qu'il faut pour le menu Paramètres (V1)
-- Déjà appliqué sur Supabase le 28/12/2026 (gardé ici pour l'historique)
-- =====================================================================

-- 1. Profil : prénom, nom, bio, et visibilité dans la recherche
alter table profils add column if not exists prenom text check (char_length(prenom) <= 40);
alter table profils add column if not exists nom text check (char_length(nom) <= 40);
alter table profils add column if not exists bio text check (char_length(bio) <= 160);
-- false = on ne me trouve pas en cherchant mon pseudo (seulement par QR code / lien)
alter table profils add column if not exists visible_recherche boolean not null default true;

-- 2. Préférences : une ligne par utilisateur, gardée côté serveur
create table if not exists preferences (
  profil_id uuid primary key references profils (id) on delete cascade,
  reglages jsonb not null default '{}'::jsonb,   -- flou, durée par défaut, visibilité par défaut...
  notifications jsonb not null default '{}'::jsonb, -- une clé par catégorie : true / false
  modifie_le timestamptz not null default now()
);
alter table preferences enable row level security;
create policy "voir mes préférences" on preferences for select to authenticated using (profil_id = auth.uid());
create policy "créer mes préférences" on preferences for insert to authenticated with check (profil_id = auth.uid());
create policy "modifier mes préférences" on preferences for update to authenticated
  using (profil_id = auth.uid()) with check (profil_id = auth.uid());

-- 3. Utilisateurs bloqués
create table if not exists blocages (
  bloqueur_id uuid not null references profils (id) on delete cascade,
  bloque_id uuid not null references profils (id) on delete cascade,
  cree_le timestamptz not null default now(),
  primary key (bloqueur_id, bloque_id),
  check (bloqueur_id <> bloque_id)
);
alter table blocages enable row level security;
create policy "voir mes blocages" on blocages for select to authenticated using (bloqueur_id = auth.uid());
create policy "bloquer" on blocages for insert to authenticated with check (bloqueur_id = auth.uid());
create policy "débloquer" on blocages for delete to authenticated using (bloqueur_id = auth.uid());

-- Une personne qui m'a bloqué ne peut plus m'envoyer de demande d'ami
drop policy if exists "envoyer une demande" on amities;
create policy "envoyer une demande" on amities for insert to authenticated
  with check (
    demandeur_id = auth.uid()
    and statut = 'en_attente'
    and not exists (
      select 1 from blocages b
      where (b.bloqueur_id = ami_id and b.bloque_id = auth.uid())
         or (b.bloqueur_id = auth.uid() and b.bloque_id = ami_id)
    )
  );

-- 4. Messages au support : contact, problème technique, signalement, suggestion
create table if not exists messages_support (
  id bigint generated always as identity primary key,
  auteur_id uuid not null references profils (id) on delete cascade,
  type text not null check (type in ('contact', 'probleme', 'signalement', 'suggestion')),
  cible_pseudo text,          -- pour un signalement : le pseudo visé (facultatif)
  message text not null check (char_length(message) between 3 and 2000),
  cree_le timestamptz not null default now()
);
alter table messages_support enable row level security;
-- On peut envoyer et relire SES messages ; l'équipe les lit depuis le tableau de bord Supabase
create policy "envoyer un message" on messages_support for insert to authenticated with check (auteur_id = auth.uid());
create policy "voir mes messages" on messages_support for select to authenticated using (auteur_id = auth.uid());

-- 5. Stockage : la place prise par MES fichiers (photos / vidéos des capsules + photo de profil)
create or replace function mon_stockage()
returns table (nom text, dossier text, octets bigint, cree_le timestamptz)
language sql
security definer
set search_path = ''
as $$
  select o.name, o.bucket_id, coalesce((o.metadata ->> 'size')::bigint, 0), o.created_at
  from storage.objects o
  where o.bucket_id in ('capsules', 'avatars')
    and (storage.foldername(o.name))[1] = auth.uid()::text
  order by 3 desc;
$$;
revoke all on function mon_stockage() from public, anon;
grant execute on function mon_stockage() to authenticated;

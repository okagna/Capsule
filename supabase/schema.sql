-- =====================================================================
-- Capsule : schéma de la base (à coller dans Supabase → SQL Editor → Run)
-- 7 tables : profils, amities, groupes, membres_groupe, sujets,
--            capsules, destinataires
-- + règles de sécurité (RLS) : chacun ne voit que ce qu'il a le droit de voir
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------

-- Un profil par compte (même id que le compte Supabase)
create table profils (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null unique,
  photo text,
  cree_le timestamptz not null default now()
);

-- Une ligne = une relation d'amitié (ou une demande en attente)
create table amities (
  id bigint generated always as identity primary key,
  demandeur_id uuid not null references profils (id) on delete cascade,
  ami_id uuid not null references profils (id) on delete cascade,
  statut text not null default 'en_attente' check (statut in ('en_attente', 'acceptee')),
  cree_le timestamptz not null default now(),
  check (demandeur_id <> ami_id), -- on ne peut pas être ami avec soi-même
  unique (demandeur_id, ami_id)   -- pas deux fois la même demande
);

create table groupes (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  image text,
  createur_id uuid not null references profils (id) on delete cascade,
  cree_le timestamptz not null default now()
);

-- Une ligne = un membre dans un groupe
create table membres_groupe (
  groupe_id uuid not null references groupes (id) on delete cascade,
  profil_id uuid not null references profils (id) on delete cascade,
  rejoint_le timestamptz not null default now(),
  primary key (groupe_id, profil_id)
);

-- Les sujets d'un groupe (le "Sujet en cours" + l'historique)
create table sujets (
  id uuid primary key default gen_random_uuid(),
  groupe_id uuid not null references groupes (id) on delete cascade,
  question text not null,
  revelation timestamptz not null,
  cree_le timestamptz not null default now()
);

-- Une capsule : photo, vidéo ou lettre
create table capsules (
  id uuid primary key default gen_random_uuid(),
  auteur_id uuid not null references profils (id) on delete cascade,
  type text not null check (type in ('photo', 'video', 'lettre')),
  media_url text,        -- photo / vidéo
  texte text,            -- lettre
  visibilite text not null default 'Mes abonnés' check (visibilite in ('Mes abonnés', 'Tout le monde')),
  sujet_id uuid references sujets (id) on delete cascade, -- vide si ce n'est pas une capsule de groupe
  cree_le timestamptz not null default now(),
  ouverture timestamptz not null,
  check (ouverture > cree_le),
  -- une lettre a du texte, une photo / vidéo a un fichier
  check (
    (type = 'lettre' and texte is not null)
    or (type in ('photo', 'video') and media_url is not null)
  )
);

-- Une ligne = une personne qui reçoit la capsule (lettre "Un ami" / "Plusieurs")
create table destinataires (
  capsule_id uuid not null references capsules (id) on delete cascade,
  profil_id uuid not null references profils (id) on delete cascade,
  primary key (capsule_id, profil_id)
);

-- Index pour les recherches fréquentes
create index on amities (ami_id);
create index on capsules (auteur_id);
create index on capsules (sujet_id);
create index on sujets (groupe_id);
create index on membres_groupe (profil_id);
create index on destinataires (profil_id);


-- ---------------------------------------------------------------------
-- 2. PROFIL CRÉÉ AUTOMATIQUEMENT À L'INSCRIPTION
-- L'appli enverra le pseudo dans les "metadata" de l'inscription.
-- Sans pseudo, on en met un provisoire (ex : user_3f2a9c1b).
-- ---------------------------------------------------------------------

create function creer_profil()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profils (id, pseudo)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'pseudo', 'user_' || substr(new.id::text, 1, 8))
  );
  return new;
end;
$$;

create trigger a_l_inscription
  after insert on auth.users
  for each row execute function creer_profil();


-- ---------------------------------------------------------------------
-- 3. FONCTIONS D'AIDE POUR LES RÈGLES
-- (security definer : elles lisent les tables sans repasser par les règles,
--  ce qui évite qu'une règle s'appelle elle-même en boucle)
-- ---------------------------------------------------------------------

-- a et b sont-ils amis (amitié acceptée, dans un sens ou dans l'autre) ?
create function est_ami(a uuid, b uuid)
returns boolean
language sql stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.amities
    where statut = 'acceptee'
      and ((demandeur_id = a and ami_id = b) or (demandeur_id = b and ami_id = a))
  );
$$;

-- L'utilisateur connecté est-il membre de ce groupe ?
create function est_membre(g uuid)
returns boolean
language sql stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.membres_groupe
    where groupe_id = g and profil_id = auth.uid()
  );
$$;

-- L'utilisateur connecté a-t-il créé ce groupe ?
create function est_createur(g uuid)
returns boolean
language sql stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.groupes
    where id = g and createur_id = auth.uid()
  );
$$;

-- L'utilisateur connecté a-t-il écrit cette capsule ?
create function est_auteur(c uuid)
returns boolean
language sql stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.capsules
    where id = c and auteur_id = auth.uid()
  );
$$;

-- L'utilisateur connecté reçoit-il cette capsule ?
create function est_destinataire(c uuid)
returns boolean
language sql stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.destinataires
    where capsule_id = c and profil_id = auth.uid()
  );
$$;

-- La capsule a-t-elle des destinataires précis (lettre privée) ?
create function a_des_destinataires(c uuid)
returns boolean
language sql stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.destinataires where capsule_id = c);
$$;

-- De quel groupe vient ce sujet ?
create function groupe_du_sujet(s uuid)
returns uuid
language sql stable
security definer set search_path = ''
as $$
  select groupe_id from public.sujets where id = s;
$$;


-- ---------------------------------------------------------------------
-- 4. RÈGLES DE SÉCURITÉ (RLS)
-- auth.uid() = l'id de l'utilisateur connecté
-- ---------------------------------------------------------------------

alter table profils enable row level security;
alter table amities enable row level security;
alter table groupes enable row level security;
alter table membres_groupe enable row level security;
alter table sujets enable row level security;
alter table capsules enable row level security;
alter table destinataires enable row level security;

-- PROFILS : tout utilisateur connecté peut voir les profils (pour ajouter des amis),
-- mais chacun ne modifie que le sien
create policy "voir les profils" on profils
  for select to authenticated using (true);
create policy "modifier mon profil" on profils
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- AMITIÉS
create policy "voir mes amitiés" on amities
  for select to authenticated using (auth.uid() in (demandeur_id, ami_id));
create policy "envoyer une demande" on amities
  for insert to authenticated with check (demandeur_id = auth.uid() and statut = 'en_attente');
create policy "accepter une demande reçue" on amities
  for update to authenticated using (ami_id = auth.uid()) with check (ami_id = auth.uid());
create policy "retirer une amitié" on amities
  for delete to authenticated using (auth.uid() in (demandeur_id, ami_id));

-- GROUPES : visibles par leurs membres (et leur créateur)
create policy "voir mes groupes" on groupes
  for select to authenticated using (createur_id = auth.uid() or est_membre(id));
create policy "créer un groupe" on groupes
  for insert to authenticated with check (createur_id = auth.uid());
create policy "modifier mon groupe" on groupes
  for update to authenticated using (createur_id = auth.uid()) with check (createur_id = auth.uid());
create policy "supprimer mon groupe" on groupes
  for delete to authenticated using (createur_id = auth.uid());

-- MEMBRES : le créateur ajoute ses amis (ou lui-même) ; on peut quitter un groupe
create policy "voir les membres de mes groupes" on membres_groupe
  for select to authenticated using (est_membre(groupe_id) or est_createur(groupe_id));
create policy "ajouter un membre" on membres_groupe
  for insert to authenticated with check (
    est_createur(groupe_id) and (profil_id = auth.uid() or est_ami(auth.uid(), profil_id))
  );
create policy "quitter ou retirer" on membres_groupe
  for delete to authenticated using (profil_id = auth.uid() or est_createur(groupe_id));

-- SUJETS : visibles et créés par les membres du groupe
create policy "voir les sujets de mes groupes" on sujets
  for select to authenticated using (est_membre(groupe_id));
create policy "créer un sujet" on sujets
  for insert to authenticated with check (est_membre(groupe_id));

-- CAPSULES
-- On voit une capsule si :
--   - on l'a écrite
--   - on en est destinataire
--   - c'est une capsule de groupe et on est membre du groupe
--   - c'est une photo / vidéo publique ("Tout le monde") sans destinataire précis
--   (une lettre n'est jamais publique : seulement l'auteur et ses destinataires)
--   - elle est pour "Mes abonnés", n'a pas de destinataire précis, et on est ami avec l'auteur
create policy "voir les capsules autorisées" on capsules
  for select to authenticated using (
    auteur_id = auth.uid()
    or est_destinataire(id)
    or (sujet_id is not null and est_membre(groupe_du_sujet(sujet_id)))
    or (
      sujet_id is null and type <> 'lettre' and not a_des_destinataires(id) and (
        visibilite = 'Tout le monde'
        or (visibilite = 'Mes abonnés' and est_ami(auteur_id, auth.uid()))
      )
    )
  );
create policy "créer une capsule" on capsules
  for insert to authenticated with check (
    auteur_id = auth.uid()
    and (sujet_id is null or est_membre(groupe_du_sujet(sujet_id)))
  );
create policy "supprimer ma capsule" on capsules
  for delete to authenticated using (auteur_id = auth.uid());

-- DESTINATAIRES : l'auteur choisit parmi ses amis ; l'auteur et le destinataire voient la ligne
create policy "voir les destinataires" on destinataires
  for select to authenticated using (profil_id = auth.uid() or est_auteur(capsule_id));
create policy "ajouter un destinataire" on destinataires
  for insert to authenticated with check (
    est_auteur(capsule_id) and est_ami(auth.uid(), profil_id)
  );
create policy "retirer un destinataire" on destinataires
  for delete to authenticated using (est_auteur(capsule_id));

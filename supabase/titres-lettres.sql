-- =====================================================================
-- Titre des lettres
-- Déjà appliqué sur Supabase le 24/12/2026 (gardé ici pour l'historique)
-- =====================================================================

alter table capsules add column if not exists titre text;
alter table capsules add constraint titre_court check (titre is null or char_length(titre) <= 60);

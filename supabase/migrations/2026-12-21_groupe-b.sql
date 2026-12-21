-- NON APPLIQUÉ. À exécuter par Cellou dans l'éditeur SQL Supabase, après
-- la sauvegarde vérifiée (docs/PROTOCOLE-TRAVAIL-LYNXA.md, section 9), en un
-- seul bloc. Une fois appliqué, remplacer cette ligne par « APPLIQUÉ EN
-- PRODUCTION le <date> », comme pour les autres scripts du dossier.
--
-- Données du CMS du lot « groupe B » (décisions de Cellou du 2026-12-21).
-- Aucune table, aucune colonne n'est créée, modifiée ni supprimée : le
-- script ne change que des valeurs.
--
-- Tout s'exécute dans une seule transaction. Chaque bloc vérifie ce qu'il
-- modifie et lève une exception sinon : en cas d'erreur, rien n'est
-- appliqué. Relancé après succès, le script ne modifie plus rien.
--
-- Après application : cliquer sur « Publier les modifications » dans
-- l'admin, sinon le site prérendu garde les anciennes valeurs.

BEGIN;

-- ---------------------------------------------------------------------
-- Point 3. Horaires : « Lundi à vendredi 8h30-17h30, samedi 9h-13h »,
-- sans ligne dimanche.
-- ---------------------------------------------------------------------

-- 3a. site_settings.contact.hours : affiché sur /contact (bandeau et pied
-- de page) et sur /join-us. L'ancienne valeur n'est pas vérifiée : la
-- décision la remplace quelle qu'elle soit, et la NOTICE l'affiche.
DO $$
DECLARE
  cur text;
BEGIN
  SELECT value->>'hours' INTO cur FROM public.site_settings WHERE key = 'contact';
  IF NOT FOUND THEN
    RAISE EXCEPTION '3a. site_settings : clé contact absente, rien n''est appliqué';
  END IF;
  IF cur IS NOT DISTINCT FROM 'Lundi à vendredi 8h30-17h30, samedi 9h-13h' THEN
    RAISE NOTICE '3a. contact.hours déjà à jour';
  ELSE
    UPDATE public.site_settings
    SET value = jsonb_set(value, '{hours}', to_jsonb('Lundi à vendredi 8h30-17h30, samedi 9h-13h'::text)),
        updated_at = now()
    WHERE key = 'contact';
    RAISE NOTICE '3a. contact.hours : « % » remplacé', cur;
  END IF;
END
$$;

-- 3b. site_settings.office_details.hours : lu par l'onglet « Localisation »
-- de l'admin seulement. La ligne dimanche est retirée. Clé facultative :
-- absente, le bloc ne fait rien.
DO $$
DECLARE
  cur jsonb;
BEGIN
  SELECT value->'hours' INTO cur FROM public.site_settings WHERE key = 'office_details';
  IF NOT FOUND THEN
    RAISE NOTICE '3b. site_settings : clé office_details absente, rien à faire';
    RETURN;
  END IF;
  IF cur IS NOT DISTINCT FROM jsonb_build_object('weekdays', 'Lundi à vendredi 8h30-17h30', 'saturday', 'Samedi 9h-13h') THEN
    RAISE NOTICE '3b. office_details.hours déjà à jour';
    RETURN;
  END IF;
  UPDATE public.site_settings
  SET value = jsonb_set(
        value, '{hours}',
        (coalesce(value->'hours', '{}'::jsonb) - 'sunday')
          || jsonb_build_object('weekdays', 'Lundi à vendredi 8h30-17h30', 'saturday', 'Samedi 9h-13h')),
      updated_at = now()
  WHERE key = 'office_details';
  RAISE NOTICE '3b. office_details.hours : % remplacé', cur;
END
$$;

-- ---------------------------------------------------------------------
-- Contrôle après application (lecture seule, dans la même transaction).
-- ---------------------------------------------------------------------
SELECT key, value->'hours' AS horaires
FROM public.site_settings
WHERE key IN ('contact', 'office_details')
ORDER BY key;

COMMIT;

-- APPLIQUÉ EN PRODUCTION le 2026-12-21
-- Par Mamadou Cellou Kanté, éditeur SQL Supabase, vers 23h55, en une seule
-- exécution, après sauvegarde des tables site_settings, trust_security_items
-- et team_members (07-ARCHIVES/SAUVEGARDES/2026-12-21_avant-groupe-b).
-- Contrôle final : Bandiougou Keita « Co-gérant », Mohamed Dembele
-- « Responsable Marketing et Commercial ». Publication du site à 23h59.
-- NE PAS RELANCER.
--
-- Données du CMS du lot « groupe B » (décisions de Cellou du 2026-12-21).
-- Aucune table, aucune colonne n'est créée, modifiée ni supprimée : le
-- script ne change que des valeurs.
--
-- Tout s'exécute dans une seule transaction. Chaque bloc vérifie ce qu'il
-- modifie et lève une exception sinon : en cas d'erreur, rien n'est
-- appliqué. NE PAS RELANCER après succès : les blocs protégés par l'ancien
-- texte (point 7 notamment) le refuseraient, et rien ne serait écrit.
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
-- Point 4. Adresse : Lambanyi remplace Almamya (office_details, lu par
-- l'onglet « Localisation » de l'admin seulement). Les coordonnées GPS de
-- Lambanyi restent À FOURNIR par Cellou : celles d'Almamya sont vidées,
-- pas remplacées. Les trois itinéraires d'exemple menaient à Almamya : ils
-- sont retirés. Chaque champ n'est touché que s'il porte encore Almamya.
-- ---------------------------------------------------------------------
DO $$
DECLARE
  v jsonb;
  touched text[] := '{}';
BEGIN
  SELECT value INTO v FROM public.site_settings WHERE key = 'office_details';
  IF NOT FOUND THEN
    RAISE NOTICE '4. site_settings : clé office_details absente, rien à faire';
    RETURN;
  END IF;
  IF v->>'address' ILIKE '%Almamya%' THEN
    v := jsonb_set(v, '{address}', to_jsonb(E'Lambanyi, secteur Nérébouyi\nConakry, Guinée'::text));
    touched := touched || 'address'::text;
  END IF;
  IF v->>'coordinates' = '9.5370,-13.6785' THEN
    v := jsonb_set(v, '{coordinates}', to_jsonb(''::text));
    touched := touched || 'coordinates'::text;
  END IF;
  IF (v->'directions')::text ILIKE '%Almamya%' THEN
    v := jsonb_set(v, '{directions}', '[]'::jsonb);
    touched := touched || 'directions'::text;
  END IF;
  IF cardinality(touched) = 0 THEN
    RAISE NOTICE '4. office_details : plus aucune trace d''Almamya, rien à faire';
  ELSE
    UPDATE public.site_settings SET value = v, updated_at = now() WHERE key = 'office_details';
    RAISE NOTICE '4. office_details : champs corrigés : %', array_to_string(touched, ', ');
  END IF;
END
$$;

-- ---------------------------------------------------------------------
-- Point 7. /partnership, section « Sécurité & Protection des données »
-- (table trust_security_items, lue par TrustSignals.jsx). Textes fournis
-- par Cellou le 2026-12-21. L'UPDATE ne touche que la ligne qui porte
-- EXACTEMENT l'ancien titre et l'ancien texte, et refuse de s'exécuter s'il
-- n'en trouve pas exactement une (déjà corrigée, ou texte retouché depuis).
--
-- La carte « Corrections incluses après livraison » n'est PAS en base :
-- elle est écrite dans le code (TrustSignals.jsx), corrigée dans le même
-- commit que ce bloc.
-- ---------------------------------------------------------------------
DO $$
DECLARE
  n integer;
BEGIN
  UPDATE public.trust_security_items
  SET title       = 'Hébergement chez des prestataires reconnus',
      description = 'Vos données sont hébergées chez des fournisseurs d''infrastructure reconnus. Leur emplacement est précisé dans votre contrat.',
      updated_at  = now()
  WHERE title       = 'Hébergement dans l''Union européenne'
    AND description = 'Vos données sont stockées sur une infrastructure située à Francfort, en Allemagne, soumise au cadre réglementaire européen.';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n <> 1 THEN
    RAISE EXCEPTION '7. trust_security_items « Hébergement dans l''Union européenne » : % ligne(s) portant l''ancien texte au lieu de 1. Rien n''est appliqué.', n;
  END IF;
  RAISE NOTICE '7. trust_security_items : carte hébergement corrigée';
END
$$;

-- ---------------------------------------------------------------------
-- Point 11. Titres de l'équipe (team_members.role), décision de Cellou du
-- 2026-12-21. Aucun autre titre n'est touché. Chaque nom doit exister
-- exactement une fois, orthographe comprise : sinon le script refuse.
-- Nom relevé en production le 2026-12-21 (page /about prérendue) :
-- « Mohamed Dembele », sans accents. Seul le titre change, pas le nom.
-- ---------------------------------------------------------------------
DO $$
DECLARE
  t record;
  n integer;
  cur text;
BEGIN
  FOR t IN
    SELECT * FROM (VALUES
      ('Mohamed Dembele',  'Responsable Marketing et Commercial'),
      ('Bandiougou Keita', 'Co-gérant')
    ) AS v(member_name, new_role)
  LOOP
    SELECT count(*), max(role) INTO n, cur FROM public.team_members WHERE name = t.member_name;
    IF n <> 1 THEN
      RAISE EXCEPTION '11. team_members « % » : % ligne(s) au lieu de 1 (nom absent ou orthographié autrement). Rien n''est appliqué.', t.member_name, n;
    END IF;
    IF cur IS NOT DISTINCT FROM t.new_role THEN
      RAISE NOTICE '11. % : titre déjà « % »', t.member_name, t.new_role;
    ELSE
      UPDATE public.team_members SET role = t.new_role, updated_at = now() WHERE name = t.member_name;
      RAISE NOTICE '11. % : « % » devient « % »', t.member_name, cur, t.new_role;
    END IF;
  END LOOP;
END
$$;

-- ---------------------------------------------------------------------
-- Contrôle après application (lecture seule, dans la même transaction).
-- ---------------------------------------------------------------------
SELECT key,
       value->'hours'       AS horaires,
       value->>'address'    AS adresse,
       value->>'coordinates' AS coordonnees,
       jsonb_array_length(coalesce(value->'directions', '[]'::jsonb)) AS itineraires
FROM public.site_settings
WHERE key IN ('contact', 'office_details')
ORDER BY key;

SELECT title, description
FROM public.trust_security_items
WHERE title ILIKE '%Hébergement%' OR description ILIKE '%Francfort%';

SELECT name, role
FROM public.team_members
WHERE name IN ('Mohamed Dembele', 'Bandiougou Keita')
ORDER BY name;

COMMIT;

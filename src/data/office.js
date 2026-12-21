// Informations pratiques du bureau, utilisées en repli quand la base
// (site_settings) ne fournit pas la valeur. La valeur affichée en
// production est celle de la base : la modifier passe par l'admin ou par un
// script SQL, puis par « Publier les modifications ».

// Horaires décidés par Cellou le 2026-12-21, sans ligne pour le dimanche.
export const OPENING_HOURS_WEEKDAYS = "Lundi à vendredi 8h30-17h30";
export const OPENING_HOURS_SATURDAY = "Samedi 9h-13h";
export const OPENING_HOURS = "Lundi à vendredi 8h30-17h30, samedi 9h-13h";

// Adresse du bureau, saisie par Cellou le 2026-11-27 (commune de Lambanyi).
export const OFFICE_ADDRESS = "Lambanyi, secteur Nérébouyi\nConakry, Guinée";

// Coordonnées GPS du bureau de Lambanyi, au format "latitude,longitude".
// À FOURNIR par Cellou : les coordonnées précédentes étaient celles de
// l'ancienne adresse. Seul endroit du code où les écrire. La valeur en base
// (site_settings.office_details.coordinates) se met à jour à part, par un
// script SQL ou par l'onglet Localisation de l'admin.
export const OFFICE_COORDINATES = "";

# R04 · Preuves de recette

Base `a591a5149755958b64eecc8c9ac5c523d00c6d4e`. Le jalon `8a6974e23aab14acbabcd82f21f2bfcd9c0498ce` est le premier parent de la fusion du handoff, dont la tête est `c8a342aad9dd94befea1c3649d92d4008083d4d1`. Depuis ce jalon, `main` intègre le handoff, R01 et ses correctifs, R02 puis R03. [Handoff #36](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/36) · [R01 #37](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/37) · [PUB-01 #38](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/38) · [CI #39](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/39) · [Clôture R01 #40](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/40) · [Caution #41](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/41) · [R02 #42](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/42) · [R03 #43](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/43) · [CI de la base](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/47648560102).

Le diff runtime porte sur `client/pages/inspection.js` et les styles de la route. Le cadrage emploie la commande locale de la maquette et l’icône existante. Les vues restent des métadonnées synthétiques du mock. Un revert du commit rétablit le rendu de base. [Diff Git](https://github.com/Djams0/Maquette_LokasyonPeyi/compare/a591a5149755958b64eecc8c9ac5c523d00c6d4e...correction-v32/r04-constats) · [Matrice](../../../LOKASYON_PEYI_DESIGN_HANDOFF/08_VALIDATION/CORRECTION_V32.csv).

Node 24.22.2, Playwright 1.56.1, Chromium 141.0.7390.37 sous Windows, DPR et zoom à 1, `fr-FR`, `America/Guadeloupe`, mouvement réduit, couleurs claires et horloge navigateur fixée au 21 novembre 2026 à 16 h UTC. L’avant provient de la base relevée avant modification. Les scénarios réinitialisent audit-v1 en mémoire entre les captures. Les vues ajoutées passent par le POST du mock et leurs horodatages de fixture sont fixés pour les comparatifs. Les vues de premier écran sont relevées à scroll nul après chargement des polices et décodage des images. Les planches et les captures desktop sont réduites dans les comparatifs. [Boîtes DOM et focus](mesures-constats.json) · [Résultats des commandes](execution.txt).

### CON-01

| État | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| `audit-LP-006` · Départ éditable, caution simulée validée, 5/8 | [B-21, avant et après](depart-390.webp) | [B-21, avant et après](depart-1440.webp) |
| `audit-LP-004` · Retour finalisé, 8/8 | [B-21, avant et après](finalise-390.webp) | [B-21, avant et après](finalise-1440.webp) |
| `audit-LP-005` · Retour éditable, 5/8 | [B-22, avant et après](retour-390.webp) | [B-22, avant et après](retour-1440.webp) |

B-21 montre le retour finalisé sur ordinateur et le départ éditable sur mobile. Les deux états sont rejoués aux deux largeurs en utilisant l’extrait de la planche correspondant à l’état. Le retour éditable de B-22 est également rejoué à 390 et 1440 px. La fixture présente le véhicule fictif 2.1 là où les planches illustrent une Peugeot 208. Les cinq premières vues sont amorcées dans l’ordre du mock, puis « Compteur » est la sixième.

La progression est isolée du cadrage et de la prochaine prise. À 5/8, les deux autres vues manquantes sont utilisables directement sous le cadrage. La liste complète conserve l’ordre et les versions. À 390 px, les cibles de la caméra et du raccourci vers le formulaire mesurent 332 × 48 et 358 × 48 px, à y ≈ 494 et y ≈ 708. Trois points par cible ont été vérifiés à scroll nul. Le raccourci place le focus sur le titre du formulaire. C’est une navigation vers les données à saisir. Le bouton « Sauvegarder et reprendre » reste dans le formulaire, avec validation des champs.

À 1440 px, le retour finalisé présente ses huit vues en deux colonnes, avec les données et le verrou dans le panneau adjacent. La lecture à 390 px empile les mêmes informations. L’original et les horodatages sont conservés, et « Ajouter une réserve » ouvre le dossier prévu. Les tests couvrent les bornes, le compteur de retour inférieur au départ, la finalisation partielle refusée et la double confirmation. La relecture confirme une seule finalisation et garde l’original verrouillé.

### CON-02

| État sur `audit-LP-005` · retour éditable | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| Accès caméra refusé, 5/8 | [B-23, avant et après](refus-390.webp) | [B-23, avant et après](refus-1440.webp) |
| Photo floue, 5/8 | [B-23, avant et après](flou-390.webp) | [B-23, avant et après](flou-1440.webp) |
| Reprise de « Compteur », 6/8, version 1 | [Avant et après, détail de la vue](reprise-390.webp) | [Avant et après, détail de la vue](reprise-1440.webp) |

L’extrait gauche de B-23 illustre une photo floue sur mobile. Le refus d’accès utilise la même composition avec son propre message, et les deux états sont comparés aux deux largeurs. Le dialogue de refus mesure environ 358 × 455 px à 390 et 460 × 411 px à 1440. Le titre, le numéro de vue et l’alerte restent identifiables. L’alerte prend le focus. Échap rend le focus à la vue d’origine. Dans le dialogue, Shift+Tab de « Revenir aux vues » rejoint l’action de reprise. Après succès, « Compteur » est en version 1, la progression atteint 6/8 et le focus passe à « Carburant / charge ».

Après un refus simulé ou une photo floue, « Réessayer la capture » relance directement la simulation sur la même vue. Le scénario de simulation est choisi avant la première tentative. En cas de résultat réseau incertain, « Actualiser le constat » reste disponible et la reprise conserve la même clé. Le test vérifie la conservation de la saisie et de la photo précédente lors d’un remplacement refusé, puis la version 2 après réussite. Il vérifie aussi l’absence d’appel à la caméra de l’appareil.

## Routes publiques

Captures historiques jetables de `/`, `/search` et `/vehicle/v3`, dans les huit viewports du protocole pour le visiteur. Les deux rôles connectés sont comparés à 390 et 1440 px. Les mesures sont prises sur les PNG et le DOM d’origine. [Accueil](public-accueil.webp) · [Catalogue](public-catalogue.webp) · [Fiche](public-fiche.webp) · [Locataire](public-renter.webp) · [Propriétaire](public-owner.webp) · [Mesures](public.csv).

| Comparaison | Visiteur, pixels identiques | Connectés, pixels identiques | Écarts sur les mesures DOM |
| --- | --- | --- | --- |
| main → R04 | 21/24 | 10/12 | 0/36 |
| R04 → même code, nouvelle instance | 21/24 | 12/12 | 0/36 |

Entre main et R04, les variations visiteur touchent 11, 49 et 87 pixels, dans le catalogue. Les deux comparaisons connectées concernent le catalogue à 1440 px, avec 106 pixels chacune. L’écart par canal atteint 2/255. Le témoin à code identique varie aussi sur trois vues du catalogue, dont 49 pixels à 1280 px. Les mesures DOM concordent. La cause exacte des variations de rendu reste indéterminée. PUB-01 donne 8/8 sur la base et 8/8 sur R04, avec maintien du tiroir unique, de la boucle clavier et du brouillon lors du changement de largeur.

## Verdict

GO technique pour revue. Les variations de données et les extrapolations aux deux largeurs sont documentées. Le raccourci mobile mène au formulaire avant sauvegarde et le scénario de caméra reste une simulation du mock. Les preuves utilisent Chromium. R05 suit après intégration du GO.

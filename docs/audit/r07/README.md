# R07 · Espace propriétaire et calendrier

Base propre `5ee3d6b36a368d65765ac1115ec4394f2c4f89f3` sur la branche par défaut `main`. Ce commit intègre R06 via la PR #46 depuis `27f8059f313c993ae34cf662881740e5bf08b432`. Le diagnostic `8a6974e23aab14acbabcd82f21f2bfcd9c0498ce` et le handoff `c8a342aad9dd94befea1c3649d92d4008083d4d1` sont ancêtres de la base. Les prérequis sont intégrés via les PR #35 à #45. [R06 intégré](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/46) · [CI de main](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/48265436695) · [Diff R07](https://github.com/Djams0/Maquette_LokasyonPeyi/compare/dbb0ded7f2397f9c68e3dbb26ad63f63a8dfa645...correction-v32/r07-espace-proprietaire)

Pendant la revue, la [PR #47](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/47) a clôturé officiellement le suivi de R06 sur `dbb0ded7f2397f9c68e3dbb26ad63f63a8dfa645`. La branche de revue reprend cette clôture. Les deux bases ont les mêmes fichiers d’exécution et de test, ce qui conserve la base des captures et des mesures.

Les panneaux réunissent la zone de référence, main et R07. Les 44 vues de chaque arbre utilisent les mêmes états `audit-v1`, Chromium 141.0.7390.37, Playwright 1.56.1, Node 24.22.2, l’horloge du 21 novembre 2026 à 16 h UTC, `fr-FR`, `America/Guadeloupe`, un DPR et un zoom à 1, le thème clair et les animations réduites. Les vues font 390 × 844 ou 1440 × 960 après chargement des polices et des images utiles. Le tableau est mesuré sans défilement. Les vues complémentaires utilisent la même ancre ou le même élément défilé. Les planches et les grandes captures sont redimensionnées dans les panneaux. [Mesures](mesures.json) · [Résultats expurgés](execution.txt)

### OWN-01

Le panorama Grande Anse, Deshaies conserve son crédit Tournasol7 et sa licence CC BY 4.0. Le cartouche recouvre le bas du panorama en mobile et le côté gauche au bureau. Les deux champs sont visibles ensemble et le calcul simulé passe de 256 à 360 € pour 40 € sur neuf jours. Le visiteur passe par la connexion avec le retour exact. Le locataire accède au formulaire d’activation puis à la préparation de l’annonce. Le propriétaire actif rejoint son espace. Le bureau garde l’estimation directement disponible dans la première des trois cartes. [390 × 844](own-01-390.webp) · [1440 × 960](own-01-1440.webp)

### OWN-02

B-33 montre Noa, une Peugeot 208, cinq véhicules et un brouillon Renault Clio. `audit-o02` a un véhicule fictif 2.1, une demande `audit-LP-009` du 2 au 3 mars et un brouillon « Citadine de recette fictive » enregistré via le mock à l’étape 5. Les valeurs sont 1, 1 et 1. À 1440 px, la demande et l’aperçu du parc occupent la colonne principale, le brouillon et les accès secondaires le rail de droite. À 390 px, les liens ouvrent le suivi filtré puis l’étape Photos. [390 × 844](own-02-390.webp) · [1440 × 960](own-02-1440.webp) · [Zone B-42](own-02-b42.webp)

Boîtes à scroll nul en pixels CSS, dans l’ordre x, y, largeur, hauteur. Les trois points de test à l’intérieur de chaque action corrigée atteignent le lien. La barre basse commence à y = 779.

| Élément à 390 × 844 | Main | R07 |
| --- | --- | --- |
| Demandes à traiter | 16 / 239,89 / 173 / 89,95 | 16 / 183,88 / 114 / 105,97 |
| Véhicules | 201 / 239,89 / 173 / 89,95 | 138 / 183,88 / 114 / 105,97 |
| Brouillon | 16 / 341,84 / 173 / 89,95 | 260 / 183,88 / 114 / 105,97 |
| Examiner la demande | 40 / 675,75 / 197,83 / 48 | 32 / 425,80 / 326 / 48 |
| Reprendre le brouillon | 36 / 948,69 / 205,08 / 48 | 33 / 626,75 / 324 / 48 |

### OWN-03

Les filtres principaux restent visibles sur mobile. Les autres états sont dépliables au clavier. Au bureau, les filtres sont dépliés et le parc reprend la grille photo de B-34. Les liens de gestion et de calendrier restent distincts et conservent le filtre. Le parc `owner` comporte cinq véhicules, dont le Renault Twingo en revue. Les vues complémentaires montrent ce statut dans la liste puis seul sous `?status=pending`. Le retour de la gestion restaure exactement cette URL. `audit-o01` accède à une sortie utile depuis le vide. L’ordre réel de la fixture place le véhicule en revue après les annonces publiées. [390 × 844](own-03-390.webp) · [1440 × 960](own-03-1440.webp)

### OWN-04

B-35 illustre une Peugeot photographiée en intérieur. La Peugeot 208 `v1` conserve sa photo de démonstration de la citadine verte et son exemple d’état déclaré. L’annonce `audit-v02-1` utilise son illustration fictive et son état non renseigné. La photo, le statut, les liens d’ancre et les opérations restent propres au véhicule. Sur mobile, les rubriques de gestion sont regroupées sous l’image. La sous-navigation R01 demeure accessible dans une seule rangée défilable. Le compte tiers reçoit un refus générique et l’écriture croisée reçoit 403. [390 × 844](own-04-390.webp) · [1440 × 960](own-04-1440.webp)

### OWN-05

B-36 présente deux périodes en juin. Le mois de mars 2027 sur `audit-v02-1` contient une demande et quatre périodes liées à des locations. Sur mobile, le mois est sélectionnable et l’agenda présente ces périodes dans l’ordre avant le formulaire. Le formulaire nécessite un défilement dans ce scénario plus chargé. À 1440 px, les dates bloquées, occupées et demandées sont marquées dans la grille, et le formulaire est à droite. Les vues montrent le conflit 409, le blocage des 25 et 26 mars, puis le contrôle de libération. Les dates saisies survivent au conflit, la mutation replace le focus sur le titre du calendrier et l’agenda suit le mois choisi. [390 × 844](own-05-390.webp) · [1440 × 960](own-05-1440.webp)

### OWN-06

B-37 présente deux demandes. Dans la fixture, une demande à traiter ouvre `audit-LP-009` dans le suivi, avec le nom fictif du locataire, ses dates et son prix. La décision appartient au suivi et le retour reprend le filtre. Le filtre Retours est vidé après récupération via le mock, puis affiché avec sa sortie et l’actualisation. [390 × 844](own-06-390.webp) · [1440 × 960](own-06-1440.webp)

### OWN-07

La zone bureau de B-38 montre 256 € et un paiement illustratif. Le mock de `audit-o02` donne 155 € bruts simulés, cinq paiements à 31 €, un profil fictif et un net indéfini. Chaque ligne mène au suivi. Le total est recalculé en preuve sur les seuls paiements du compte. Le compte sans données conserve un état vide et le test vérifie qu’un montant manquant ne devient pas zéro. La liste bureau devient une colonne compacte sur mobile. [390 × 844](own-07-390.webp) · [1440 × 960](own-07-1440.webp)

### OWN-08

La zone mobile de B-38 montre un avis en modération. `review-demo` est publié, avec deux notes de 5/5 et un commentaire de la fixture. La réponse du propriétaire et son état après confirmation sont capturés. Un autre propriétaire obtient 403 pour l’écriture et conserve son écran vide. La version bureau transpose la carte sans changer ses actions. [390 × 844](own-08-390.webp) · [1440 × 960](own-08-1440.webp)

## Routes protégées

Le premier passage donne 22/24 captures visiteur et 10/12 captures connectées identiques au pixel près. Les 36 comparaisons DOM concordent. La variation de 95 921 pixels sur le catalogue visiteur à 1280 px correspond aux deux photos différées qui n’étaient pas encore peintes. Le témoin R07 au même code les affiche, avec un écart de 95 953 pixels face au premier passage candidat et de 247 pixels face à main. Les petites différences du premier passage sont de 16 à 54 pixels. [Mesures par paire](public.csv) · [Accueil](public-accueil.webp) · [Catalogue](public-catalogue.webp) · [Fiche](public-fiche.webp) · [Locataire](public-renter.webp) · [Propriétaire](public-owner.webp)

Le passage qui attend le décodage de toutes les images visibles donne 21/24 paires visiteur et 12/12 connectées identiques au pixel près, et 0 pixels différents sur le catalogue à 1280 px. Le capteur du handoff, exécuté sur les deux instances historiques successives puis vérifié avec `compare_v32.py`, donne 20/24 paires au pixel près et 24 relevés structurés concordants. [Zoom sur le chargement des photos](public-catalogue-medias.webp) · [Détail des écarts](execution.txt)

PUB-01 réussit 8/8 avant et après. Le contrôle distinct couvre le tiroir unique à 390 → 880 → 390 px, le budget et la boucle de focus. [Résultats](execution.txt)

## Verdict

GO technique local pour la revue des 16 cases. L’agenda de mars plus chargé que B-36 demande un défilement sur mobile pour atteindre les dates de blocage. Les essais de navigation et de saisie sont effectués dans Chromium. La restauration passe par le revert du lot. R08 suit après validation et intégration de R07.

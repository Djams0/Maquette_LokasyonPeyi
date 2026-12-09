# R06 · Assistance, dossiers, avis et reçu

Base propre `5fe750def47ae2888d0fa5ebf5332303d9c135bb` sur la branche par défaut `main`. Le diagnostic `8a6974e23aab14acbabcd82f21f2bfcd9c0498ce` et le handoff `c8a342aad9dd94befea1c3649d92d4008083d4d1` sont ancêtres de cette base. Les PR #35 à #44 précèdent R05, intégré par la PR #45 depuis `a7766a8dec308aeef40f22b338e8379c7fd761a2`. [R05 intégré](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/45) · [CI de la base](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/48258435749) · [Diff base → candidat](https://github.com/Djams0/Maquette_LokasyonPeyi/compare/5fe750def47ae2888d0fa5ebf5332303d9c135bb...27f8059f313c993ae34cf662881740e5bf08b432)

Les panneaux réunissent la zone pertinente de la planche, le site sur main et R06. Les 46 vues par passage utilisent Node 24.22.2, Playwright 1.56.1, Chromium 141.0.7390.37, deux arbres jetables, les mêmes états `audit-v1`, une horloge au 21 novembre 2026 à 16 h UTC, `fr-FR`, `America/Guadeloupe`, un DPR et un zoom à 1, le thème clair et les animations réduites. Les vues font 390 × 844 ou 1440 × 960 à scroll nul après chargement des polices et des images. Les planches et les grandes captures sont redimensionnées pour la lecture. [Mesures](mesures.json) · [Exécution expurgée](execution.txt)

### SUP-01

La FAQ reprend l’ordre des cinq questions de B-29, l’accordéon ouvert sur la première, le filtre et le contact sous la liste. « Voir les autres questions » garde les réponses complémentaires accessibles. La recherche les inclut aussi. « caution » puis un terme sans résultat sont capturés. Tab et Entrée ouvrent la réponse. Le contact dirige le visiteur vers la connexion avec `next=/assistance`, puis le locataire vers le formulaire. L’accueil continue d’utiliser ses mêmes questions et son même rendu. [390 × 844](sup-01-390.webp) · [1440 × 960](sup-01-1440.webp)

### SUP-02

B-28 à droite fixe l’ordre motif, location et récit. Le formulaire de `renter` part sans location et le libellé conserve le caractère fictif. L’aide rapide prend la colonne de droite sur ordinateur et suit le formulaire sur mobile. B-44 éclaire le retour depuis la connexion pour le visiteur. La saisie et le double clic donnent une seule création et ouvrent le dossier confirmé. [390 × 844](sup-02-390.webp) · [1440 × 960](sup-02-1440.webp)

### SUP-03

Depuis Mes dossiers, le formulaire offre un retour à la liste. Depuis le suivi de `r06-location`, il présélectionne la Peugeot 208 du 10 au 14 juin à 09 h Guadeloupe et revient à la location. Le premier écran reprend la zone formulaire de B-28. Le rattachement exige un participant. Le POST tiers rend 403, et l’interface masque l’option dont le compte ne dispose pas. Les échecs 422, les réponses perdues et le changement de session sont couverts. [390 × 844](sup-03-390.webp) · [1440 × 960](sup-03-1440.webp)

### SUP-04

La carte de B-30 place état, motif et date avant « Consulter le dossier ». Le mock fournit la date d’ouverture. Le vide de `newcomer` reprend la composition et la sortie utile de B-27. Le retour R01 rejoint le profil. Le cas d’un autre compte est absent de la liste. Sur ordinateur, les mêmes cartes s’inscrivent dans une colonne de lecture centrée. [390 × 844](sup-04-390.webp) · [1440 × 960](sup-04-1440.webp)

### SUP-05

B-28 à gauche impose l’état et le prochain geste avant les échanges. `case-demo` affiche « Pièces demandées », le motif communiqué et un échange fictif. « Votre demande » ouvre le résumé. La fiche de location, si elle existe, reste accessible dans ce résumé. L’aide occupe le rail à 1440 px et devient un lien après la composition à 390 px. Le participant `owner` lit l’échange. `audit-r02` reçoit le refus générique. La note interne est absente, l’envoi ajoute un seul message et replace le focus sur le titre des échanges. [390 × 844](sup-05-390.webp) · [1440 × 960](sup-05-1440.webp)

### SUP-06

B-30 prend pour exemple un avis en modération sur Peugeot 208. Les vues montrent l’avis publié de `renter` sur Peugeot 208, le compte vide et l’avis en modération d’`audit-r02` sur le véhicule fictif 2.1, puis la colonne de lecture extrapolée à 1440 px. Les tests couvrent aussi le refus, la reprise après erreur et la sélection des seuls avis rédigés par le compte. [390 × 844](sup-06-390.webp) · [1440 × 960](sup-06-1440.webp)

### SUP-07

`audit-o02` clôture `audit-LP-003` par l’API du mock et `audit-r02` accède au formulaire. Les radios natives reproduisent les deux rangées d’étoiles de B-31. Tab change de groupe, les flèches changent la note, et le nombre choisi est visible. Le test utilise 4/5 et 3/5 pour distinguer les groupes. Les captures reprennent 4/5 et 5/5, avec un commentaire et le véhicule de la fixture. La soumission conduit au suivi, l’accès suivant affiche « Avis déjà envoyé » et rejoint Mes avis. Un second POST reçoit 409 et le propriétaire ne dispose pas du formulaire. [390 × 844](sup-07-390.webp) · [1440 × 960](sup-07-1440.webp)

### SUP-08

Le reçu de B-31 illustre quatre jours et 128 € sur une Peugeot 208. Le mock affiche le véhicule fictif 2.1, du 23 au 24 mars 2027, un jour et 31 € fictifs sur `audit-LP-002`. Les deux participants accèdent aux mêmes dates et montants. Un tiers reçoit 403. Chromium produit une page A4 avec titre, période, total et mention « sans valeur comptable ». Le texte exporté et la vue d’impression ont été contrôlés. L’impression physique reste non exécutée, le rendu propre au pilote ou au matériel reste à vérifier. [390 × 844](sup-08-390.webp) · [1440 × 960](sup-08-1440.webp) · [Vue d’impression](impression.webp) · [PDF synthétique](recu-synthetique.pdf)

## Premier écran mobile

Les mesures ci-dessous donnent le bord supérieur et le bord inférieur du contrôle, en pixels CSS, à 390 × 844 et scroll nul. Les actions corrigées tiennent dans l’écran et les tests de pointage atteignent trois points dans chaque contrôle. Les mesures à 1440 × 960 et celles des champs sont jointes. [Données](mesures.json)

| Action | Avant, y haut → bas | R06, y haut → bas |
| --- | --- | --- |
| Contacter l’assistance depuis la FAQ | 1411 → 1459 | 741 → 785 |
| Ouvrir un dossier depuis le formulaire | 671 → 719 | 611 → 659 |
| Ouvrir un dossier depuis la liste | 537 → 585 | 453 → 501 |
| Ajouter une réponse au dossier | 945 → 993 | 752 → 800 |
| Envoyer pour modération | 679 → 727 | 566 → 614 |
| Imprimer ou enregistrer le reçu | 850 → 898 | 639 → 687 |

## Routes protégées

| Passage | Identiques au pixel près | Comparaison DOM |
| --- | --- | --- |
| Main → R06 visiteur | 21/24 | 24/24 identiques |
| Main → R06 connecté | 11/12 | 12/12 identiques |
| R06 → R06 témoin visiteur | 20/24 | 24/24 identiques |
| R06 → R06 témoin connecté | 10/12 | 12/12 identiques |

Les écarts main → R06 touchent uniquement le catalogue. Trois paires varient de 11 à 87 pixels, avec une amplitude maximale de 2 sur 255. La vue visiteur à 1440 px varie de 2 171 pixels au premier passage R06. Les écarts de plus de quatre unités par canal se concentrent sur le texte des sélecteurs natifs « Pertinence » et « Indifférent ». Le témoin au même code est identique pixel pour pixel à main sur cette vue. Les boîtes, le texte et les valeurs mesurées concordent. Les trois pages protégées sont représentées aux huit largeurs. Les sessions locataire et propriétaire sont appariées à 390 et 1440 px. [Mesures par paire](public.csv) · [Détail du témoin 1440](public-catalogue-temoin.webp) · [Accueil](public-accueil.webp) · [Catalogue](public-catalogue.webp) · [Fiche](public-fiche.webp) · [Locataire](public-renter.webp) · [Propriétaire](public-owner.webp)

PUB-01 réussit 8/8 sur chaque arbre. Le rejeu teste séparément le tiroir unique à 390 → 880 → 390 px, la valeur budget et le focus. [Résultats](execution.txt)

Le capteur du handoff, rejoué sur les deux instances historiques successives et vérifié par `compare_v32.py`, donne 23/24 paires identiques au pixel près. Le catalogue à 1024 px varie de 87 pixels. Les 24 relevés structurés concordent.

## Verdict

GO technique local pour la revue des 16 cases. La [PR #46](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/46) a ensuite été intégrée dans `main` le 9 décembre 2026 ([`5ee3d6b`](https://github.com/Djams0/Maquette_LokasyonPeyi/commit/5ee3d6b36a368d65765ac1115ec4394f2c4f89f3)). La [CI du candidat](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/48263949803) et la [CI de main après fusion](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/48265436695) sont vertes. L’impression physique reste hors essai. La restauration passe par le revert du lot.

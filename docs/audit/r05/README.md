# R05 · Messagerie et notifications

Base `origin/main` `ebc283d03df1bf58e8ff9bdfb697004045b5cafc`. R04 est intégré à cette base depuis `5dbaa5db9c44686f5bfd792ef01658be7fceb6d0`. La base descend du diagnostic `8a6974e23aab14acbabcd82f21f2bfcd9c0498ce` et du handoff `c8a342aad9dd94befea1c3649d92d4008083d4d1`. Les lots antérieurs sont intégrés via les PR #35 à #44. [Fusion R04](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/44) · [CI de la base](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/47656391151) · [Diff R05](https://github.com/Djams0/Maquette_LokasyonPeyi/compare/ebc283d03df1bf58e8ff9bdfb697004045b5cafc...correction-v32/r05-messagerie-notifications)

Les panneaux mettent côte à côte une zone de la planche, le site sur `main` avant correction, puis le site sur R05. Les deux passages utilisent Node 24.22.2, Playwright 1.56.1, Chromium 141.0.7390.37, des instances jetables `audit-v1`, une horloge au 21 novembre 2026 à 16 h UTC, `fr-FR`, `America/Guadeloupe`, un DPR et un zoom à 1, le thème clair et les animations réduites. Les vignettes du rapport sont redimensionnées. Les mesures proviennent des captures originales à 390 × 844 et 1440 × 960 après chargement des polices et des images. Défilement à zéro pour les états nominaux, position indiquée dans les mesures pour la saisie et la reprise. [Mesures et états](mesures-communication.json) · [Résultats expurgés](execution.txt)

Les changements portent sur les vues de messagerie, la vue privée de notifications et leurs styles. Le header R01, les contrats API et les permissions suivent les composants et transitions existants.

### MSG-01

| État | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| Boîte filtrée, deux fils, zone liste B-25 | [Comparatif](boite-390.webp) | [Comparatif](boite-1440.webp) |
| Boîte vide, zone messagerie B-27 | [Comparatif](vide-390.webp) | [Comparatif](vide-1440.webp) |
| Filtre sans résultat, zone recherche B-25 | [Comparatif](filtre-vide-390.webp) | [Comparatif](filtre-vide-1440.webp) |

B-25 donne la liste à largeur mobile. À 1440 px, la composition reprend les deux panneaux de B-24 et le filtre et les lignes de B-25. La planche illustre trois fils. La fixture en contient deux, v1 Peugeot 208 avec la photo approuvée et v3 Renault Clio avec son illustration, ainsi que leurs propres noms, aperçus et heures. La sélection, le retour au filtre exact `q=remise` et le retour depuis un fil après changement de compte sont vérifiés sur les deux largeurs. [Assertions navigateur](execution.txt)

### MSG-02

| État | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| Fil de trois messages, contexte et réponse B-24 | [Comparatif](court-390.webp) | [Comparatif](court-1440.webp) |
| Fil de 14 messages, saisie et bascule de compte | [Comparatif](long-clavier-390.webp) | [Comparatif](long-clavier-1440.webp) |
| Envoi, refus et accès à la reprise | [Comparatif](envois-390.webp) | [Comparatif](envois-1440.webp) |
| Résultat inconnu, zone de reprise B-25 | [Comparatif](incertain-390.webp) | [Comparatif](incertain-1440.webp) |

B-24 illustre un autre trajet. Le modèle, la photo, les noms et les dates ici sont ceux de la réservation v1. Les heures restent dans les bulles avec leur auteur. La composition conserve le libellé Envoyer et le rappel sur les données personnelles. Le lien fiche apparaît sous la composition sur mobile et dans le bandeau de contexte sur ordinateur. Le comparatif B-25 associe l’alerte et son bouton réel. Le scénario mobile d’erreur peut demander un défilement pour relire l’alerte et atteindre la composition. Les vues de détail montrent cette position.

| Largeur et position | Saisie, x/y/l/h en px | Envoyer, x/y/l/h en px |
| --- | --- | --- |
| 390 × 844 avant, scroll 0 | 33 / 748,47 / 324 / 96 | 234,56 / 924,52 / 122,44 / 48 |
| 390 × 844 corrigé, scroll 0 | 33 / 583 / 221,56 / 72 | 262,56 / 607 / 94,44 / 48 |
| 1440 × 960 corrigé, scroll 0 | 513 / 748,88 / 627,56 / 72 | 1148,56 / 772,88 / 122,44 / 48 |

Trois points testés dans chacun des deux contrôles corrigés atteignent l’élément. À 390 px, les deux boîtes se terminent à y = 655. Le fil de 14 messages conserve un historique indépendant de 300 px de haut sur 1 412 px de contenu. Tab et les frappes émulées atteignent la saisie et Envoyer. Le défilement de l’historique, le brouillon, le retour filtré, l’isolation des comptes et la reprise avant et après écriture sont couverts. À 390 × 540, après un défilement de 184 px, la saisie a le focus et les contrôles se terminent à y = 306. Le recouvrement par le clavier virtuel sur appareil reste à vérifier si la revue l’exige. [Mesures, points et focus](mesures-communication.json) · [Vue réduite](composition-540.webp)

### MSG-03

| État | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| Liste avec éléments lus et non lus, zone bureau B-26 | [Comparatif](notifications-390.webp) | [Comparatif](notifications-1440.webp) |
| « Vous êtes à jour », zone mobile B-26 | [Comparatif](notifications-vide-390.webp) | [Comparatif](notifications-vide-1440.webp) |
| Échec de marquage puis reprise, liste entièrement lue | [Comparatif](notifications-reprise-390.webp) | [Comparatif](notifications-reprise-1440.webp) |

Les seize avis d’`audit-r02` et leurs destinations viennent de la fixture. Le comparatif mobile reprend les lignes, l’état et le retour au profil de la zone liste de B-26. Le vide de `newcomer` reprend la zone mobile, interprétée sur ordinateur dans la colonne de contenu. Le marquage échoue en laissant les avis non lus puis réussit à la reprise. Le passage par un avis garde sa destination et la liste lue reste consultable après rafraîchissement. [Assertions navigateur](execution.txt)

## Routes protégées

| Série | Paires au pixel près | Mesures DOM identiques | Preuve |
| --- | --- | --- | --- |
| Visiteur, main → R05 | 21/24 | 24/24 | [Accueil](public-accueil.webp) · [Catalogue](public-catalogue.webp) · [Fiche](public-fiche.webp) |
| Comptes connectés, main → R05 | 12/12 | 12/12 | [Locataire](public-renter.webp) · [Propriétaire](public-owner.webp) |
| Visiteur, R05 → témoin R05 | 23/24 | 24/24 | [Deltas et boîtes](public.csv) |
| Comptes connectés, R05 → témoin R05 | 11/12 | 12/12 | [Deltas et boîtes](public.csv) |

Les écarts main → R05 sont de 36 pixels sur le catalogue à 1024 px, 104 sur le catalogue à 1440 px et 39 sur la fiche à 375 px. L’écart par canal atteint au plus 3 sur 255. Le catalogue à 1440 px varie aussi entre deux captures de R05, ainsi que le catalogue propriétaire à 390 px, avec des écarts de 16 et 54 pixels. La fiche à 375 px est identique au rejeu du candidat. Les mesures et le diff ne signalent aucun changement de structure dans ces zones. [Détails des 72 paires](public.csv)

PUB-01 a réussi 8/8 sur chaque arbre avec les mêmes commandes. Les assertions portant sur les commandes, les filtres et le retour de la fiche ont été rejouées indépendamment de la comparaison d’images. [Résultats](execution.txt)

## Verdict

GO technique local pour la revue des six cases MSG. L’écart restant à arbitrer est la couverture du clavier virtuel sur appareil. La largeur réduite et le clavier émulé couvrent la composition et le défilement dans Chromium. La restauration passe par le revert du lot. R06 suit uniquement après validation et intégration de R05.

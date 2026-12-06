# R03 · Preuves de recette

Base `d70892754a3f67be13be8a9e0ffe723411a25e8a`. Le jalon `8a6974e23aab14acbabcd82f21f2bfcd9c0498ce` est le premier parent de la fusion du handoff, dont la tête est `c8a342aad9dd94befea1c3649d92d4008083d4d1`. Depuis ce jalon, `main` intègre le handoff, R01 et ses correctifs, puis R02. [Handoff #36](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/36) · [R01 #37](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/37) · [PUB-01 #38](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/38) · [CI #39](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/39) · [Clôture R01 #40](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/40) · [Caution #41](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/41) · [R02 #42](https://github.com/Djams0/Maquette_LokasyonPeyi/pull/42) · [CI de la base](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/47065797764).

Les changements runtime portent sur le rendu des quatre routes et le jalon courant affiché. La variante interne R01 et les données de session, transitions, contrats API, permissions et surfaces publiques suivent la base. Pour revenir au rendu de base, rétablir les changements runtime R03 par revert sur la branche concernée. [Diff Git](https://github.com/Djams0/Maquette_LokasyonPeyi/compare/d70892754a3f67be13be8a9e0ffe723411a25e8a...correction-v32/r03-locations-suivi-paiement) · [Matrice](../../../LOKASYON_PEYI_DESIGN_HANDOFF/08_VALIDATION/CORRECTION_V32.csv).

Les captures ont été faites avec Node 24.22.2, Playwright 1.56.1, Chromium 141.0.7390.37 sous Windows, échelle et DPR à 1, `fr-FR`, `America/Guadeloupe`, mouvement réduit, couleurs claires et horloge navigateur fixée au 21 novembre 2026 à 16 h UTC. L’avant provient de la base avant modification. Les captures internes chargent la même fixture audit-v1 en mémoire. Le parcours de demande part de la fiche v1 datée. Les captures de premier écran sont prises à scroll nul après chargement des polices et décodage des images. Les planches et les captures desktop sont réduites dans les comparatifs. [Boîtes DOM et liens](mesures-locations.json) · [Essais au clavier à 390 px](clavier-390.webp) · [Résultats des commandes](execution.txt).

### LOC-01

| État | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| `audit-r02` · À venir | [B-16, avant et après](locations-390.webp) | [B-16, avant et après](locations-1440.webp) |
| `newcomer` · Vide | [B-27, avant et après](vide-390.webp) | [B-27, extrapolation bureau](vide-1440.webp) |

Dans « À venir », le paiement passe en tête quand le locataire dispose de cette action et d’un montant exploitable. Viennent ensuite les demandes qui attendent la décision du propriétaire, puis les autres cartes. À priorité égale, le départ le plus proche vient en premier, puis la référence de location départage une égalité. Les onglets « En cours » et « Historique » gardent leur ordre existant. Le test inverse la réponse, repousse les dates de l’offre à payer, ajoute une égalité de date et vérifie le cas d’un montant absent.

Le résultat de la fixture est `audit-LP-007`, `audit-LP-009`, `audit-LP-006`. À 390 px, les boîtes mesurées sont action avant x ≈ 33, y ≈ 1115, 324 × 48 px. Action après x ≈ 33, y ≈ 507, 324 × 48 px. Barre basse x 0, y 779, 390 × 65 px. L’action s’achève à y ≈ 555, avec trois points de contact vérifiés sans recouvrement. Tab depuis « Historique » atteint directement le paiement. Le scénario vide conserve l’onglet et une destination vers le catalogue.

B-16 illustre trois modèles et des dates/prix différents. audit-v1 renvoie le véhicule fictif 2.1 aux trois dates de mars, à 31 € par carte. Les illustrations du mock restent associées à ce véhicule. Le libellé précis du statut et les deux horodatages occupent davantage d’espace que la planche.

### LOC-02

| 390 × 844 | 1440 × 960 |
| --- | --- |
| [B-17, avant et après](demande-390.webp) · [Défilement jusqu’à l’envoi](demande-390-defilement.webp) | [B-17, avant et après](demande-1440.webp) |

Peugeot 208 v1, Le Gosier, du 10 au 14 juin 2027 à 09 h en Guadeloupe. L’estimation est de 128 € à 32 € par jour, avec la photo approuvée de v1. Le retour depuis le formulaire reprend le véhicule, la période et les critères de fiche. La commune est dans l’estimation sur mobile et dans un avis séparé à 1440 px. La période modifiable précède l’estimation et le consentement, et les conditions du calcul restent sous « Annonce et règles du véhicule ». L’envoi mobile apparaît après un défilement d’environ 162 px pour voir la cible entière. Ce geste supplémentaire par rapport à B-17 est visible dans le comparatif de défilement. En bureau, l’action est entière à scroll nul.

Les tests vérifient l’annulation de la modification de période, la conservation du brouillon, l’inéligibilité, le tarif absent, le conflit et sa correction. Double validation ou réponse perdue réutilisent la même clé et aboutissent à une seule demande reçue.

### LOC-03

| Situation | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| Locataire · `audit-LP-006` confirmée, caution à contrôler | [B-18, avant et après](confirme-390.webp) | [B-18, avant et après](confirme-1440.webp) |
| Propriétaire · `audit-LP-004` retour déclaré | [B-18, avant et après](retour-390.webp) | [B-18, avant et après](retour-1440.webp) |

B-18 montre le locataire sur ordinateur et le propriétaire sur mobile. Les deux états ont été rejoués aux deux largeurs en utilisant à chaque fois le cadre de la planche correspondant à leur rôle. La carte d’action sépare contrôle de caution et récupération des clés. Les contrôles de départ sont dans « Avant la remise », dans le rail après le véhicule. Le rendez-vous vient du mock, avec « Lieu de remise non renseigné » si le champ manque après confirmation. L’accès aux messages et à l’aide reste dans le rail sous les informations métier.

Pour le locataire confirmé, « Paiement et confirmation » est réalisé et « Remise du véhicule » est le jalon courant. Pour le retour déclaré, « Retour déclaré » est réalisé et « Récupération vérifiée » est courant en attendant le geste du propriétaire. La dernière étape réalisée reste visible. Les précédentes se déplient au clavier sur mobile. Les tests contrôlent la garde tiers, les issues refusée et retirée, les prérequis, la récupération et la clôture. [B-19 et progression](progression-b19.webp).

### LOC-04

| Situation | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| `audit-LP-007` · Acceptée | [B-20, avant et après](accepte-390.webp) | [B-20, avant et après](accepte-1440.webp) |
| `audit-LP-007` · Refus simulé | [B-20, avant et après](refuse-390.webp) | [B-20, avant et après](refuse-1440.webp) |

B-20 montre l’acceptation sur ordinateur et le refus sur mobile. Les deux états ont été rejoués aux deux largeurs. Le même montant de la fixture, 31 €, et le même véhicule fictif 2.1 servent aux quatre scènes. L’avis de résultat précède le sélecteur. Le refus reste annoncé et rend le focus au titre de l’avis. La demande reste `awaiting_payment` et la caution `not_started`. Après récupération, le paiement réussi confirme la location une fois. Le rail affiche période, prix et caution séparément. Le test vérifie la réservation après contrôle de la caution, la réponse perdue et le conflit de version.

## Routes publiques

Captures historiques jetables de `/`, `/search` et `/vehicle/v3`, dans les huit viewports du protocole pour le visiteur. Les deux rôles connectés sont comparés à 390 et 1440 px. Les mesures de texte et de géométrie ont été relevées à l’échelle réelle. La comparaison pixel porte sur les PNG d’origine. [Accueil](public-accueil.webp) · [Catalogue](public-catalogue.webp) · [Fiche](public-fiche.webp) · [Locataire](public-renter.webp) · [Propriétaire](public-owner.webp) · [Mesures](public.csv).

| Comparaison | Visiteur, pixels identiques | Connectés, pixels identiques | Écarts sur les mesures DOM |
| --- | --- | --- | --- |
| main → R03 | 21/24 | 9/12 | 0/36 |
| R03 → même code, nouvelle instance | 19/24 | 10/12 | 0/36 |

Les écarts visiteur entre main et R03 touchent 87 et 49 pixels du catalogue à 1024 et 1280 px, puis 21 pixels de la fiche à 1280 px. L’écart maximal par canal est de 2/255. La fiche à 1280 px et la fiche propriétaire à 390 px varient aussi à code identique, chacune avec le même nombre de pixels et la même boîte. Des variations comparables touchent le catalogue. Les boîtes, titres et textes relevés concordent. La cause exacte des variations de rendu reste indéterminée.

PUB-01 passe 8/8 sur la base et 8/8 sur R03. Le test vérifie le tiroir unique, la boucle clavier et le brouillon de budget au changement de largeur.

## Verdict

GO technique pour revue selon les résultats locaux. À valider en revue, le défilement utile de LOC-02 sur mobile et la densité due aux informations métier conservées. Les comparatifs utilisent Chromium et les deux largeurs prévues. La revue peut s’appuyer sur ces mesures et les résultats CI de la PR. R04 suit après intégration du GO.

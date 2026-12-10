# R09 · Recette visuelle et fonctionnelle finale

**NO-GO de clôture.** PRG‑03 à 390 × 844 reste ouverte. L’action de demande est sous le premier écran sur la base et dans le rejeu de la fiche v3 datée. Les tests de protection établissent la stabilité du rendu et des parcours de retour. La décision sur le placement de l’action relève d’une revue ciblée de la fiche protégée.

Base et rendu intégré `81ebd8834399e5206ca1fa4b3f4953a9f447d6d0`, fusion de la PR R08 #49. Le jalon `8a6974e23aab14acbabcd82f21f2bfcd9c0498ce` est ancêtre de la base, qui contient 39 commits supplémentaires. Le handoff `c8a342aad9dd94befea1c3649d92d4008083d4d1` et les fusions transitives R01 à R08 sont présents. Le lot final livre la recette et les preuves. Les captures candidat utilisent le même code applicatif que la base. [Diff R09](https://github.com/Djams0/Maquette_LokasyonPeyi/compare/81ebd8834399e5206ca1fa4b3f4953a9f447d6d0...correction-v32/r09-recette-finale) · [CI de la base](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/48385307430) · [Suivi](../../../LOKASYON_PEYI_DESIGN_HANDOFF/09_IMPLEMENTATION/PROGRESS_TRACKER.md)

Les panneaux sont capturés à **390 × 844** et **1440 × 960 CSS** avec Chromium 141.0.7390.37, Playwright 1.56.1, DPR 1, zoom nominal 100 %, fr-FR, fuseau Guadeloupe et horloge au 21 novembre 2026 à 12 h. Les scénarios opérationnels utilisent audit-v1. Le jeu historique est réservé aux pages publiques et à l’essai de l’atelier sans fixture. Les paires utilisent les mêmes comptes, états, positions ou repères de défilement, tailles et conditions de rendu. Les deux tailles sont des dimensions de recette pour les références illustrées à une seule largeur. [80 lignes de la matrice](../../../LOKASYON_PEYI_DESIGN_HANDOFF/08_VALIDATION/CORRECTION_V32.csv) · [Relecture des 66 lignes précédentes](RELECTURE.md) · [Exécution expurgée](execution.txt)

Les **178 comparaisons** de rejeu des lots précédents couvrent leurs 66 lignes. **151** paires sont identiques au pixel près. Dix-huit écarts concernent le contenu sous le header R01, modifié par les lots suivants. Sur 66 vues de header, le nombre de capsules, leurs boîtes, la variante, le logo et l’absence de bandeau sont identiques à la recette R01. Quatre petites zones sur les vues après écriture R06 correspondent à des heures de réponse ou de modération générées par le serveur. Les cinq autres écarts comptent de 5 à 75 pixels, avec une amplitude de 1 à 5 niveaux. [Mesures de capsule](capsule-dom.csv) · [Deltas détaillés](relecture-captures.csv)

## OUT-01

Le menu ouvre Démo sur les deux largeurs. Le pied de l’accueil ouvre la même route une fois le locataire sélectionné. Une panne simulée du catalogue permet de revenir à Démo par le menu, efface le mode réseau et laisse rouvrir le catalogue avec le profil courant. B p. 10 et B‑44 décrivent la destination et le rôle. La comparaison porte sur ces zones et sur les commandes de démonstration. [390 × 844](out-01-390.webp) · [1440 × 960](out-01-1440.webp)

## OUT-02

Audit-v1 affiche les profils fictifs et maintient le filtrage locataire puis la sélection d’audit-r02. Une instance seed distincte affiche l’absence de fixture audit et propose les profils historiques. Le lien Retour à Démo & comptes est présent dans la navigation de contexte et rejoint `/demo` dans les deux démarrages. La fidélité porte sur la navigation B‑44 et la destination de B p. 10, qui ne donnent pas de maquette détaillée pour l’atelier. [390 × 844](out-02-390.webp) · [1440 × 960](out-02-1440.webp)

## OUT-03

Le menu ouvre les composants et la navigation de contexte ramène à Explorer. Les couleurs, les actions et les surfaces sont comparées à B‑11/12. L’exemple de période passe par une erreur annoncée, garde les dates, puis confirme la reprise. Le dialogue de retrait s’ouvre avec un nom accessible. Tab traverse les commandes et Échap restitue le focus au bouton de départ. Le retrait reste un exemple local. [390 × 844](out-03-390.webp) · [1440 × 960](out-03-1440.webp)

## TRV-01

La campagne injecte attente et panne avant relecture, puis réessaie réellement aux deux largeurs. La messagerie annonce son attente et propose Actualiser. La page propriétaire annonce son chargement, puis la récupération utilise Réessayer. Les états vides des locations et messages reprennent les zones de B‑27. La liste de dossiers et les notifications ont leur vide contextualisé. Le dossier tiers affiche un refus générique sans le résumé. `/hors-parcours` affiche le 404 et ses sorties. Le compte suspendu est refusé par les parcours de session en test. [390 × 844](trv-01-390.webp) · [1440 × 960](trv-01-1440.webp)

| Famille | Attente, panne et reprise à 390 × 844 | À 1440 × 960 |
| --- | --- | --- |
| Compte et documents | [Captures](etats-compte-390.webp) | [Captures](etats-compte-1440.webp) |
| Locations | [Captures](etats-locations-390.webp) | [Captures](etats-locations-1440.webp) |
| Constats | [Captures](etats-constat-390.webp) | [Captures](etats-constat-1440.webp) |
| Messagerie | [Captures](etats-messages-390.webp) | [Captures](etats-messages-1440.webp) |
| Assistance | [Captures](etats-assistance-390.webp) | [Captures](etats-assistance-1440.webp) |
| Espace propriétaire | [Captures](etats-proprietaire-390.webp) | [Captures](etats-proprietaire-1440.webp) |
| Publication | [Captures](etats-publication-390.webp) | [Captures](etats-publication-1440.webp) |

Le retour navigateur natif affiche le nouveau compte. Chromium n’a pas restauré le document depuis le bfcache dans cet essai. Un `pageshow.persisted` injecté exerce à 390 et 1440 px le gel du contenu privé et la relecture avec le compte courant. Les mesures distinguent ces deux essais. Le clavier de poste, l’arbre accessible du dialogue, les couleurs forcées, le contraste accru, la réduction des animations et le texte à 200 % à 320 px sont exercés sous Chromium. [Captures des assistances](assistances.webp) · [Résultats et focus](assistances.json) · [Boîtes au premier écran et au repère](outils-dom.csv)

Le lecteur d’écran vocal reste à essayer pour l’ordre réel des annonces. Le clavier logiciel sur téléphone et les appareils physiques restent à essayer pour la hauteur disponible et le placement de l’action pendant la saisie. L’essai du zoom natif s’est arrêté avant le chargement de la page dans Chromium complet. Le reflow à 320 px et le texte à 200 % sont couverts. Chromium couvre le PDF de reçu, avec une réserve sur les marges et la sortie papier d’une imprimante réelle. Ces réserves restent ouvertes à la décision humaine.

## Protection publique

Le rendu d’exécution historique de `main` est la référence de protection. B p. 3 présente l’accueil à 1440 px, le catalogue en carte à 390 px avec dates et budget et la fiche Peugeot 208 v1. Les captures mesurées du protocole prennent l’accueil, le catalogue nominal et la fiche v3 du seed. Les panneaux rapprochent les zones homologues. Les résultats d’interaction conservent leurs propres préconditions.

### PRG-01

Capsule, moteur, crédits et destinations comparés sur les huit tailles. Le locataire et le propriétaire sont rejoués à 390 et 1440 px. [Accueil et diffs](prg-01.webp) · [PNG et diffs](prg-01-png.zip) · [Locataire](public-renter.webp) · [Propriétaire](public-owner.webp)

### PRG-02

Huit paires pour les dispositions du catalogue. Le test PUB‑01 conserve le raccourci de filtres, la boucle clavier et le budget au passage 390 → 880 → 390. Son résultat est compté séparément. [Catalogue et diffs](prg-02.webp) · [PNG et diffs](prg-02-png.zip) · [Résultats](execution.txt)

### PRG-03

Huit paires sur la fiche v3. Les gestes partent du catalogue daté, reconstituent son URL exacte, ferment la galerie à Échap avec retour de focus et reprennent la demande datée après connexion. Aucune demande automatique n’est créée. [Fiche et diffs](prg-03.webp) · [PNG et diffs](prg-03-png.zip) · [Parcours à 390 px](public-gestes-390.webp) · [Parcours à 1440 px](public-gestes-1440.webp)

À défilement nul, « Demander la location » occupe **x = 35,72, y = 1 483,27, largeur = 318,55, hauteur = 48 px** à 390 × 844. À 1440 × 960, sa boîte est **x = 1 016, y = 654,83, largeur = 283, hauteur = 48 px**, entièrement visible et atteignable dans le contrôle de recouvrement. Les valeurs sont identiques avant et après. PRG‑03 reste partielle pour la fidélité mobile et conforme pour le retour, le parcours et la protection du comportement existant. La clôture attend une décision de revue ciblée sur la visibilité de l’action. [Mesures](public-gestes.json)

La comparaison officielle utilise `capture_extension.mjs protected` et `compare_v32.py` sur deux instances historiques jetables successives. **22/24** paires sont identiques au pixel près. Les écarts de **49 et 54 pixels** concernent le catalogue. Le relevé complémentaire avec décodage des médias visibles donne **19/24** visiteur et **9/12** connecté au pixel près. Le témoin candidat contre lui-même donne **17/24** et **9/12**. Les relevés DOM sont identiques pour les 24 paires officielles et les 72 paires du protocole complémentaire. Les variations raster atteignent quatre niveaux sur 255 dans le complément. Les parcours restent stables. **PUB‑01 passe 8/8 avant et 8/8 après.** [24 paires officielles](public-outil.csv) · [Paires, contrôles connectés et témoin](public.csv)

## Vérification des scénarios B‑46

| Parcours | Résultat et preuve |
| --- | --- |
| Visiteur interrompu par la connexion | Véhicule et période repris. [ACC-01](RELECTURE.md#acc-01) · [PRG-03](#prg-03) |
| Nouveau locataire avec pièces incomplètes | Statut, action, motif et version vérifiés. [ACC-04](RELECTURE.md#acc-04) |
| Demande en attente | Le statut et l’acteur attendu correspondent à la fixture. [LOC-01](RELECTURE.md#loc-01) · [LOC-03](RELECTURE.md#loc-03) |
| Paiement simulé refusé | Reprise après refus depuis le même état, caution distincte. [LOC-04](RELECTURE.md#loc-04) |
| Récupération du véhicule | Contrôle caution puis constat et remise dans le parcours de réservation. [CON-01](RELECTURE.md#con-01) · [Résultats](execution.txt) |
| Constat de retour | Vues, km, confirmation, remplacement et verrouillage en lecture. [CON-01](RELECTURE.md#con-01) · [CON-02](RELECTURE.md#con-02) |
| Conversation propriétaire | Fil court et long, véhicule, envoi et retour filtré. [MSG-01](RELECTURE.md#msg-01) · [MSG-02](RELECTURE.md#msg-02) |
| Demande reçue par le propriétaire | Filtre et lien vers la décision, rôle vérifié. [OWN-06](RELECTURE.md#own-06) |
| Annonce envoyée par le propriétaire | État en revue et trois pièces fictives, avec une seule annonce. [WIZ-02](RELECTURE.md#wiz-02) |
| Reprise d’un brouillon | Dernier groupe, divergence et choix de reprise avant écriture. [WIZ-01](RELECTURE.md#wiz-01) · [WIZ-02](RELECTURE.md#wiz-02) |
| Ouverture d’un dossier | Motif, contexte de location, retour au dossier et refus tiers. [SUP-03](RELECTURE.md#sup-03) · [SUP-05](RELECTURE.md#sup-05) |
| Réseau indisponible | Reprise par famille et via les outils, envois rejoués sans doublon dans la suite. [TRV-01](#trv-01) · [Résultats](execution.txt) |

## Grille B‑47 et décision

Les critères sont notés sur les preuves de l’intégration. La validation humaine porte sur les différences de composition relevées et les réserves d’usage.

| Axe | Points | Justification |
| --- | --- | --- |
| Cohérence V3.2 | 15/15 | Marque, capsule, tokens et surfaces comparés sur les familles. |
| Hiérarchie visuelle | 6/12 | Actions et états évalués dans les scènes nominales et de reprise. Le geste de demande n’est pas au premier écran sur v3 à 390 × 844. |
| Qualité des compositions | 10/10 | Comparatifs homologues et écarts de fixture signalés par lot. |
| Compréhension des parcours | 12/12 | Les douze parcours B‑46 ont une preuve et un résultat de fonctionnement. |
| Navigation | 9/9 | Geste clavier, retour et destinations recettés par rôle. |
| Densité et lisibilité | 8/8 | Densité revue aux deux tailles, gestes mesurés dans les états concernés. |
| Interactions et reprise | 9/9 | Attente, panne, refus, session, vérification et reprises observés. |
| Responsive | 10/10 | Huit tailles publiques et reflow des pages opérationnelles. |
| Accessibilité | 5/10 | Contrôles automatisés et assistances Chromium. Écoute vocale et appareil physique à compléter. |
| Faisabilité | 5/5 | Les flux existants sont couverts par les fixtures. Les évolutions B‑48 restent au backlog. |
| **Total technique** | **89/100** | PRG‑03 mobile reste ouverte. |

Le verdict opérationnel et les limites sont repris dans la PR. La décision humaine porte sur l’écart de la fiche v3 et les séances d’accessibilité restantes. En cas de retour arrière du lot final, rétablir les commits de recette et des preuves en préservant les lots intégrés. [B‑43 à B‑48](../../../LOKASYON_PEYI_DESIGN_HANDOFF/00_SOURCE_OF_TRUTH/Lokasyon_Peyi_Direction_UXUI_V3.2_Extension_Espaces_Client.pdf#page=43)

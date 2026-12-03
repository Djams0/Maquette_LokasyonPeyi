# R02 · Preuves de recette

Base distante `72354338a2e0a503ef8a67c2f8388214f0fa72a4`. R02 avant correction `864aece412540a8e05e922f1f37c569a08e1e219`, trois commits devant la base et aucun commit manquant. Les captures « R02 corrigé » correspondent au code de cette branche. [Diff depuis le candidat relu](https://github.com/Djams0/Maquette_LokasyonPeyi/compare/864aece412540a8e05e922f1f37c569a08e1e219...correction-v32/r02-compte) · [Matrice ACC-01 à ACC-04](../../../LOKASYON_PEYI_DESIGN_HANDOFF/08_VALIDATION/CORRECTION_V32.csv).

## Comparatifs

Les panneaux présentent l’extrait de la planche, le candidat relu et le rendu corrigé. Les captures de premier écran sont prises à scroll nul. Les dimensions indiquées sont celles du navigateur. Les planches sont des extraits de composition et les captures à 1440 px sont réduites pour la lecture côte à côte. Les contrôles pixel utilisent les PNG originaux. B-14 montre des vues mobiles. Pour l’inscription à 1440 px, B-13 fournit l’enveloppe à deux panneaux. Pour les documents, B-14 sert de référence pour l’ordre des informations et B-43 guide le gabarit à 1440 px.

Windows, Node 24.22.2, Playwright 1.56.1, Chromium 141.0.7390.37, DPR 1, `fr-FR`, `America/Guadeloupe`, couleurs claires, mouvement réduit et horloge navigateur fixée au 21 novembre 2026 à 16 h UTC. Une instance jetable par passage s’appuie sur la fixture audit-v1 pour le compte et sur la graine historique pour la découverte. Les captures et mesures ne contiennent que des données fictives.

[Boîtes et textes mesurés](mesures-compte.json) · [Mesures pixel et capsule](compte-pixels.csv) · [Parcours appariés à 320, 390 et 1440 px](parcours-apparies.json) · [Résultats des commandes et des suites](execution.txt).

### ACC-01

| 390 × 844 | 1440 × 960 |
| --- | --- |
| [B-13, avant et après](acc-01-390.webp) | [B-13, avant et après](acc-01-1440.webp) |

Sur mobile, le sélecteur et l’action précèdent le lien d’exploration, et le panneau photo est masqué. À 1440 px, Deshaies est à droite avec le cartouche et le crédit. Le retour « Retour à Explorer » vient du shell R01 et la notice utilise son icône bouclier. La reprise depuis la fiche v1 datée retrouve les dates du 10 au 14 juin 2027 sans écriture de demande. La suite navigateur couvre aussi l’aller-retour depuis v3 et le rejet d’une destination externe.

### ACC-02

| 390 × 844 | 1440 × 960 |
| --- | --- |
| [B-14, avant et après](acc-02-390.webp) | [Gabarit B-13, avant et après](acc-02-1440.webp) |

Le formulaire mobile suit l’ordre avis, prénom, consentement et action. Les modes restent dans l’ordre Connexion puis Inscription, avec l’inscription active. Les champs vide et trop court et le consentement absent rendent le focus au contrôle concerné. Sur refus API, le message reçoit le focus, le prénom et le consentement sont conservés. Une réponse perdue impose de vérifier le compte avant une nouvelle création. Ces gestes d’inscription ont été joués à 390 px. À 1440 px, la preuve porte sur la composition et la proximité du consentement avec le formulaire.

### ACC-03

| Persona | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| `renter` | [B-15, avant et après](acc-03-renter-390.webp) · [Page complète](acc-03-renter-390-page.webp) | [B-15, avant et après](acc-03-renter-1440.webp) |
| `owner` | [B-15, avant et après](acc-03-owner-390.webp) · [Page complète](acc-03-owner-390-page.webp) | [B-15, avant et après](acc-03-owner-1440.webp) |

Le bandeau mobile identifie le compte, puis viennent les cinq rangées de compte et la carte « Aide et espace propriétaire ». À 390 px, le bandeau passe de 157 à 93 px de hauteur et la carte remonte de y ≈ 706 à y ≈ 562 pour les deux rôles. La déconnexion suit la carte, sous le premier écran, et se rejoint par Tab depuis « Mes dossiers ». Le test à 320 px vérifie qu’elle est visible après défilement, dégagée de la barre basse et activable par Entrée. Les accès supplémentaires du mock densifient le bloc par rapport à la planche. Ils suivent l’ordre des destinations existantes. L’accès propriétaire ouvre le bon espace selon le rôle et la rangée de paiement ouvre l’information de démonstration. La restauration du profil après un changement de compte relit l’identité.

### ACC-04

| Persona et état | 390 × 844 | 1440 × 960 |
| --- | --- | --- |
| `newcomer`, en attente | [B-14, avant et après](acc-04-pending-390.webp) | [B-14, avant et après](acc-04-pending-1440.webp) |
| `audit-o09`, refusé | [B-14, avant et après](acc-04-rejected-390.webp) | [B-14, avant et après](acc-04-rejected-1440.webp) |
| `audit-r02`, vérifié | [B-14, avant et après](acc-04-verified-390.webp) | [B-14, avant et après](acc-04-verified-1440.webp) |

La planche combine un permis refusé et une identité en attente. Les trois comptes de recette rendent chacun le même état sur les deux pièces, avec les motifs du mock. Les pastilles mobiles s’alignent désormais toutes sous les titres. « En attente de contrôle » et « Refusé » restent lisibles avec la version, et « Vérifié · simulation » garde son libellé complet. L’action visible correspond au mock, qui génère un remplacement fictif. La suite compte couvre l’ajout, la décision motivée, la version suivante, la reprise avec la même clé, la réponse perdue et l’isolation au retour après changement de compte. Les contrôles appariés vérifient les deux boutons et le retour profil aux trois largeurs.

À 390 px, les deux actions de remplacement occupent des cibles de 332 × 48 px. Le bas de la seconde se situe à y ≈ 685 pour l’état en attente, et y ≈ 797 pour les états refusé et vérifié.

## Découverte protégée

Sur les trois routes publiques, la graine historique est chargée dans une instance mémoire neuve à chaque passage. À scroll nul, comparer les captures visiteur sur huit largeurs et celles de `renter` et `owner` à 390 et 1440 px. Mesurer les boîtes de la capsule, du contenu, des titres, de la barre basse, du catalogue et de ses cartes ainsi que leurs textes accessibles dans le DOM.

| Comparaison | Visiteur, pixels identiques | Connectés, pixels identiques | Écarts sur les mesures DOM |
| --- | --- | --- | --- |
| main → R02 avant | 21/24 | 9/12 | 0/36 |
| R02 avant → R02 corrigé | 22/24 | 10/12 | 0/36 |
| main → R02 corrigé | 22/24 | 9/12 | 0/36 |
| R02 corrigé → même code, nouvelle instance | 19/24 | 10/12 | 0/36 |

Entre main et le corrigé, les vues visiteur du catalogue à 1280 et 1440 px diffèrent de 49 et 104 pixels. L’écart maximal vaut 2 sur 255 sur ces vues. Au second passage sur le même code, le catalogue visiteur varie jusqu’à 104 pixels et le catalogue connecté jusqu’à 317 pixels. Le zoom du témoin montre des variations de bordure de faible amplitude. Les boîtes, les titres et les textes relevés concordent. La cause exacte des variations de rendu reste indéterminée.

Le rejeu indépendant du 2 décembre 2026 avait mesuré 21/24 captures visiteur identiques au pixel près. Les trois variations du catalogue sur ordinateur couvraient 49 à 101 pixels sans variation de structure mesurée. Son témoin sur le même candidat variait aussi à 1440 px. Les mesures de ce dossier incluent un nouveau témoin sur le code corrigé. [Comparaisons chiffrées](public.csv) · [Zoom et masque du témoin sur le même code](public-detail.webp).

PUB-01 est mesuré séparément avec le test du tiroir. 8/8 sur main, 8/8 sur R02 avant et 8/8 sur le corrigé.

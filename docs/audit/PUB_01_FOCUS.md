# PUB-01 · transfert du focus dans le tiroir Filtres

Base avant R01 `f74a4fffd025518479685334763f226f827e503a`, ancêtre du `main` de départ `e29780c847c3c38a0596a64c926771e104c9d821`. Le catalogue et le scénario PUB-01 sont identiques entre ces deux arbres. Le [run de main](https://github.com/Djams0/Maquette_LokasyonPeyi/actions/runs/45874400796) avait 239/240 essais navigateur, avec 0 formulaire dans le tiroir au retour à 390 px, pour 1 attendu.

## Cause et correction

Chromium 141.0.7390.37, Playwright 1.56.1, Linux, locale fr-FR. Avec la même recherche fictive et le même viewport 390 → 880 → 390 × 844, le focus est sur le budget à 880 px. Quand le navigateur masque la colonne, `focusout` peut arriver avant `MediaQueryList.change`. Le journal montre le formulaire toujours unique et le budget inchangé à 40, mais le focus est alors sur `BODY` et le tiroir reste fermé. Si `change` arrive avant `focusout`, le code antérieur rouvre le tiroir. Ce double ordre, combiné à l’observation de l’état final et au rejeu du scénario original, caractérise un défaut applicatif.

Le correctif mémorise uniquement le contrôle que le masquage de la colonne prive de focus. Au franchissement du seuil mobile, si le navigateur a rendu le focus à la page, ce contrôle est repris dans le tiroir. Une interaction qui a volontairement placé le focus hors de la colonne conserve sa priorité. Le formulaire est déplacé avec ses champs. Le scénario vérifie le tiroir affiché, l’unicité et l’emplacement du formulaire, l’état de son déclencheur, le focus, le brouillon et le retour à la valeur appliquée après fermeture volontaire.

| Révision | Sonde des événements | Scénario du correctif |
| --- | --- | --- |
| Avant R01 `f74a4ff` | 10/12 pertes de focus | — |
| `main` `e29780c` | 7/12 pertes de focus | — |
| Candidat | 12/12 reprises correctes | 24/24 essais (12 × scénario original renforcé et 12 × transfert d’un filtre et absence de reprise intempestive) |

La sonde force une lecture de la mise en page pour relever le focus et documente les deux ordres d’événements. Ces petits échantillons ne mesurent pas une fréquence de production. [Journal expurgé des événements](PUB_01_FOCUS_EVENTS.json).

## Rendu protégé

Vingt et une des 24 paires du capteur protégé sur `main` et le candidat sont identiques au pixel près. Les trois différences sont au catalogue (430, 768, 1280). Elles touchent de 11 à 88 pixels avec une amplitude maximale de 2/255 par canal. Le code de rendu et les styles de ces premiers écrans sont inchangés. Accueil et fiche v3 ont 8/8 paires identiques chacun. Le header R01 est hors du correctif. Les parcours navigateur et l’artefact expurgé du workflow sont liés depuis la PR.

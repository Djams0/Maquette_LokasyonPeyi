# Branches et revue

Un lot par branche client-v32/lot-NN à partir de la base de revue qui contient le kit. Relever origin/main et les ancêtres, ne reprendre aucun travail local d’un autre contexte. Limiter les changements aux chemins justifiés, conserver l’API et les garde-fous. Si la PR modifie un shared helper, joindre les comparaisons des routes protégées et de l’admin. Les captures et artefacts mettent en scène uniquement des fixtures expurgées.

Depuis la mise à niveau #39, la suite Playwright, les profils d’audit sélectionnés et les deux validateurs du handoff sont obligatoires en CI. Le déclenchement manuel avec `extended` lance l’audit complet à la place des profils essentiels. Relier le bilan brut et les preuves expurgées depuis chaque PR.

Revue sur la checklist et rapport. Arrêt de chaque prompt au commit/rapport; le mainteneur valide, merge et autorise le suivant.

# Tempo RTE pour Domotique

Publie le contenu de ce dossier à la racine d’un dépôt GitHub dédié, crée un tag `v1.0.0`
puis installe ce dépôt et ce tag via **Administration → Modules**. Active ensuite le module.

Le module interroge Jour Tempo toutes les cinq minutes. Source des couleurs : RTE,
API Tempo Like Supply Contract, via [Jour Tempo](https://jourtempo.fr/api/).
Une date incohérente, une réponse périmée ou une couleur non annoncée donne `INCONNU`.
Une erreur réseau conserve la dernière collecte réussie. Utilise la date associée à la couleur
dans les usages qui exigent une donnée à jour. Les valeurs sont des couleurs de jours du calendrier,
indépendamment du passage des heures pleines aux heures creuses.

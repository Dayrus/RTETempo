# Tempo RTE pour Domotique

Publie les trois fichiers à la racine du dépôt RTETempo et crée le tag `v1.1.0`.
Dans **Administration → Modules**, installe ce tag depuis le même dépôt, puis réactive le module.
Les quatre états de la version 1.0.0 et leur historique sont conservés.

Le module interroge Jour Tempo toutes les cinq minutes. Source : RTE,
API Tempo Like Supply Contract, via [Jour Tempo](https://jourtempo.fr/api/).

- Couleurs et dates du jour et de demain.
- Quota, jours écoulés et restants pour chaque couleur.
- Période, début et fin de saison, et date de référence des compteurs.
- Calendrier de la saison au format JSON date → couleur, et légende.
- Date de collecte, date de péremption, indicateurs de fraîcheur et attribution.

Une couleur non annoncée, une date incohérente ou une donnée périmée donne `INCONNU`.
Les compteurs absents ou périmés conservent leur dernière valeur ; vérifie
**Compteurs complets et à jour** avant de les utiliser. Une erreur réseau conserve la
dernière collecte réussie. La péremption et la date d'application permettent
de contrôler l'âge des données. Les couleurs correspondent au calendrier Tempo.

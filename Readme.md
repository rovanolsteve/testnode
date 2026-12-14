\# TP 8 — Synchronisation idempotente



\## 1. Idempotence des mesures



L'enregistrement des mesures utilise la contrainte unique `(hive\_id, measured\_at)`.



La requête SQL utilise `ON CONFLICT DO NOTHING` afin d'éviter les doublons.



\- Une nouvelle mesure retourne HTTP 201.

\- Une mesure déjà enregistrée retourne HTTP 200 avec la mesure existante.



\## 2. Idempotence des inspections



Chaque inspection possède un identifiant unique.



Lorsqu'une inspection est envoyée plusieurs fois avec le même identifiant et la même ruche, elle n'est pas créée une deuxième fois.



Si cet identifiant appartient à une autre ruche, la requête est rejetée avec une erreur de conflit.



\## 3. Synchronisation par lot



La route `POST /api/inspections/sync` permet de synchroniser entre 1 et 500 inspections.



Chaque élément reçoit un statut :



\- `created` : inspection créée.

\- `unchanged` : inspection déjà présente et inchangée.

\- `updated` : inspection mise à jour.

\- `conflict` : conflit de version.

\- `rejected` : élément refusé.



\## 4. Stratégie de résolution des conflits



La stratégie retenue est : \*\*le serveur gagne\*\*.



Chaque inspection possède un numéro de version.



Lorsqu'un client souhaite modifier une inspection, il doit transmettre la version qu'il a précédemment reçue.



Si cette version ne correspond plus à la version enregistrée sur le serveur, la modification est refusée.



Le serveur retourne le statut `conflict`, accompagné de l'inspection actuelle dans le champ `current`.



Le client doit alors récupérer l'état du serveur avant de proposer une nouvelle modification.



\## 5. Contrôle de version



Lorsqu'une modification est acceptée :



\- la version est incrémentée ;

\- la date `updated\_at` est actualisée ;

\- la nouvelle inspection est retournée.



Cette méthode permet d'éviter qu'une modification ancienne écrase une modification plus récente.


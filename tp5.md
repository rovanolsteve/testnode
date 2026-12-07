# TP5 – Brancher l'API Queen Bee sur PostgreSQL

## 1. Objectif du TP

L'objectif de ce TP est de remplacer le stockage temporaire en mémoire par une véritable base de données PostgreSQL.

L'API Queen Bee doit pouvoir fonctionner avec deux modes de stockage :

- **postgres** : lecture et écriture des données dans PostgreSQL.
- **memory** : lecture et écriture dans des tableaux JavaScript en mémoire.

Ce TP permet de vérifier que l'architecture en couches mise en place précédemment fonctionne avec une base de données relationnelle.

Les routes et les services conservent leur rôle métier, tandis que les repositories assurent l'accès aux données.

---

## 2. Configuration du projet

### 2.1. Installation de PostgreSQL

Le projet utilise le package `pg` pour communiquer avec PostgreSQL.

Commande d'installation :

```powershell
npm install pg
```

### 2.2. Configuration des variables d'environnement

Le fichier `.env` contient les paramètres de connexion :

```env
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USER=queenbee
DB_PASSWORD=********
DB_NAME=queenbee

STORAGE=postgres
DB_POOL_MAX=10
```

Le mot de passe est volontairement masqué dans cette documentation.

### 2.3. Configuration de l'application

Le fichier `src/config.js` récupère les variables d'environnement et vérifie leur validité.

Les contrôles réalisés sont :

- Le port doit être compris entre 1 et 65535.
- STORAGE doit être égal à `postgres` ou `memory`.
- Si PostgreSQL est utilisé, DB_PASSWORD doit être renseigné.

La configuration de la base de données contient :

- host ;
- port ;
- user ;
- password ;
- database ;
- poolMax.

### 2.4. Création du pool PostgreSQL

Le fichier `src/db.js` initialise un pool de connexions avec le package `pg`.

Paramètres utilisés :

| Paramètre | Valeur |
|---|---:|
| Nombre maximal de connexions | 10 |
| Délai de connexion | 5 000 ms |
| Délai d'inactivité | 30 000 ms |

Le parseur PostgreSQL du type NUMERIC est également configuré pour convertir les valeurs en nombres JavaScript.

```js
pg.types.setTypeParser(1700, (value) => Number(value));
```

Cette configuration permet notamment de récupérer `weight_kg` sous forme numérique plutôt que sous forme de chaîne de caractères.

---

## 3. Organisation des repositories

Les repositories sont séparés selon le type de stockage.

```text
src/
├── db.js
├── config.js
├── server.js
└── repositories/
    ├── memory/
    │   ├── hives.repository.js
    │   ├── measures.repository.js
    │   └── inspections.repository.js
    │
    └── postgres/
        ├── hives.repository.js
        ├── measures.repository.js
        ├── inspections.repository.js
        └── index.js
```

### Repository PostgreSQL des ruches

Il permet de :

- récupérer les ruches ;
- filtrer les ruches par site ;
- récupérer une ruche à partir de son identifiant.

Les requêtes SQL utilisent des paramètres `$1`, `$2`, etc.

Cela évite de concaténer directement les valeurs fournies par les utilisateurs dans les requêtes SQL.

### Repository PostgreSQL des mesures

Il permet de :

- enregistrer une mesure ;
- récupérer les mesures d'une ruche ;
- appliquer une pagination ;
- trier les mesures de la plus récente à la plus ancienne.

Correspondance entre les propriétés de l'API et les colonnes PostgreSQL :

| API | PostgreSQL |
|---|---|
| timestamp | measured_at |
| position_lat | lat |
| position_lon | lon |
| site_id | hives.site_id |

La récupération des mesures utilise une jointure entre `measures` et `hives` pour récupérer le `site_id`.

Le tri et la pagination sont réalisés directement dans SQL :

```sql
ORDER BY m.measured_at DESC
LIMIT $2 OFFSET $3
```

### Repository PostgreSQL des inspections

Il permet :

- d'enregistrer une inspection ;
- de récupérer les inspections d'une ruche ;
- de trier les inspections par date décroissante.

La table `inspections` exige un `author_id`.

Avant la mise en place de l'authentification, l'identifiant du propriétaire de la ruche est récupéré directement depuis la table `hives`.

---

## 4. Sélection du stockage dans server.js

Le fichier `src/server.js` choisit le stockage en fonction de la variable STORAGE.

Lorsque STORAGE vaut `postgres` :

1. Le pool PostgreSQL est créé.
2. Une requête `SELECT 1` vérifie la connexion.
3. Les repositories PostgreSQL sont initialisés.
4. L'application démarre.

Lorsque STORAGE vaut `memory` :

1. Les repositories mémoire sont initialisés.
2. L'application démarre sans connexion PostgreSQL.

Cette organisation permet de changer de stockage sans modifier les routes de l'API.

---

## 5. Vérifications de l'API

Les tests ont été réalisés avec PowerShell et l'API démarrée localement.

### 5.1. Démarrage en mode PostgreSQL

Commande :

```powershell
npm run dev
```

Résultat observé :

```text
> testnode@1.0.0 dev
> node --watch --env-file=.env src/server.js

Connexion à PostgreSQL réussie.
Serveur démarré sur http://localhost:3000
```

La connexion à PostgreSQL est donc opérationnelle.

### 5.2. Récupération des ruches

Commande :

```powershell
(Invoke-RestMethod -Uri "http://localhost:3000/api/hives?site_id=SN-CASA").Count
```

Résultat :

```text
50
```

Les 50 ruches du site SN-CASA sont correctement récupérées depuis PostgreSQL.

### 5.3. Récupération des mesures

Commande :

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/hives/SN-CASA-001/measures?limit=2"
```

La première mesure récupérée après importation est :

| Champ | Valeur |
|---|---|
| hive_id | SN-CASA-001 |
| timestamp | 2026-10-31T23:45:00.000Z |
| weight_kg | 36.89 |

La mesure la plus récente apparaît en premier.

Vérification du nombre de résultats :

```powershell
(Invoke-RestMethod -Uri "http://localhost:3000/api/hives/SN-CASA-001/measures?limit=2").items.Count
```

Résultat :

```text
2
```

Vérification de la pagination avec offset :

```powershell
(Invoke-RestMethod -Uri "http://localhost:3000/api/hives/SN-CASA-001/measures?limit=2&offset=2").items.Count
```

Résultat :

```text
2
```

Les deux requêtes retournent chacune deux mesures.

### 5.4. Récupération des inspections

Commande :

```powershell
(Invoke-RestMethod -Uri "http://localhost:3000/api/hives/SN-CASA-001/inspections").Count
```

Résultat :

```text
3
```

Trois inspections sont récupérées pour la ruche SN-CASA-001.

### 5.5. Test contre les injections SQL

Commande :

```powershell
$resultat = Invoke-RestMethod -Uri "http://localhost:3000/api/hives?site_id=SN-CASA%27%20OR%20%271%27=%271"

@($resultat).Count
```

Résultat :

```text
0
```

La tentative d'injection SQL ne permet pas de récupérer toutes les ruches.

Cela confirme le bon fonctionnement du filtrage paramétré dans le repository PostgreSQL testé.

---

## 6. Vérification du mode mémoire

Pour tester le mode mémoire, la variable STORAGE du fichier `.env` a été modifiée :

```env
STORAGE=memory
```

Le serveur a ensuite été arrêté avec `Ctrl + C`, puis redémarré :

```powershell
npm run dev
```

Résultat observé :

```text
Stockage mémoire activé.
Serveur démarré sur http://localhost:3000
```

Vérification des ruches :

```powershell
(Invoke-RestMethod -Uri "http://localhost:3000/api/hives?site_id=SN-CASA").Count
```

Résultat observé :

```text
3
```

Le repository mémoire contient actuellement cinq ruches au total :

- 3 ruches SN-CASA ;
- 2 ruches SN-DAKAR.

Le résultat de 3 ruches pour SN-CASA est donc cohérent avec les données présentes dans le tableau JavaScript.

**Remarque :** le résultat diffère des 6 ruches attendues dans le scénario de test du TP. Cette différence provient des données mémoire disponibles et doit être signalée.

---

## 7. Importation de 4 800 mesures

### 7.1. Génération du fichier de mesures

Le fichier utilisé est :

```text
data/mesures-SN-CASA-2026-10-31.ndjson
```

Il contient 4 800 mesures.

Les données correspondent à :

- 50 ruches ;
- 96 mesures par ruche ;
- une journée de mesures ;
- un intervalle de 15 minutes entre deux mesures.

Calcul :

```text
50 × 96 = 4 800 mesures
```

Le format utilisé est NDJSON : chaque ligne représente un objet JSON indépendant.

### 7.2. Importation ligne par ligne

Commande exécutée :

```powershell
node --env-file=.env scripts/import-measures.js ligne --vider
```

Résultat observé :

```text
4800 mesures importées en mode ligne.
Durée : 32.30 secondes.
```

Dans ce mode, chaque mesure est insérée individuellement avec une requête SQL.

Le programme effectue donc 4 800 insertions.

### 7.3. Importation par lots

Commande exécutée :

```powershell
node --env-file=.env scripts/import-measures.js lot --vider
```

Résultat observé :

```text
4800 mesures importées en mode lot.
Durée : 0.80 secondes.
```

Dans ce mode, les mesures sont regroupées par lots de 500.

Calcul :

```text
4800 / 500 = 9 lots complets + 1 lot de 300 mesures
```

Soit 10 lots au total.

Les insertions sont réalisées dans une transaction PostgreSQL.

### 7.4. Comparaison des performances

| Indicateur | Mode ligne | Mode lot |
|---|---:|---:|
| Nombre de mesures | 4 800 | 4 800 |
| Taille d'un lot | 1 | 500 |
| Nombre de requêtes d'insertion | 4 800 | 10 |
| Durée observée | 32,30 s | 0,80 s |

Gain de temps :

```text
32,30 - 0,80 = 31,50 secondes
```

Facteur d'accélération :

```text
32,30 / 0,80 = 40,375
```

Le mode lot est donc environ **40 fois plus rapide** dans les conditions de ce test.

Cette différence s'explique principalement par la réduction du nombre d'allers-retours entre Node.js et PostgreSQL.

---

## 8. Réponses aux quatre questions sur les transactions

### Question 1 – Quels temps avez-vous observés dans chaque mode ? Pourquoi cet écart ?

Les temps observés sont :

- Mode ligne : 32,30 secondes.
- Mode lot : 0,80 seconde.

Le mode ligne effectue 4 800 requêtes d'insertion individuelles.

Le mode lot regroupe les mesures par paquets de 500 et effectue seulement 10 requêtes d'insertion.

Le mode lot est beaucoup plus rapide car il réduit considérablement les échanges entre l'application Node.js et PostgreSQL.

Il bénéficie également d'une transaction unique pour l'ensemble de l'importation.

### Question 2 – Si la 2001e mesure provoque une erreur, que reste-t-il dans chaque mode ?

**En mode ligne :**

Chaque insertion est exécutée individuellement, sans transaction globale.

Si la 2001e mesure provoque une erreur :

- Les 2 000 premières mesures restent enregistrées.
- La 2001e mesure n'est pas insérée.
- Les mesures suivantes ne sont pas traitées.

La suppression préalable effectuée avec `--vider` a également déjà été exécutée.

**En mode lot :**

Toutes les insertions sont regroupées dans une transaction :

```sql
BEGIN;
```

Si une erreur survient pendant l'importation, le programme exécute :

```sql
ROLLBACK;
```

La transaction est annulée.

Résultat :

- Aucune des mesures de cette importation ne reste enregistrée.
- Les mesures précédemment présentes avant le début de la transaction sont conservées.
- La suppression réalisée avec `--vider` est également annulée, puisqu'elle appartient à la même transaction.

C'est l'avantage principal d'une transaction : garantir que l'importation est entièrement validée ou entièrement annulée.

### Question 3 – Pourquoi utilise-t-on pool.connect() et non pool.query() pour une transaction ?

Une transaction PostgreSQL doit être exécutée sur une seule connexion.

Avec :

```js
const client = await pool.connect();
```

On récupère une connexion précise du pool.

On peut ensuite exécuter :

```js
await client.query("BEGIN");
await client.query("INSERT ...");
await client.query("COMMIT");
```

Toutes ces requêtes utilisent le même client et donc la même connexion PostgreSQL.

À l'inverse, `pool.query()` demande au pool d'exécuter chaque requête. Le pool peut utiliser différentes connexions.

Une transaction commencée sur une connexion ne peut pas être poursuivie correctement sur une autre.

C'est pourquoi `pool.connect()` est indispensable pour gérer une transaction.

### Question 4 – Que se passe-t-il si client.release() est oublié dans finally et qu'une erreur survient dix fois ?

La méthode :

```js
client.release();
```

permet de libérer la connexion et de la rendre disponible pour les autres requêtes.

Si elle est oubliée, les connexions restent occupées.

Dans notre configuration :

```env
DB_POOL_MAX=10
```

Le pool dispose de 10 connexions maximum.

Si dix erreurs successives provoquent chacune une fuite de connexion :

- Les dix connexions peuvent rester bloquées.
- Le pool ne peut plus fournir de connexion disponible.
- Les nouvelles requêtes doivent attendre.
- Elles peuvent finir par échouer à cause du délai de connexion.

C'est pourquoi `client.release()` doit impérativement être placé dans un bloc `finally`.

Exemple :

```js
const client = await pool.connect();

try {
  await client.query("BEGIN");

  // Insertions des mesures

  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
}
```

Le bloc `finally` garantit la libération de la connexion même lorsqu'une erreur survient.

---

## 9. Retour au stockage PostgreSQL

Après le test du mode mémoire, la configuration a été restaurée :

```env
STORAGE=postgres
```

Le serveur a été redémarré :

```powershell
npm run dev
```

Résultat observé :

```text
Connexion à PostgreSQL réussie.
Serveur démarré sur http://localhost:3000
```

Nouvelle vérification :

```powershell
(Invoke-RestMethod -Uri "http://localhost:3000/api/hives?site_id=SN-CASA").Count
```

Résultat :

```text
50
```

Le stockage PostgreSQL fonctionne de nouveau correctement.

---

## 10. Bilan du TP5

Les objectifs principaux du TP5 ont été réalisés :

- Configuration de PostgreSQL avec les variables d'environnement.
- Création d'un pool de connexions.
- Création des repositories PostgreSQL.
- Sélection du stockage mémoire ou PostgreSQL.
- Récupération des ruches depuis PostgreSQL.
- Récupération et pagination des mesures.
- Récupération des inspections.
- Utilisation de requêtes SQL paramétrées.
- Test contre les injections SQL.
- Importation de 4 800 mesures.
- Comparaison de l'importation ligne par ligne et par lots.
- Utilisation des transactions PostgreSQL.

### Résultats importants

| Test | Résultat |
|---|---|
| Connexion PostgreSQL | Réussie |
| Ruches SN-CASA dans PostgreSQL | 50 |
| Mesures avec limit=2 | 2 |
| Mesures avec limit=2 et offset=2 | 2 |
| Inspections de SN-CASA-001 | 3 |
| Test injection SQL | 0 résultat |
| Mode mémoire | Activé |
| Import ligne par ligne | 32,30 secondes |
| Import par lots | 0,80 seconde |
| Retour PostgreSQL | Réussi |

### Conclusion

Ce TP montre l'intérêt de séparer les responsabilités dans une architecture en couches.

Les repositories permettent de changer le système de stockage sans devoir réécrire toute l'application.

L'utilisation de PostgreSQL permet de conserver durablement les données et d'exécuter des requêtes plus efficaces.

Enfin, l'importation par lots avec une transaction améliore considérablement les performances et garantit la cohérence des données en cas d'erreur.

Le test réalisé montre un gain d'environ 40 fois entre l'importation ligne par ligne et l'importation par lots.
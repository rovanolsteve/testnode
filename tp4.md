# COMPTE RENDU – TP4
## Passage en architecture en couches d'une API REST

**Étudiant :** Jiokeng Steve  
**Projet :** API de gestion des ruches  
**Dépôt GitHub :** https://github.com/rovanolsteve/testnode  
**Branche :** main

---

## 1. Objectif du TP4

L'objectif de ce TP était de faire évoluer l'API développée lors des précédents travaux pratiques vers une architecture en couches.

Cette organisation permet de séparer les responsabilités du code afin de faciliter sa maintenance, son évolution et ses tests.

Les principales couches mises en place sont :
- Les routes
- Les contrôleurs
- Les services
- Les repositories
- Les middlewares

## 2. Organisation du projet

J'ai créé et organisé les fichiers suivants :

```text
src/
├── app.js
├── config.js
├── errors.js
├── server.js
├── controllers/
│   └── hives/
│       └── hives.controller.js
├── middlewares/
│   ├── errorHandler.js
│   └── requestLogger.js
├── repositories/
│   └── memory/
│       ├── hives.repository.js
│       ├── inspections.repository.js
│       └── measures.repository.js
├── routes/
│   └── hives/
│       └── hives.router.js
├── services/
│   ├── hives.service.js
│   ├── inspections.service.js
│   └── measures.service.js
└── utils/
    └── problem.js

test/
└── measures.service.test.js
```

## 3. Mise en place de l'architecture en couches

### 3.1. Configuration et démarrage

J'ai créé `config.js` pour récupérer les variables d'environnement, notamment `PORT` et `NODE_ENV`.

Une validation a été ajoutée afin de refuser un port invalide.

J'ai également séparé :
- `app.js` : création et configuration de l'application Express.
- `server.js` : création des repositories et démarrage du serveur.

### 3.2. Repositories

J'ai créé trois repositories en mémoire :
- `hives.repository.js`
- `measures.repository.js`
- `inspections.repository.js`

Ils permettent de consulter et d'enregistrer les données des ruches, des mesures et des inspections.

### 3.3. Services

J'ai créé trois services :
- `hives.service.js` : gestion des ruches.
- `measures.service.js` : ajout, consultation et validation des mesures.
- `inspections.service.js` : ajout et consultation des inspections.

Les services contiennent la logique métier et communiquent avec les repositories.

### 3.4. Contrôleurs et routes

J'ai créé :
- `hives.controller.js` pour gérer les requêtes HTTP.
- `hives.router.js` pour définir les routes de l'API.

Les contrôleurs utilisent les services et ne font pas directement référence aux repositories.

### 3.5. Middlewares et erreurs

J'ai mis en place :
- `requestLogger.js` pour journaliser les requêtes HTTP.
- `errorHandler.js` pour centraliser la gestion des erreurs.
- `errors.js` pour définir `NotFoundError` et `ValidationError`.
- `problem.js` pour formater les réponses d'erreur.

---

## 4. Tests de l'API avec Postman

J'ai effectué plusieurs tests afin de vérifier le fonctionnement des routes.

### Test 1 – Vérification du serveur

**Requête :**

```http
GET http://localhost:3000/health
```

**Résultat :** le serveur a répondu avec succès.

### Test 2 – Liste des ruches

**Requête :**

```http
GET http://localhost:3000/api/hives
```

**Résultat obtenu :** cinq ruches ont été retournées.

Les identifiants étaient :
- SN-CASA-001
- SN-CASA-002
- SN-CASA-003
- SN-DAKAR-001
- SN-DAKAR-002

### Test 3 – Consultation d'une ruche

**Requête :**

```http
GET http://localhost:3000/api/hives/SN-CASA-001
```

**Réponse obtenue :**

```json
{
  "id": "SN-CASA-001",
  "site_id": "SN-CASA",
  "status": "active"
}
```

**Résultat :** la ruche a été correctement retrouvée.

### Test 4 – Recherche d'une ruche inexistante

**Requête :**

```http
GET http://localhost:3000/api/hives/INEXISTANTE
```

**Réponse obtenue :**

```json
{
  "type": "about:blank",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Ruche introuvable."
}
```

**Résultat :** l'API retourne correctement une erreur HTTP 404.

### Test 5 – Consultation des mesures

**Requête :**

```http
GET http://localhost:3000/api/hives/SN-CASA-001/measures?limit=50&offset=0
```

**Réponse initiale :**

```json
{
  "items": [],
  "limit": 50,
  "offset": 0
}
```

**Résultat :** aucune mesure n'était encore enregistrée.

### Test 6 – Ajout d'une mesure

**Requête :**

```http
POST http://localhost:3000/api/hives/SN-CASA-001/measures
```

**Corps JSON envoyé :**

```json
{
  "timestamp": "2026-11-29T10:00:00Z",
  "weight_kg": 25.5
}
```

**Réponse obtenue :**

```json
{
  "timestamp": "2026-11-29T10:00:00Z",
  "weight_kg": 25.5,
  "hive_id": "SN-CASA-001"
}
```

**Résultat :** la mesure a été créée avec succès.

### Test 7 – Vérification de l'enregistrement de la mesure

**Requête :**

```http
GET http://localhost:3000/api/hives/SN-CASA-001/measures
```

**Réponse obtenue :**

```json
{
  "items": [
    {
      "timestamp": "2026-11-29T10:00:00Z",
      "weight_kg": 25.5,
      "hive_id": "SN-CASA-001"
    }
  ],
  "limit": 50,
  "offset": 0
}
```

**Résultat :** la mesure enregistrée a bien été retrouvée.

### Test 8 – Validation d'un poids invalide

**Requête :**

```http
POST http://localhost:3000/api/hives/SN-CASA-001/measures
```

**Corps JSON envoyé :**

```json
{
  "timestamp": "2026-11-29T11:00:00Z",
  "weight_kg": 500
}
```

**Réponse obtenue :**

```json
{
  "type": "about:blank",
  "title": "Requête invalide",
  "status": 400,
  "detail": "weight_kg doit être compris entre 0 et 150."
}
```

**Résultat :** l'API refuse correctement un poids supérieur à la limite autorisée de 150 kg.

### Test 9 – Consultation des inspections

**Requête :**

```http
GET http://localhost:3000/api/hives/SN-CASA-001/inspections
```

**Réponse initiale :**

```json
[]
```

**Résultat :** aucune inspection n'était encore enregistrée.

### Test 10 – Ajout d'une inspection

**Requête :**

```http
POST http://localhost:3000/api/hives/SN-CASA-001/inspections
```

**Corps JSON envoyé :**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "inspected_at": "2026-11-28T10:00:00Z",
  "colony_status": "normale",
  "queen_present": true,
  "observations": "Colonie en bon état"
}
```

**Réponse obtenue :**

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "hive_id": "SN-CASA-001",
  "inspected_at": "2026-11-28T10:00:00Z",
  "colony_status": "normale",
  "queen_present": true,
  "observations": "Colonie en bon état"
}
```

**Résultat :** l'inspection a été créée avec succès.

### Test 11 – Vérification de l'enregistrement de l'inspection

**Requête :**

```http
GET http://localhost:3000/api/hives/SN-CASA-001/inspections
```

**Résultat :** l'inspection créée a bien été retrouvée avec ses informations.

---

## 5. Création et exécution d'un test automatisé

J'ai créé le fichier :

`test/measures.service.test.js`

Ce test vérifie qu'un poids de 500 kg est refusé et qu'aucune mesure invalide n'est enregistrée.

### Première exécution

Commande :

```bash
npm test
```

**Résultat obtenu :**

```text
✔ refuse un poids hors de sa plage physique
ℹ tests 1
ℹ pass 1
ℹ fail 0
```

Le test a réussi.

### Vérification de la fiabilité du test

J'ai volontairement modifié la limite de poids dans `measures.service.js`, en remplaçant temporairement `150` par `1500`.

J'ai ensuite relancé :

```bash
npm test
```

**Résultat obtenu :**

```text
✖ refuse un poids hors de sa plage physique
ℹ tests 1
ℹ pass 0
ℹ fail 1
```

Le test a échoué comme prévu, car le service acceptait désormais le poids de 500 kg.

J'ai ensuite restauré la valeur correcte de `150`.

### Dernière exécution

```text
✔ refuse un poids hors de sa plage physique
ℹ tests 1
ℹ pass 1
ℹ fail 0
```

**Conclusion :** le test automatisé détecte correctement une régression et valide la règle métier lorsque celle-ci est restaurée.

---

## 6. Vérification de l'architecture

J'ai exécuté la commande PowerShell :

```powershell
Get-ChildItem src/controllers -Recurse -Filter *.js | Select-String -Pattern "repositories"
```

**Résultat :** aucune ligne n'a été affichée.

Cela confirme qu'aucune référence au mot `repositories` n'a été trouvée dans les fichiers des contrôleurs.

---

## 7. Protection des variables d'environnement

J'ai vérifié que le fichier `.env` était bien ignoré par Git.

La commande :

```powershell
git ls-files .env
```

a d'abord montré que `.env` était encore suivi par Git.

J'ai donc exécuté :

```powershell
git rm --cached .env
```

Le fichier local a été conservé, mais retiré du suivi Git.

Ensuite :

```powershell
git check-ignore -v .env
```

**Résultat obtenu :**

```text
.gitignore:2:.env       .env
```

Cela confirme que `.env` est bien ignoré par Git.

Le fichier `.env.example` a été ajouté au dépôt pour présenter les variables de configuration nécessaires sans publier le fichier local.

---

## 8. Sauvegarde sur GitHub

Après vérification des fichiers, j'ai créé le commit suivant :

```bash
git commit -m "feat: refactor API into layered architecture"
```

**Résultat obtenu :**

```text
[main 5d07509] feat: refactor API into layered architecture
19 files changed, 485 insertions(+), 248 deletions(-)
```

J'ai ensuite envoyé les modifications sur GitHub :

```bash
git push origin main
```

**Résultat obtenu :**

```text
d7e6957..5d07509  main -> main
```

Le push s'est terminé avec succès.

**Dépôt GitHub :**  
https://github.com/rovanolsteve/testnode

---

## 9. Conclusion générale

Ce TP4 m'a permis de restructurer mon API REST de gestion des ruches en adoptant une architecture en couches.

J'ai séparé les routes, les contrôleurs, les services et les repositories afin de mieux organiser les responsabilités de chaque partie de l'application.

J'ai également testé les différentes fonctionnalités avec Postman, vérifié la gestion des erreurs, créé un test automatisé avec Node.js et contrôlé la protection du fichier `.env`.

Enfin, j'ai effectué un commit et envoyé l'ensemble des modifications sur GitHub.

**Le TP4 a été réalisé, testé et publié sur GitHub.**
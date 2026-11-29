
# Documentation de l'API

## GET /health

Vérifie que le serveur fonctionne.

### Paramètres
Aucun.

### Corps de la requête
Aucun.

### Réponse 200
{
  "status": "ok"
}

### Erreurs
Aucune erreur métier prévue.


## GET /api/hives

Récupère toutes les ruches ou filtre par site.

### Paramètres de requête
- site_id : chaîne de caractères, facultatif. Filtre les ruches selon leur site.

### Corps de la requête
Aucun.

### Réponse 200
[
  {
    "id": "SN-CASA-001",
    "site_id": "SN-CASA",
    "status": "active"
  },
  {
    "id": "SN-DAKAR-001",
    "site_id": "SN-DAKAR",
    "status": "active"
  }
]




## GET /api/hives/:id

Récupère les informations d'une ruche précise.


## POST /api/hives/:id/measures   

Ajoute une mesure à une ruche. 


### Paramètres de chemin
- id : identifiant de la ruche.


### Corps de la requête

- timestamp : date de la mesure, obligatoire.
- weight_kg : nombre, poids en kilogrammes, obligatoire.
- hive_id : identifiant de la ruche, facultatif.




### Réponse 201
{
  "timestamp": "2026-11-28T10:00:00Z",
  "weight_kg": 25.5,
  "hive_id": "SN-CASA-001"
}

### Erreurs
- 400 : données invalides.
- 404 : ruche introuvable.






### Paramètres de chemin 

- id : chaîne de caractères, identifiant de la ruche.

### Corps de la requête
Aucun.

### Réponse 200
{
  "id": "SN-CASA-001",
  "site_id": "SN-CASA",
  "status": "active"
}

### Erreurs
- 404 : la ruche demandée n'existe pas.

.## GET /api/hives/:id/measures

Récupère l'historique des mesures d'une ruche, de la plus récente à la plus ancienne.

### Paramètres de chemin
- `id` : chaîne, identifiant de la ruche.

### Paramètres de requête
- `limit` : entier entre 1 et 500, valeur par défaut 50.
- `offset` : entier positif ou nul, valeur par défaut 0.

### Corps de la requête
Aucun.

### Réponse 200
{
  "items": [],
  "limit": 50,
  "offset": 0
}

### Erreurs
- `400` : limit ou offset invalide.
- `404` : ruche introuvable.

## GET /api/hives/:id/inspections

Récupère toutes les inspections d'une ruche.

### Paramètres de chemin
- `id` : chaîne, identifiant de la ruche.

### Paramètres de requête
Aucun.

### Corps de la requête
Aucun.

### Réponse 200  

[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "hive_id": "SN-CASA-001",
    "inspected_at": "2026-11-28T10:00:00Z",
    "colony_status": "normale",
    "queen_present": true,
    "observations": "Colonie en bon état"
  }
]



### Erreurs
- `404` : ruche introuvable.

## POST /api/hives/:id/inspections

Crée une inspection pour une ruche.

### Paramètres de chemin
- `id` : chaîne, identifiant de la ruche.

### Paramètres de requête
Aucun.

### Corps de la requête
- `id` : UUID, obligatoire, généré par l'application mobile.
- `inspected_at` : date au format ISO 8601, obligatoire.
- `colony_status` : texte obligatoire, valeurs autorisées : forte, normale, faible ou morte.
- `queen_present` : booléen facultatif.
- `observations` : texte facultatif.

### Réponse 201
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "hive_id": "SN-CASA-001",
  "inspected_at": "2026-11-28T10:00:00Z",
  "colony_status": "normale",
  "queen_present": true,
  "observations": "Colonie en bon état"
}

### Erreurs
- `400` : champ obligatoire manquant ou valeur invalide.
- `404` : ruche introuvable.
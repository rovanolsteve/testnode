# ==========================================
# COLLECTION DE TESTS API - PROJET RUCHES
# Serveur : http://localhost:3000
# ==========================================

# TEST 1 : Vérifier que le serveur fonctionne
Write-Host "`nTEST 1 : GET /health"
Invoke-RestMethod -Method GET `
  -Uri "http://localhost:3000/health"

# TEST 2 : Récupérer toutes les ruches
Write-Host "`nTEST 2 : GET /api/hives"
Invoke-RestMethod -Method GET `
  -Uri "http://localhost:3000/api/hives"

# TEST 3 : Récupérer les ruches d'un site
Write-Host "`nTEST 3 : GET /api/hives?site_id=SN-CASA"
Invoke-RestMethod -Method GET `
  -Uri "http://localhost:3000/api/hives?site_id=SN-CASA"

# TEST 4 : Récupérer une ruche précise
Write-Host "`nTEST 4 : GET /api/hives/SN-CASA-001"
Invoke-RestMethod -Method GET `
  -Uri "http://localhost:3000/api/hives/SN-CASA-001"

# TEST 5 : Ruche inexistante (erreur 404)
Write-Host "`nTEST 5 : GET /api/hives/XX-NOPE-999"
try {
  Invoke-RestMethod -Method GET `
    -Uri "http://localhost:3000/api/hives/XX-NOPE-999"
}
catch {
  Write-Host "Erreur attendue : ruche introuvable (404)"
  Write-Host $_.ErrorDetails.Message
}

# TEST 6 : Ajouter une mesure (succès 201)
Write-Host "`nTEST 6 : POST /api/hives/SN-CASA-001/measures"

$body = @{
  hive_id = "SN-CASA-001"
  site_id = "SN-CASA"
  timestamp = "2026-10-31T10:00:00Z"
  weight_kg = 36.84
  temp_internal_c = 34.4
  temp_external_c = 27.1
  humidity_pct = 64
  battery_pct = 88
} | ConvertTo-Json

Invoke-RestMethod -Method POST `
  -Uri "http://localhost:3000/api/hives/SN-CASA-001/measures" `
  -ContentType "application/json" `
  -Body $body

# TEST 7 : Ajouter une mesure sans timestamp (erreur 400)
Write-Host "`nTEST 7 : POST sans timestamp"

$body = @{
  weight_kg = 36.84
} | ConvertTo-Json

try {
  Invoke-RestMethod -Method POST `
    -Uri "http://localhost:3000/api/hives/SN-CASA-001/measures" `
    -ContentType "application/json" `
    -Body $body
}
catch {
  Write-Host "Erreur attendue : données obligatoires manquantes (400)"
  Write-Host $_.ErrorDetails.Message
}
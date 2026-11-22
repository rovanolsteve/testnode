import express from "express";

const app = express();
const PORT = 3000;

// Permet de lire les données JSON envoyées dans les requêtes
app.use(express.json());

// Route de vérification
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});
// Données temporaires des ruches
const hives = [
  { id: "SN-CASA-001", site_id: "SN-CASA", status: "active" },
  { id: "SN-CASA-002", site_id: "SN-CASA", status: "active" },
  { id: "SN-CASA-003", site_id: "SN-CASA", status: "inactive" },
  { id: "SN-DAKAR-001", site_id: "SN-DAKAR", status: "active" },
  { id: "SN-DAKAR-002", site_id: "SN-DAKAR", status: "active" }
];

// Tableau pour stocker les mesures
const measures = [];

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.get("/api/hives", (req, res) => {
  const siteId = req.query.site_id;

  let result = hives;

  if (siteId) {
    result = hives.filter(hive => hive.site_id === siteId);
  }

  res.status(200).json(result);
});

app.get("/api/hives/:id", (req, res) => {
  const hive = hives.find(h => h.id === req.params.id);

  if (!hive) {
    return res.status(404).json({
      error: "Ruche introuvable"
    });
  }

  res.status(200).json(hive);
});
import express from "express";
import morgan from "morgan";

const app = express();
app.use(morgan("dev"));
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


// Ajouter une mesure à une ruche
app.post("/api/hives/:id/measures", (req, res) => {
  const hiveId = req.params.id;

  const hive = hives.find(h => h.id === hiveId);

  if (!hive) {
    return res.status(404).json({
      error: "Ruche introuvable"
    });
  }

  const measure = req.body;

  if (!measure.timestamp || measure.weight_kg === undefined) {
    return res.status(400).json({
      error: "timestamp et weight_kg sont obligatoires"
    });
  }

  if (measure.hive_id && measure.hive_id !== hiveId) {
    return res.status(400).json({
      error: "Le hive_id ne correspond pas à la ruche demandée"
    });
  }

  const newMeasure = {
    ...measure,
    hive_id: hiveId
  };

  measures.push(newMeasure);

  res.status(201).json(newMeasure);
});
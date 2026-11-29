import express from "express";
import morgan from "morgan";
import { sendProblem } from "./utils/problem.js";
import {
  notFoundHandler,
  errorHandler
} from "./middlewares/errorHandler.js";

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
const inspections = [];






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

app.get("/api/hives/:id/measures", (req, res) => {
  const hiveId = req.params.id;
  const hive = hives.find(h => h.id === hiveId);

  if (!hive) {
    return sendProblem(res, 404, "Ruche introuvable.");
  }

  const limit = Number(req.query.limit ?? 50);
  const offset = Number(req.query.offset ?? 0);

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 500
  ) {
    return sendProblem(
      res,
      400,
      "Le paramètre limit doit être un entier compris entre 1 et 500."
    );
  }

  if (!Number.isInteger(offset) || offset < 0) {
    return sendProblem(
      res,
      400,
      "Le paramètre offset doit être un entier positif ou nul."
    );
  }

  const hiveMeasures = measures
    .filter(measure => measure.hive_id === hiveId)
    .sort(
      (a, b) =>
        new Date(b.timestamp).getTime() -
        new Date(a.timestamp).getTime()
    );

  const items = hiveMeasures.slice(offset, offset + limit);

  res.status(200).json({
    items,
    limit,
    offset
  });
});

app.get("/api/hives/:id/inspections", (req, res) => {
  const hiveId = req.params.id;

  const hive = hives.find(h => h.id === hiveId);

  if (!hive) {
    return sendProblem(res, 404, "Ruche introuvable.");
  }

  const hiveInspections = inspections.filter(
    inspection => inspection.hive_id === hiveId
  );

  res.status(200).json(hiveInspections);
});

app.post("/api/hives/:id/inspections", (req, res) => {
  const hiveId = req.params.id;
  const hive = hives.find(h => h.id === hiveId);

  if (!hive) {
    return sendProblem(res, 404, "Ruche introuvable.");
  }

  const {
    id,
    inspected_at,
    colony_status,
    queen_present,
    observations
  } = req.body;

  if (!id || !inspected_at || !colony_status) {
    return sendProblem(
      res,
      400,
      "id, inspected_at et colony_status sont obligatoires."
    );
  }

  const validStatuses = ["forte", "normale", "faible", "morte"];

  if (!validStatuses.includes(colony_status)) {
    return sendProblem(
      res,
      400,
      "colony_status doit être forte, normale, faible ou morte."
    );
  }

  if (
    typeof id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
  ) {
    return sendProblem(res, 400, "id doit être un UUID valide.");
  }

  if (Number.isNaN(Date.parse(inspected_at))) {
    return sendProblem(
      res,
      400,
      "inspected_at doit être une date ISO 8601 valide."
    );
  }

  if (
    queen_present !== undefined &&
    typeof queen_present !== "boolean"
  ) {
    return sendProblem(res, 400, "queen_present doit être un booléen.");
  }

  if (
    observations !== undefined &&
    typeof observations !== "string"
  ) {
    return sendProblem(res, 400, "observations doit être un texte.");
  }

  const newInspection = {
    id,
    hive_id: hiveId,
    inspected_at,
    colony_status,
    ...(queen_present !== undefined && { queen_present }),
    ...(observations !== undefined && { observations })
  };

  inspections.push(newInspection);

  res.status(201).json(newInspection);
});

app.use(notFoundHandler);
app.use(errorHandler);

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
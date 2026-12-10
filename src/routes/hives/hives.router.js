import express from "express";
import { validate } from "../../middlewares/validate.js";
import {
  paginationSchema,
  measureSchema,
  hivesQuerySchema,
  inspectionSchema
} from "../../validators/schemas.js";

export function createHivesRouter(controller, { requireAuth, requireRole }) {
  const router = express.Router();

  // Toutes les routes nécessitent une authentification
  router.use(requireAuth);

  router.get(
    "/",
    validate(hivesQuerySchema, "query"),
    controller.listHives
  );

  router.get("/:id", controller.getHive);

  // Seul l'administrateur peut gérer les mesures
  router.post(
    "/:id/measures",
    requireRole("admin"),
    validate(measureSchema),
    controller.addMeasure
  );

  router.get(
    "/:id/measures",
    requireRole("admin"),
    validate(paginationSchema, "query"),
    controller.listMeasures
  );

  // Les apiculteurs et coordinateurs peuvent gérer les inspections
  router.get(
    "/:id/inspections",
    requireRole("apiculteur", "coordinateur"),
    controller.listInspections
  );

  router.post(
    "/:id/inspections",
    requireRole("apiculteur", "coordinateur"),
    validate(inspectionSchema),
    controller.addInspection
  );

  return router;
}
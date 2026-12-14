import express from "express";
import { validate } from "../../middlewares/validate.js";
import { requireRole } from "../../middlewares/auth.js";
import { syncSchema } from "../../validators/schemas.js";

export function createInspectionsRouter({
  controller,
  requireAuth
}) {
  const router = express.Router();

  router.post(
    "/sync",
    requireAuth,
    requireRole("apiculteur", "coordinateur"),
    validate(syncSchema),
    controller.sync
  );

  return router;
}
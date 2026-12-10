import express from "express";

import { requestLogger } from "./middlewares/requestLogger.js";
import { notFoundHandler, errorHandler } from "./middlewares/errorHandler.js";
import { createRequireAuth, requireRole } from "./middlewares/auth.js";

import { createHivesService } from "./services/hives.service.js";
import { createMeasuresService } from "./services/measures.service.js";
import { createInspectionsService } from "./services/inspections.service.js";
import { createAuthService } from "./services/auth.service.js";

import { createHivesController } from "./controllers/hives/hives.controller.js";
import { createAuthController } from "./controllers/auth/auth.controller.js";

import { createHivesRouter } from "./routes/hives/hives.router.js";
import { createAuthRouter } from "./routes/auth/auth.router.js";

export function createApp({
  hivesRepository,
  measuresRepository,
  inspectionsRepository,
  usersRepository,
  auth
}) {
  const app = express();

  app.use(requestLogger);
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (req, res) => {
    res.status(200).json({ status: "ok" });
  });

  // Authentification
  const authService = createAuthService({ usersRepository, auth });
  const requireAuth = createRequireAuth(authService);
  const authController = createAuthController({ authService });

  app.use(
    "/api/auth",
    createAuthRouter({ controller: authController, requireAuth })
  );

  // Services métier
  const hivesService = createHivesService({ hivesRepository });

  const measuresService = createMeasuresService({
    hivesService,
    measuresRepository
  });

  const inspectionsService = createInspectionsService({
    hivesService,
    inspectionsRepository
  });

  const controller = createHivesController({
    hivesService,
    measuresService,
    inspectionsService
  });

  app.use(
    "/api/hives",
    createHivesRouter(controller, { requireAuth, requireRole })
  );

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
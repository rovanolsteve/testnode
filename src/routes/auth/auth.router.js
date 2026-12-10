import express from "express";
import { validate } from "../../middlewares/validate.js";
import {
  loginSchema,
  registerSchema,
  refreshSchema
} from "../../validators/schemas.js";

export function createAuthRouter({ controller, requireAuth }) {
  const router = express.Router();

  // Connexion
  router.post(
    "/login",
    validate(loginSchema),
    controller.login
  );

  // Renouvellement du token
  router.post(
    "/refresh",
    validate(refreshSchema),
    controller.refresh
  );

  // Inscription réservée à l'administrateur
  router.post(
    "/register",
    requireAuth,
    (req, res, next) => {
      if (req.user?.role !== "admin") {
        return res.status(403).json({
          title: "Accès interdit",
          status: 403
        });
      }
      next();
    },
    validate(registerSchema),
    controller.register
  );

  // Profil de l'utilisateur connecté
  router.get(
    "/me",
    requireAuth,
    controller.me
  );

  return router;
}
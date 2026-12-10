import { sendProblem } from "../utils/problem.js";
import { AppError, UnauthorizedError, ForbiddenError } from "../errors.js";

// Gère les routes inconnues
export function notFoundHandler(req, res) {
  sendProblem(
    res,
    404,
    `Aucune route ne correspond à ${req.method} ${req.originalUrl}.`
  );
}

// Gère les erreurs
export function errorHandler(err, req, res, next) {
  // Erreurs d'authentification et d'autorisation
  if (err instanceof UnauthorizedError || err instanceof ForbiddenError) {
    console.warn(
      `[accès refusé] ${req.method} ${req.originalUrl} - ${err.status} - ${err.message}`
    );

    if (err.status === 401) {
      res.set("WWW-Authenticate", 'Bearer realm="queenbee"');
    }

    return sendProblem(res, err.status, err.message);
  }

  // Autres erreurs applicatives
  if (err instanceof AppError) {
    return sendProblem(res, err.status, err.message);
  }

  // JSON mal formé
  if (err.type === "entity.parse.failed") {
    return sendProblem(
      res,
      400,
      "Le corps de la requête n'est pas un JSON valide."
    );
  }

  // Corps de requête trop volumineux
  if (err.type === "entity.too.large") {
    return sendProblem(
      res,
      413,
      "Le contenu de la requête est trop volumineux."
    );
  }

  // Doublon PostgreSQL
  if (err.code === "23505") {
    return sendProblem(res, 409, "Cette ressource existe déjà.");
  }

  // Autres erreurs PostgreSQL liées aux données
  if (["23503", "23514", "22P02"].includes(err.code)) {
    return sendProblem(
      res,
      400,
      "Les données fournies sont invalides."
    );
  }

  // Erreur inconnue
  console.error(err);
  return sendProblem(res, 500, "Une erreur interne est survenue.");
}
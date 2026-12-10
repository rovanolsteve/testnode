import { UnauthorizedError, ForbiddenError } from "../errors.js";

// Vérifie que l'utilisateur possède un token JWT valide
export function createRequireAuth(authService) {
  return function requireAuth(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      return next(new UnauthorizedError());
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      return next(new UnauthorizedError());
    }

    try {
      req.user = authService.verifyAccessToken(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}

// Vérifie que l'utilisateur possède l'un des rôles autorisés
export function requireRole(...roles) {
  return function (req, res, next) {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError("Accès refusé."));
    }

    next();
  };
}
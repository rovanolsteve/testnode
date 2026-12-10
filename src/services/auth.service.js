import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
  UnauthorizedError,
  ConflictError
} from "../errors.js";

// Hash fictif utilisé pour limiter les différences de temps
// lorsque l'adresse e-mail n'existe pas.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  "queenbee-dummy-password",
  10
);

export function createAuthService({ usersRepository, auth }) {

  function createTokens(user) {
    const payload = {
      role: user.role,
      site_id: user.site_id ?? null
    };

    const accessToken = jwt.sign(
      { ...payload, type: "access" },
      auth.accessSecret,
      {
        subject: user.id,
        expiresIn: auth.accessTtl,
        issuer: "queenbee-api",
        audience: "queenbee",
        algorithm: "HS256"
      }
    );

    const refreshToken = jwt.sign(
      { ...payload, type: "refresh" },
      auth.refreshSecret,
      {
        subject: user.id,
        expiresIn: auth.refreshTtl,
        issuer: "queenbee-api",
        audience: "queenbee",
        algorithm: "HS256"
      }
    );

    return { accessToken, refreshToken };
  }

  function publicUser(user) {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      site_id: user.site_id ?? null
    };
  }

  return {

    // Connexion
    async login(email, password) {
      const normalizedEmail = email.trim().toLowerCase();

      const user = await usersRepository.findByEmail(normalizedEmail);

      // Même vérification cryptographique si l'utilisateur n'existe pas
      if (!user) {
        await bcrypt.compare(password, DUMMY_PASSWORD_HASH);

        throw new UnauthorizedError(
          "Adresse e-mail ou mot de passe incorrect."
        );
      }

      // Vérifier si le compte est temporairement bloqué
      if (
        user.locked_until &&
        new Date(user.locked_until).getTime() > Date.now()
      ) {
        throw new UnauthorizedError(
          "Compte temporairement verrouillé."
        );
      }

      const passwordValid = await bcrypt.compare(
        password,
        user.password_hash
      );

      if (!passwordValid) {
        await usersRepository.recordFailedLogin(
          user.id,
          auth.maxFailedLogins,
          auth.lockMinutes
        );

        throw new UnauthorizedError(
          "Adresse e-mail ou mot de passe incorrect."
        );
      }

      // Réinitialiser les tentatives après une connexion réussie
      await usersRepository.resetFailedLogins(user.id);

      const tokens = createTokens(user);

      return {
        user: publicUser(user),
        ...tokens
      };
    },

    // Renouvellement des tokens
    async refresh(refreshToken) {
      try {
        const payload = jwt.verify(
          refreshToken,
          auth.refreshSecret,
          {
            algorithms: ["HS256"],
            issuer: "queenbee-api",
            audience: "queenbee"
          }
        );

        if (payload.type !== "refresh") {
          throw new UnauthorizedError("Token de renouvellement invalide.");
        }

        // Relire l'utilisateur pour récupérer son rôle actuel
        const user = await usersRepository.findById(payload.sub);

        if (!user) {
          throw new UnauthorizedError();
        }

        return {
          user: publicUser(user),
          ...createTokens(user)
        };

      } catch (error) {
        if (error instanceof UnauthorizedError) {
          throw error;
        }

        throw new UnauthorizedError("Token de renouvellement invalide.");
      }
    },

    // Création d'un utilisateur
    async register(data) {
      const password_hash = await bcrypt.hash(data.password, 10);

      try {
        const user = await usersRepository.create({
          email: data.email.trim().toLowerCase(),
          password_hash,
          role: data.role,
          site_id: data.site_id ?? null
        });

        return publicUser(user);

      } catch (error) {
        if (error.code === "23505") {
          throw new ConflictError("Cette adresse e-mail est déjà utilisée.");
        }

        throw error;
      }
    },

    // Vérification du token d'accès
    verifyAccessToken(token) {
      try {
        const payload = jwt.verify(
          token,
          auth.accessSecret,
          {
            algorithms: ["HS256"],
            issuer: "queenbee-api",
            audience: "queenbee"
          }
        );

        if (payload.type !== "access") {
          throw new UnauthorizedError("Token d'accès invalide.");
        }

        return {
          id: payload.sub,
          role: payload.role,
          site_id: payload.site_id ?? null
        };

      } catch (error) {
        if (error instanceof UnauthorizedError) {
          throw error;
        }

        throw new UnauthorizedError("Token d'accès invalide.");
      }
    }
  };
}
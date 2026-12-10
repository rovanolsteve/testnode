const port = Number(process.env.PORT ?? 3000);
const nodeEnv = process.env.NODE_ENV ?? "development";
const storage = process.env.STORAGE ?? "postgres";

// Configuration JWT
const accessSecret = process.env.JWT_ACCESS_SECRET;
const refreshSecret = process.env.JWT_REFRESH_SECRET;

if (!accessSecret || !refreshSecret) {
  throw new Error(
    "Configuration invalide : JWT_ACCESS_SECRET et JWT_REFRESH_SECRET sont obligatoires."
  );
}

if (accessSecret === refreshSecret) {
  throw new Error(
    "Configuration invalide : les secrets JWT doivent être différents."
  );
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Configuration invalide : PORT doit être entre 1 et 65535.");
}

if (!["postgres", "memory"].includes(storage)) {
  throw new Error("Configuration invalide : STORAGE doit être postgres ou memory.");
}

if (storage === "postgres" && !process.env.DB_PASSWORD) {
  throw new Error("Configuration invalide : DB_PASSWORD est obligatoire pour PostgreSQL.");
}

export const config = {
  port,
  nodeEnv,
  storage,

  auth: {
    accessSecret,
    refreshSecret,
    accessTtl: process.env.JWT_ACCESS_TTL ?? "15m",
    refreshTtl: process.env.JWT_REFRESH_TTL ?? "7d",
    maxFailedLogins: 5,
    lockMinutes: 15
  },

  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    poolMax: Number(process.env.DB_POOL_MAX ?? 10)
  }
};
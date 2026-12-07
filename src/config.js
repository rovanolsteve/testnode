const port = Number(process.env.PORT ?? 3000);
const nodeEnv = process.env.NODE_ENV ?? "development";
const storage = process.env.STORAGE ?? "postgres";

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
  db: {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    poolMax: Number(process.env.DB_POOL_MAX ?? 10)
  }
};
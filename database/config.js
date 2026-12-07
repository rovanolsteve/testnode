
const port = Number(process.env.PORT ?? 3000);
const nodeEnv = process.env.NODE_ENV ?? "development";

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(
    `Configuration invalide : PORT doit être un entier entre 1 et 65535. Valeur reçue : ${process.env.PORT}`
  );
}

export const config = {
  port,
  nodeEnv
};


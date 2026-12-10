import { createApp } from "./app.js";
import { config } from "./config.js";
import { createPool } from "./db.js";

// Dépôt utilisateurs PostgreSQL
import { createUsersRepository as createPostgresUsersRepository } from "./repositories/postgres/users.repository.js";

// Dépôts mémoire
import { createHivesRepository as createMemoryHivesRepository } from "./repositories/memory/hives.repository.js";
import { createMeasuresRepository as createMemoryMeasuresRepository } from "./repositories/memory/measures.repository.js";
import { createInspectionsRepository as createMemoryInspectionsRepository } from "./repositories/memory/inspections.repository.js";

// Dépôts PostgreSQL
import { createHivesRepository as createPostgresHivesRepository } from "./repositories/postgres/hives.repository.js";
import { createMeasuresRepository as createPostgresMeasuresRepository } from "./repositories/postgres/measures.repository.js";
import { createInspectionsRepository as createPostgresInspectionsRepository } from "./repositories/postgres/inspections.repository.js";

async function startServer() {
  let pool = null;

  let hivesRepository;
  let measuresRepository;
  let inspectionsRepository;
  let usersRepository;

  if (config.storage === "postgres") {
    pool = createPool();

    await pool.query("SELECT 1");

    hivesRepository = createPostgresHivesRepository(pool);
    measuresRepository = createPostgresMeasuresRepository(pool);
    inspectionsRepository = createPostgresInspectionsRepository(pool);
    usersRepository = createPostgresUsersRepository(pool);

    console.log("Connexion à PostgreSQL réussie.");
  } else {
    hivesRepository = createMemoryHivesRepository();
    measuresRepository = createMemoryMeasuresRepository();
    inspectionsRepository = createMemoryInspectionsRepository();

    console.log("Stockage mémoire activé.");
  }

  const app = createApp({
    hivesRepository,
    measuresRepository,
    inspectionsRepository,
    usersRepository,
    auth: config.auth
  });

  app.listen(config.port, () => {
    console.log(
      `Serveur démarré sur http://localhost:${config.port}`
    );
  });
}

startServer().catch(error => {
  console.error("Erreur au démarrage du serveur :", error);
  process.exit(1);
});
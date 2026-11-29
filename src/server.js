
import { createApp } from "./app.js";
import { config } from "./config.js";

import { createHivesRepository } from "./repositories/memory/hives.repository.js";
import { createMeasuresRepository } from "./repositories/memory/measures.repository.js";
import { createInspectionsRepository } from "./repositories/memory/inspections.repository.js";

const hivesRepository = createHivesRepository();
const measuresRepository = createMeasuresRepository();
const inspectionsRepository = createInspectionsRepository();

const app = createApp({
  hivesRepository,
  measuresRepository,
  inspectionsRepository
});

app.listen(config.port, () => {
  console.log(
    `Serveur démarré sur http://localhost:${config.port}`
  );
});

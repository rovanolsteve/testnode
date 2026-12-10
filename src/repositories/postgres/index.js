import { createHivesRepository } from "./hives.repository.js";
import { createInspectionsRepository } from "./inspections.repository.js";
import { createMeasuresRepository } from "./measures.repository.js";
import { createUsersRepository } from "./users.repository.js";

export function createPostgresRepositories(pool) {
  return {
    hivesRepository: createHivesRepository(pool),
    inspectionsRepository: createInspectionsRepository(pool),
    measuresRepository: createMeasuresRepository(pool),
    usersRepository: createUsersRepository(pool)
  };
}
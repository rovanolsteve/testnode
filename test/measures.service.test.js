import { test } from "node:test";
import assert from "node:assert/strict";

import { createMeasuresService } from "../src/services/measures.service.js";
import { ValidationError, NotFoundError } from "../src/errors.js";

const validMeasure = {
  timestamp: "2026-11-29T10:00:00Z",
  weight_kg: 36.8
};

const testUser = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  role: "admin",
  site_id: null
};

function createFakeMeasuresRepository() {
  return {
    added: [],

    async create(measure) {
      this.added.push(measure);
      return measure;
    }
  };
}

const fakeHivesService = {
  async getById(user, id) {
    if (id !== "SN-CASA-001") {
      throw new NotFoundError("Ruche introuvable.");
    }

    return { id };
  }
};

test("refuse une mesure lorsque la ruche n'existe pas", async () => {
  const measuresRepository = createFakeMeasuresRepository();

  const service = createMeasuresService({
    hivesService: fakeHivesService,
    measuresRepository
  });

  await assert.rejects(
    service.add(testUser, "SN-INCONNUE", validMeasure),
    NotFoundError
  );

  assert.equal(measuresRepository.added.length, 0);
});

test("refuse une trame qui désigne une autre ruche que le chemin", async () => {
  const measuresRepository = createFakeMeasuresRepository();

  const service = createMeasuresService({
    hivesService: fakeHivesService,
    measuresRepository
  });

  await assert.rejects(
    service.add(testUser, "SN-CASA-001", {
      ...validMeasure,
      hive_id: "SN-CASA-002"
    }),
    ValidationError
  );

  assert.equal(measuresRepository.added.length, 0);
});
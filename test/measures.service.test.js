import { test } from "node:test";
import assert from "node:assert/strict";

import { createMeasuresService } from "../src/services/measures.service.js";
import { ValidationError, NotFoundError } from "../src/errors.js";


const fakeHivesService = {
  async getById(user, id) {
    if (id !== "SN-CASA-001") {
      throw new NotFoundError("Ruche introuvable.");
    }
    return { id };
  }
};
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
      const existing = this.added.find(
        item =>
          item.hive_id === measure.hive_id &&
          item.timestamp === measure.timestamp
      );

      if (existing) {
        return {
          measure: existing,
          created: false
        };
      }

      this.added.push(measure);

      return {
        measure,
        created: true
      };
    }
  };
}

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

test("refuse une trame qui dÃ©signe une autre ruche que le chemin", async () => {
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
test("une mesure envoyÃ©e deux fois ne crÃ©e pas de doublon", async () => {
  const measuresRepository = createFakeMeasuresRepository();

  const service = createMeasuresService({
    hivesService: fakeHivesService,
    measuresRepository
  });

  const first = await service.add(
    testUser,
    "SN-CASA-001",
    validMeasure
  );

  const second = await service.add(
    testUser,
    "SN-CASA-001",
    validMeasure
  );

  assert.equal(first.created, true);
  assert.equal(second.created, false);
  assert.equal(measuresRepository.added.length, 1);
});

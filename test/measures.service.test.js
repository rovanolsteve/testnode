
import { test } from "node:test";
import assert from "node:assert/strict";
import { createMeasuresService } from "../src/services/measures.service.js";
import { ValidationError } from "../src/errors.js";

test("refuse un poids hors de sa plage physique", async () => {
  const stored = [];

  const hivesService = {
    getById(id) {
      return { id };
    }
  };

  const measuresRepository = {
    create(measure) {
      stored.push(measure);
      return measure;
    },
    findByHiveId(hiveId) {
      return stored.filter(measure => measure.hive_id === hiveId);
    }
  };

  const service = createMeasuresService({
    hivesService,
    measuresRepository
  });

  await assert.rejects(
    async () => service.add("SN-CASA-001", {
      timestamp: "2026-11-29T10:00:00Z",
      weight_kg: 500
    }),
    ValidationError
  );

  assert.equal(stored.length, 0);
});

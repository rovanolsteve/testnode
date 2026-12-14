import { test } from "node:test";
import assert from "node:assert/strict";

import { createInspectionsService } from "../src/services/inspections.service.js";

const testUser = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  role: "apiculteur"
};

const hiveId = "SN-CASA-001";

const baseInspection = {
  id: "550e8400-e29b-41d4-a716-446655440001",
  hive_id: hiveId,
  inspected_at: "2026-11-29T10:00:00Z",
  colony_status: "healthy",
  queen_present: true,
  observations: "Colonie en bonne santé"
};

function createFakeRepository() {
  const data = new Map();

  return {
    data,

    async insertIfAbsent(inspection) {
      if (data.has(inspection.id)) {
        return {
          inspection: data.get(inspection.id),
          created: false
        };
      }

      const saved = {
        ...inspection,
        version: 1
      };

      data.set(saved.id, saved);

      return {
        inspection: saved,
        created: true
      };
    },

    async findById(id) {
      return data.get(id) ?? null;
    },

    async findByHiveId(id) {
      return [...data.values()].filter(
        inspection => inspection.hive_id === id
      );
    },

    async updateIfVersion(inspection, expectedVersion) {
      const current = data.get(inspection.id);

      if (!current || current.version !== expectedVersion) {
        return null;
      }

      const updated = {
        ...current,
        inspected_at: inspection.inspected_at,
        colony_status: inspection.colony_status,
        queen_present: inspection.queen_present,
        observations: inspection.observations,
        version: current.version + 1
      };

      data.set(updated.id, updated);

      return updated;
    }
  };
}

const fakeHivesService = {
  async getById(user, id) {
    return { id };
  }
};

function createService(repository) {
  return createInspectionsService({
    hivesService: fakeHivesService,
    inspectionsRepository: repository
  });
}

test("une première synchronisation crée une inspection", async () => {
  const repository = createFakeRepository();
  const service = createService(repository);

  const result = await service.syncOne(testUser, baseInspection);

  assert.equal(result.status, "created");
  assert.equal(result.version, 1);
  assert.equal(repository.data.size, 1);
});

test("une synchronisation répétée ne crée pas de doublon", async () => {
  const repository = createFakeRepository();
  const service = createService(repository);

  await service.syncOne(testUser, baseInspection);

  const result = await service.syncOne(testUser, baseInspection);

  assert.equal(result.status, "unchanged");
  assert.equal(result.version, 1);
  assert.equal(repository.data.size, 1);
});

test("une inspection est mise à jour avec la bonne version", async () => {
  const repository = createFakeRepository();
  const service = createService(repository);

  await service.syncOne(testUser, baseInspection);

  const result = await service.syncOne(testUser, {
    ...baseInspection,
    version: 1,
    observations: "Nouvelle observation"
  });

  assert.equal(result.status, "updated");
  assert.equal(result.version, 2);
});

test("une ancienne version provoque un conflit", async () => {
  const repository = createFakeRepository();
  const service = createService(repository);

  await service.syncOne(testUser, baseInspection);

  await service.syncOne(testUser, {
    ...baseInspection,
    version: 1,
    observations: "Modification"
  });

  const result = await service.syncOne(testUser, {
    ...baseInspection,
    version: 1,
    observations: "Ancienne modification"
  });

  assert.equal(result.status, "conflict");
  assert.equal(result.version, 2);
  assert.equal(repository.data.size, 1);
});
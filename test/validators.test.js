import { test } from "node:test";
import assert from "node:assert/strict";

import { validate } from "../src/middlewares/validate.js";
import {
  measureSchema,
  inspectionSchema,
  paginationSchema
} from "../src/validators/schemas.js";

import { ValidationError } from "../src/errors.js";

function run(schema, data, source = "body") {
  const req = { [source]: data };

  validate(schema, source)(req, {}, () => {});

  return req.validated;
}

test("refuse un poids hors de sa plage physique", () => {
  assert.throws(
    () => run(measureSchema, {
      timestamp: "2026-10-31T00:00:00Z",
      weight_kg: 500
    }),
    ValidationError
  );
});

test("refuse une humidité supérieure à 100", () => {
  assert.throws(
    () => run(measureSchema, {
      timestamp: "2026-10-31T00:00:00Z",
      weight_kg: 36.8,
      humidity_pct: 120
    }),
    ValidationError
  );
});

test("refuse les champs obligatoires manquants", () => {
  assert.throws(
    () => run(measureSchema, {}),
    ValidationError
  );
});

test("refuse un champ inconnu dans une inspection", () => {
  assert.throws(
    () => run(inspectionSchema, {
      id: "550e8400-e29b-41d4-a716-446655440000",
      inspected_at: "2026-11-01T09:00:00Z",
      colony_status: "forte",
      author_id: "x"
    }),
    ValidationError
  );
});

test("refuse une date d'inspection dans le futur", () => {
  assert.throws(
    () => run(inspectionSchema, {
      id: "550e8400-e29b-41d4-a716-446655440000",
      inspected_at: "2099-01-01T00:00:00Z",
      colony_status: "forte"
    }),
    ValidationError
  );
});

test("applique les valeurs par défaut de pagination", () => {
  const result = run(paginationSchema, {}, "query");

  assert.equal(result.limit, 50);
  assert.equal(result.offset, 0);
});
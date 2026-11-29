
import { ValidationError } from "../errors.js";

export function createMeasuresService({
  hivesService,
  measuresRepository
}) {
  return {
    add(hiveId, measure) {
      hivesService.getById(hiveId);

      if (!measure.timestamp || measure.weight_kg === undefined) {
        throw new ValidationError(
          "timestamp et weight_kg sont obligatoires."
        );
      }

      if (
        measure.hive_id &&
        measure.hive_id !== hiveId
      ) {
        throw new ValidationError(
          "Le hive_id ne correspond pas à la ruche demandée."
        );
      }

      const weight = Number(measure.weight_kg);

      if (!Number.isFinite(weight) || weight < 0 || weight > 150) {
        throw new ValidationError(
          "weight_kg doit être compris entre 0 et 150."
        );
      }

      const newMeasure = {
        ...measure,
        weight_kg: weight,
        hive_id: hiveId
      };

      return measuresRepository.create(newMeasure);
    },

    list(hiveId, limit = 50, offset = 0) {
      hivesService.getById(hiveId);

      if (!Number.isInteger(limit) || limit < 1 || limit > 500) {
        throw new ValidationError(
          "Le paramètre limit doit être un entier compris entre 1 et 500."
        );
      }

      if (!Number.isInteger(offset) || offset < 0) {
        throw new ValidationError(
          "Le paramètre offset doit être un entier positif ou nul."
        );
      }

      const items = measuresRepository
        .findByHiveId(hiveId)
        .sort(
          (a, b) =>
            new Date(b.timestamp).getTime() -
            new Date(a.timestamp).getTime()
        )
        .slice(offset, offset + limit);

      return { items, limit, offset };
    }
  };
}

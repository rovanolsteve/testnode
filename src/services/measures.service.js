import { ValidationError } from "../errors.js";

export function createMeasuresService({
  hivesService,
  measuresRepository
}) {
  return {
    async add(hiveId, measure) {
      // Vérifier que la ruche existe
      await hivesService.getById(hiveId);

      // Vérifier que le hive_id correspond à la ruche demandée
      if (measure.hive_id && measure.hive_id !== hiveId) {
        throw new ValidationError(
          "Le hive_id ne correspond pas à la ruche demandée."
        );
      }

      const newMeasure = {
        ...measure,
        hive_id: hiveId
      };

      return await measuresRepository.create(newMeasure);
    },

    async list(hiveId, limit = 50, offset = 0) {
      // Vérifier que la ruche existe
      await hivesService.getById(hiveId);

      const items = await measuresRepository.findByHiveId(
        hiveId,
        { limit, offset }
      );

      return { items, limit, offset };
    }
  };
}
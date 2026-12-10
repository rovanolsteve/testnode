import { ValidationError } from "../errors.js";

export function createMeasuresService({
  hivesService,
  measuresRepository
}) {
  return {
    async add(user, hiveId, measure) {
      // Vérifier que l'utilisateur peut accéder à cette ruche
      await hivesService.getById(user, hiveId);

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

      return measuresRepository.create(newMeasure);
    },

    async list(user, hiveId, limit = 50, offset = 0) {
      // Vérifier les droits d'accès à la ruche
      await hivesService.getById(user, hiveId);

      const items = await measuresRepository.findByHiveId(
        hiveId,
        { limit, offset }
      );

      return { items, limit, offset };
    }
  };
}

import { ValidationError } from "../errors.js";

export function createInspectionsService({
  hivesService,
  inspectionsRepository
}) {
  return {
    list(hiveId) {
      hivesService.getById(hiveId);
      return inspectionsRepository.findByHiveId(hiveId);
    },

    add(hiveId, data) {
      hivesService.getById(hiveId);

      const {
        id,
        inspected_at,
        colony_status,
        queen_present,
        observations
      } = data;

      if (!id || !inspected_at || !colony_status) {
        throw new ValidationError(
          "id, inspected_at et colony_status sont obligatoires."
        );
      }

      const validStatuses = ["forte", "normale", "faible", "morte"];

      if (!validStatuses.includes(colony_status)) {
        throw new ValidationError(
          "colony_status doit être forte, normale, faible ou morte."
        );
      }

      if (
        typeof id !== "string" ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
      ) {
        throw new ValidationError("id doit être un UUID valide.");
      }

      if (Number.isNaN(Date.parse(inspected_at))) {
        throw new ValidationError(
          "inspected_at doit être une date ISO 8601 valide."
        );
      }

      if (
        queen_present !== undefined &&
        typeof queen_present !== "boolean"
      ) {
        throw new ValidationError("queen_present doit être un booléen.");
      }

      if (
        observations !== undefined &&
        typeof observations !== "string"
      ) {
        throw new ValidationError("observations doit être un texte.");
      }

      const newInspection = {
        id,
        hive_id: hiveId,
        inspected_at,
        colony_status,
        ...(queen_present !== undefined && { queen_present }),
        ...(observations !== undefined && { observations })
      };

      return inspectionsRepository.create(newInspection);
    }
  };
}

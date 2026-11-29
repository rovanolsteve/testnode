
import { NotFoundError } from "../errors.js";

export function createHivesService({ hivesRepository }) {
  return {
    list(siteId) {
      const hives = hivesRepository.findAll();

      return siteId
        ? hives.filter(hive => hive.site_id === siteId)
        : hives;
    },

    getById(id) {
      const hive = hivesRepository.findById(id);

      if (!hive) {
        throw new NotFoundError("Ruche introuvable.");
      }

      return hive;
    }
  };
}

import { NotFoundError } from "../errors.js";

export function createHivesService({ hivesRepository }) {
  return {
    async list(siteId) {
      return hivesRepository.findAll(
        siteId ? { site_id: siteId } : {}
      );
    },

    async getById(id) {
      const hive = await hivesRepository.findById(id);

      if (!hive) {
        throw new NotFoundError("Ruche introuvable.");
      }

      return hive;
    }
  };
}
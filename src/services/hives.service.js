import { NotFoundError, ForbiddenError } from "../errors.js";

export function canAccessHive(user, hive) {
  if (user.role === "admin" || user.role === "gestionnaire") {
    return true;
  }

  if (user.role === "coordinateur") {
    return user.site_id === hive.site_id;
  }

  if (user.role === "apiculteur") {
    return user.id === hive.owner_id;
  }

  return false;
}

export function createHivesService({ hivesRepository }) {
  return {
    async list(user, { site_id } = {}) {
      if (user.role === "coordinateur") {
        if (site_id && site_id !== user.site_id) {
          throw new ForbiddenError("Accès interdit à ce site.");
        }

        return hivesRepository.findAll({
          site_id: user.site_id
        });
      }

      if (user.role === "apiculteur") {
        return hivesRepository.findAll({
          owner_id: user.id
        });
      }

      return hivesRepository.findAll(
        site_id ? { site_id } : {}
      );
    },

    async getById(user, id) {
      const hive = await hivesRepository.findById(id);

      if (!hive) {
        throw new NotFoundError("Ruche introuvable.");
      }

      if (!canAccessHive(user, hive)) {
        throw new ForbiddenError("Vous n'avez pas accès à cette ruche.");
      }

      return hive;
    }
  };
}
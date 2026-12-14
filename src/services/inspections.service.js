
import {
  AppError,
  ConflictError,
  ValidationError
} from "../errors.js";

export function createInspectionsService({
  hivesService,
  inspectionsRepository
}) {
  function toInspection(user, hiveId, data) {
    return {
      id: data.id,
      hive_id: hiveId,
      author_id: user.id,
      inspected_at: data.inspected_at,
      colony_status: data.colony_status,
      queen_present: data.queen_present ?? null,
      observations: data.observations ?? null
    };
  }

  return {
    async list(user, hiveId) {
      await hivesService.getById(user, hiveId);

      return inspectionsRepository.findByHiveId(hiveId);
    },

    async add(user, hiveId, data) {
      await hivesService.getById(user, hiveId);

      if (data.hive_id && data.hive_id !== hiveId) {
        throw new ValidationError(
          "Le hive_id ne correspond pas à la ruche demandée."
        );
      }

      const inspection = toInspection(user, hiveId, data);

      const result = await inspectionsRepository.insertIfAbsent(
        inspection
      );

      if (!result.created && result.inspection.hive_id !== hiveId) {
        throw new ConflictError(
          "Cet identifiant d'inspection est déjà utilisé pour une autre ruche."
        );
      }

      return result;
    },

    async syncOne(user, item) {
      try {
        await hivesService.getById(user, item.hive_id);

        const inspection = toInspection(
          user,
          item.hive_id,
          item
        );

        // Première synchronisation : aucune version fournie.
        if (item.version === undefined) {
          const result = await inspectionsRepository.insertIfAbsent(
            inspection
          );

          if (result.created) {
            return {
              id: item.id,
              status: "created",
              version: result.inspection.version
            };
          }

          if (result.inspection.hive_id !== item.hive_id) {
            return {
              id: item.id,
              status: "rejected",
              detail: "Cet identifiant appartient à une autre ruche."
            };
          }

          return {
            id: item.id,
            status: "unchanged",
            version: result.inspection.version
          };
        }

        // Mise à jour avec contrôle optimiste de version.
        const updated = await inspectionsRepository.updateIfVersion(
          inspection,
          item.version
        );

        if (updated) {
          return {
            id: item.id,
            status: "updated",
            version: updated.version
          };
        }

        // La mise à jour a échoué : vérifier la version serveur.
        const current = await inspectionsRepository.findById(item.id);

        if (!current || current.hive_id !== item.hive_id) {
          return {
            id: item.id,
            status: "rejected",
            detail: "Inspection introuvable ou inaccessible."
          };
        }

        return {
          id: item.id,
          status: "conflict",
          version: current.version,
          current,
          detail: `Version envoyée : ${item.version}. Version serveur : ${current.version}.`
        };
      } catch (error) {
        if (error instanceof AppError) {
          return {
            id: item.id,
            status: "rejected",
            detail: error.message
          };
        }

        throw error;
      }
    },

    async syncInspections(user, inspections) {
      const results = [];

      const summary = {
        created: 0,
        unchanged: 0,
        updated: 0,
        conflict: 0,
        rejected: 0
      };

      for (const item of inspections) {
        const result = await this.syncOne(user, item);

        results.push(result);
        summary[result.status]++;
      }

      return {
        summary,
        results
      };
    }
  };
}

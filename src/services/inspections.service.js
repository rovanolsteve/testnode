export function createInspectionsService({
  hivesService,
  inspectionsRepository
}) {
  return {
    async list(user, hiveId) {
      // Vérifier que l'utilisateur peut accéder à cette ruche
      await hivesService.getById(user, hiveId);

      return inspectionsRepository.findByHiveId(hiveId);
    },

    async add(user, hiveId, data) {
      // Vérifier les droits d'accès à la ruche
      await hivesService.getById(user, hiveId);

      const {
        id,
        inspected_at,
        colony_status,
        queen_present,
        observations
      } = data;

      const newInspection = {
        id,
        hive_id: hiveId,
        author_id: user.id,
        inspected_at,
        colony_status,
        ...(queen_present !== undefined && { queen_present }),
        ...(observations !== undefined && { observations })
      };

      return inspectionsRepository.create(newInspection);
    }
  };
}
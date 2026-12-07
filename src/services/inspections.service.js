export function createInspectionsService({
  hivesService,
  inspectionsRepository
}) {
  return {
    async list(hiveId) {
      await hivesService.getById(hiveId);

      return await inspectionsRepository.findByHiveId(hiveId);
    },

    async add(hiveId, data) {
      // Vérifier que la ruche existe
      await hivesService.getById(hiveId);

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
        inspected_at,
        colony_status,
        ...(queen_present !== undefined && { queen_present }),
        ...(observations !== undefined && { observations })
      };

      return await inspectionsRepository.create(newInspection);
    }
  };
}
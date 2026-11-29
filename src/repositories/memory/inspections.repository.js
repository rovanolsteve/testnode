
export function createInspectionsRepository() {
  const inspections = [];

  return {
    findByHiveId(hiveId) {
      return inspections.filter(
        inspection => inspection.hive_id === hiveId
      );
    },

    create(inspection) {
      inspections.push(inspection);
      return inspection;
    }
  };
}

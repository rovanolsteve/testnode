
export function createMeasuresRepository() {
  const measures = [];

  return {
    findByHiveId(hiveId) {
      return measures.filter(
        measure => measure.hive_id === hiveId
      );
    },

    create(measure) {
      measures.push(measure);
      return measure;
    }
  };
}

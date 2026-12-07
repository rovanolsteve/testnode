export function createHivesController({
  hivesService,
  measuresService,
  inspectionsService
}) {
  return {
    async listHives(req, res) {
      const hives = await hivesService.list(req.validated.site_id);
      res.status(200).json(hives);
    },

    async getHive(req, res) {
      const hive = await hivesService.getById(req.params.id);
      res.status(200).json(hive);
    },

    async addMeasure(req, res) {
      const measure = await measuresService.add(
        req.params.id,
        req.validated
      );

      res.status(201).json(measure);
    },

    async listMeasures(req, res) {
      const { limit, offset } = req.validated;

      const result = await measuresService.list(
        req.params.id,
        limit,
        offset
      );

      res.status(200).json(result);
    },

    async listInspections(req, res) {
      const inspections = await inspectionsService.list(req.params.id);
      res.status(200).json(inspections);
    },

    async addInspection(req, res) {
      const inspection = await inspectionsService.add(
        req.params.id,
        req.validated
      );

      res.status(201).json(inspection);
    }
  };
}
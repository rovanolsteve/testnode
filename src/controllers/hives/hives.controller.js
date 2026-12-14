export function createHivesController({
  hivesService,
  measuresService,
  inspectionsService
}) {
  return {
    async listHives(req, res) {
      const hives = await hivesService.list(
        req.user,
        req.validated
      );

      res.status(200).json(hives);
    },

    async getHive(req, res) {
      const hive = await hivesService.getById(
        req.user,
        req.params.id
      );

      res.status(200).json(hive);
    },

    async addMeasure(req, res) {
      const result = await measuresService.add(
        req.user,
        req.params.id,
        req.validated
      );

      res
        .status(result.created ? 201 : 200)
        .json(result.measure);
    },

    async listMeasures(req, res) {
      const { limit, offset } = req.validated;

      const result = await measuresService.list(
        req.user,
        req.params.id,
        limit,
        offset
      );

      res.status(200).json(result);
    },

    async listInspections(req, res) {
      const inspections = await inspectionsService.list(
        req.user,
        req.params.id
      );

      res.status(200).json(inspections);
    },

    async addInspection(req, res) {
      const result = await inspectionsService.add(
        req.user,
        req.params.id,
        req.validated
      );

      res
        .status(result.created ? 201 : 200)
        .json(result.inspection);
    }
  };
}

export function createHivesController({
  hivesService,
  measuresService,
  inspectionsService
}) {
  return {
    listHives(req, res, next) {
      try {
        res.status(200).json(
          hivesService.list(req.query.site_id)
        );
      } catch (error) {
        next(error);
      }
    },

    getHive(req, res, next) {
      try {
        res.status(200).json(
          hivesService.getById(req.params.id)
        );
      } catch (error) {
        next(error);
      }
    },

    addMeasure(req, res, next) {
      try {
        const measure = measuresService.add(
          req.params.id,
          req.body
        );

        res.status(201).json(measure);
      } catch (error) {
        next(error);
      }
    },

    listMeasures(req, res, next) {
      try {
        const { limit, offset } = req.query;

        const result = measuresService.list(
          req.params.id,
          limit === undefined ? 50 : Number(limit),
          offset === undefined ? 0 : Number(offset)
        );

        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    },

    listInspections(req, res, next) {
      try {
        res.status(200).json(
          inspectionsService.list(req.params.id)
        );
      } catch (error) {
        next(error);
      }
    },

    addInspection(req, res, next) {
      try {
        const inspection = inspectionsService.add(
          req.params.id,
          req.body
        );

        res.status(201).json(inspection);
      } catch (error) {
        next(error);
      }
    }
  };
}

export function createInspectionsController({
  inspectionsService
}) {
  return {
    async sync(req, res, next) {
      try {
        const result = await inspectionsService.syncInspections(
          req.user,
          req.validated.inspections
        );

        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    }
  };
}
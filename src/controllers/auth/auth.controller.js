export function createAuthController({ authService }) {
  return {
    async login(req, res, next) {
      try {
        const { email, password } = req.validated;
        const result = await authService.login(email, password);
        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    },

    async refresh(req, res, next) {
      try {
        const result = await authService.refresh(req.validated.refreshToken);
        res.status(200).json(result);
      } catch (error) {
        next(error);
      }
    },

    async register(req, res, next) {
      try {
        const result = await authService.register(req.validated);
        res.status(201).json(result);
      } catch (error) {
        next(error);
      }
    },

    async me(req, res, next) {
      try {
        res.status(200).json({ user: req.user });
      } catch (error) {
        next(error);
      }
    }
  };
}

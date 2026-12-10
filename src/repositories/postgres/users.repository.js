export function createUsersRepository(pool) {
  return {
    // Recherche un utilisateur par son adresse e-mail.
    // C'est la seule méthode qui récupère password_hash.
    async findByEmail(email) {
      const { rows } = await pool.query(
        `SELECT
          id,
          email,
          password_hash,
          role,
          site_id,
          failed_attempts,
          locked_until
         FROM users
         WHERE email = $1`,
        [email]
      );

      return rows[0] ?? null;
    },

    // Recherche un utilisateur par son identifiant.
    // Ne récupère jamais password_hash.
    async findById(id) {
      const { rows } = await pool.query(
        `SELECT
          id,
          email,
          role,
          site_id,
          created_at
         FROM users
         WHERE id = $1`,
        [id]
      );

      return rows[0] ?? null;
    },

    // Création d'un utilisateur.
    async create(user) {
      const { email, password_hash, role, site_id } = user;

      const { rows } = await pool.query(
        `INSERT INTO users (
          email,
          password_hash,
          role,
          site_id
        )
        VALUES ($1, $2, $3, $4)
        RETURNING
          id,
          email,
          role,
          site_id,
          created_at`,
        [email, password_hash, role, site_id ?? null]
      );

      return rows[0];
    },

    // Réinitialisation des tentatives échouées.
    async resetFailedLogins(id) {
      const { rows } = await pool.query(
        `UPDATE users
         SET failed_attempts = 0,
             locked_until = NULL
         WHERE id = $1
         RETURNING id, failed_attempts, locked_until`,
        [id]
      );

      return rows[0] ?? null;
    },

    // Enregistrement d'une tentative de connexion échouée.
    async recordFailedLogin(id, maxFailedLogins, lockMinutes) {
      const { rows } = await pool.query(
        `UPDATE users
         SET failed_attempts = failed_attempts + 1,
             locked_until = CASE
               WHEN failed_attempts + 1 >= $2
               THEN now() + ($3 * INTERVAL '1 minute')
               ELSE locked_until
             END
         WHERE id = $1
         RETURNING failed_attempts, locked_until`,
        [id, maxFailedLogins, lockMinutes]
      );

      return rows[0] ?? null;
    }
  };
}
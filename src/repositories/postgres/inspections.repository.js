export function createInspectionsRepository(pool) {
  return {
    async findByHiveId(hiveId) {
      const { rows } = await pool.query(
        `SELECT
          id,
          hive_id,
          author_id,
          inspected_at,
          queen_present,
          colony_status,
          observations,
          version,
          created_at,
          updated_at
         FROM inspections
         WHERE hive_id = $1
         ORDER BY inspected_at DESC`,
        [hiveId]
      );

      return rows;
    },

    async create(inspection) {
      const {
        id,
        hive_id,
        author_id,
        inspected_at,
        queen_present,
        colony_status,
        observations
      } = inspection;

      const { rows } = await pool.query(
        `INSERT INTO inspections (
          id,
          hive_id,
          author_id,
          inspected_at,
          queen_present,
          colony_status,
          observations
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING
          id,
          hive_id,
          author_id,
          inspected_at,
          queen_present,
          colony_status,
          observations,
          version,
          created_at,
          updated_at`,
        [
          id,
          hive_id,
          author_id,
          inspected_at,
          queen_present ?? null,
          colony_status,
          observations ?? null
        ]
      );

      return rows[0];
    }
  };
}
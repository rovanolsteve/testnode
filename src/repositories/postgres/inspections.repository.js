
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

    async findById(id) {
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
         WHERE id = $1`,
        [id]
      );

      return rows[0] ?? null;
    },

    async insertIfAbsent(inspection) {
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
        ON CONFLICT (id) DO NOTHING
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

      if (rows.length === 1) {
        return {
          inspection: rows[0],
          created: true
        };
      }

      return {
        inspection: await this.findById(id),
        created: false
      };
    },

    async updateIfVersion(inspection, expectedVersion) {
      const {
        id,
        hive_id,
        inspected_at,
        queen_present,
        colony_status,
        observations
      } = inspection;

      const { rows } = await pool.query(
        `UPDATE inspections
         SET
           inspected_at = $3,
           queen_present = $4,
           colony_status = $5,
           observations = $6,
           version = version + 1,
           updated_at = NOW()
         WHERE id = $1
           AND hive_id = $2
           AND version = $7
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
          inspected_at,
          queen_present ?? null,
          colony_status,
          observations ?? null,
          expectedVersion
        ]
      );

      return rows[0] ?? null;
    }
  };
}

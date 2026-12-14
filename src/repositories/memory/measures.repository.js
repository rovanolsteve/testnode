
export function createMeasuresRepository(pool) {
  return {
    async findByHiveId(hiveId, { limit = 50, offset = 0 } = {}) {
      const { rows } = await pool.query(
        `SELECT
          m.hive_id,
          h.site_id,
          m.measured_at AS timestamp,
          m.weight_kg,
          m.temp_internal_c,
          m.temp_external_c,
          m.humidity_pct,
          m.acoustic_activity_score,
          m.battery_pct,
          m.lat AS position_lat,
          m.lon AS position_lon
         FROM measures m
         JOIN hives h ON h.id = m.hive_id
         WHERE m.hive_id = $1
         ORDER BY m.measured_at DESC
         LIMIT $2 OFFSET $3`,
        [hiveId, limit, offset]
      );

      return rows;
    },

    async findOne(hiveId, timestamp) {
      const { rows } = await pool.query(
        `SELECT
          m.hive_id,
          h.site_id,
          m.measured_at AS timestamp,
          m.weight_kg,
          m.temp_internal_c,
          m.temp_external_c,
          m.humidity_pct,
          m.acoustic_activity_score,
          m.battery_pct,
          m.lat AS position_lat,
          m.lon AS position_lon
         FROM measures m
         JOIN hives h ON h.id = m.hive_id
         WHERE m.hive_id = $1
           AND m.measured_at = $2`,
        [hiveId, timestamp]
      );

      return rows[0] ?? null;
    },

    async create(measure) {
      const {
        hive_id,
        timestamp,
        weight_kg,
        temp_internal_c,
        temp_external_c,
        humidity_pct,
        acoustic_activity_score,
        battery_pct,
        position_lat,
        position_lon
      } = measure;

      const { rowCount } = await pool.query(
        `INSERT INTO measures (
          hive_id,
          measured_at,
          weight_kg,
          temp_internal_c,
          temp_external_c,
          humidity_pct,
          acoustic_activity_score,
          battery_pct,
          lat,
          lon
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        ON CONFLICT (hive_id, measured_at) DO NOTHING`,
        [
          hive_id,
          timestamp,
          weight_kg,
          temp_internal_c ?? null,
          temp_external_c ?? null,
          humidity_pct ?? null,
          acoustic_activity_score ?? null,
          battery_pct ?? null,
          position_lat ?? null,
          position_lon ?? null
        ]
      );

      return {
        measure: await this.findOne(hive_id, timestamp),
        created: rowCount === 1
      };
    }
  };
}

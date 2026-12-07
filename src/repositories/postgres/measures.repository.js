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

      const { rows } = await pool.query(
        `WITH inserted AS (
          INSERT INTO measures (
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
          RETURNING *
        )
        SELECT
          i.hive_id,
          h.site_id,
          i.measured_at AS timestamp,
          i.weight_kg,
          i.temp_internal_c,
          i.temp_external_c,
          i.humidity_pct,
          i.acoustic_activity_score,
          i.battery_pct,
          i.lat AS position_lat,
          i.lon AS position_lon
        FROM inserted i
        JOIN hives h ON h.id = i.hive_id`,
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

      return rows[0] ?? null;
    }
  };
}
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { config } from "../src/config.js";
import { createPool } from "../src/db.js";

const [mode = "ligne", ...options] = process.argv.slice(2);
const vider = options.includes("--vider");

if (!["ligne", "lot"].includes(mode)) {
  console.error("Usage : node --env-file=.env scripts/import-measures.js [ligne|lot] [--vider]");
  process.exit(1);
}

const siteId = "SN-CASA";
const date = "2026-10-31";
const nextDate = "2026-11-01";

const file = join(
  import.meta.dirname,
  "..",
  "data",
  `mesures-${siteId}-${date}.ndjson`
);

const insertSql = `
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
  VALUES
`;

function valuesFor(measure) {
  return [
    measure.hive_id,
    measure.timestamp,
    measure.weight_kg,
    measure.temp_internal_c,
    measure.temp_external_c,
    measure.humidity_pct,
    measure.acoustic_activity_score,
    measure.battery_pct,
    measure.position_lat,
    measure.position_lon
  ];
}

function buildInsert(measures) {
  const values = [];
  const placeholders = measures.map((measure, index) => {
    const row = valuesFor(measure);
    const start = index * row.length;

    values.push(...row);

    return `(${row.map((_, i) => `$${start + i + 1}`).join(", ")})`;
  });

  return {
    sql: insertSql + placeholders.join(", "),
    values
  };
}

async function viderJournee(client) {
  await client.query(
    `DELETE FROM measures m
     USING hives h
     WHERE m.hive_id = h.id
       AND h.site_id = $1
       AND m.measured_at >= $2
       AND m.measured_at < $3`,
    [siteId, `${date}T00:00:00Z`, `${nextDate}T00:00:00Z`]
  );
}

async function insererParLigne(pool, measures) {
  if (vider) {
    await viderJournee(pool);
  }

  for (const measure of measures) {
    const { sql, values } = buildInsert([measure]);
    await pool.query(sql + " RETURNING hive_id", values);
  }
}

async function insererParLot(pool, measures) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    if (vider) {
      await viderJournee(client);
    }

    const tailleLot = 500;

    for (let i = 0; i < measures.length; i += tailleLot) {
      const lot = measures.slice(i, i + tailleLot);
      const { sql, values } = buildInsert(lot);

      await client.query(sql, values);
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function main() {
  const content = await readFile(file, "utf8");
  const measures = content
    .split(/\r?\n/)
    .filter(Boolean)
    .map(line => JSON.parse(line));

  const pool = createPool();

  try {
    await pool.query("SELECT 1");

    const debut = Date.now();

    if (mode === "ligne") {
      await insererParLigne(pool, measures);
    } else {
      await insererParLot(pool, measures);
    }

    const duree = ((Date.now() - debut) / 1000).toFixed(2);

    console.log(`${measures.length} mesures importées en mode ${mode}.`);
    console.log(`Durée : ${duree} secondes.`);
  } finally {
    await pool.end();
  }
}

main().catch(error => {
  console.error("Erreur pendant l'import :", error.message);
  process.exitCode = 1;
});
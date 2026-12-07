import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  host: "127.0.0.1",
  port: 5432,
  user: "postgres",
  password: "admin123",
  database: "testdb"
});

pool.on("connect", () => {
  console.log("Connexion à PostgreSQL réussie !");
});

pool.on("error", (err) => {
  console.error("Erreur PostgreSQL :", err);
});

export default pool;
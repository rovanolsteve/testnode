import pool from "./database/db.js";

console.log("Hôte :", pool.options.host);
console.log("Port :", pool.options.port);
console.log("Utilisateur :", pool.options.user);
console.log("Base :", pool.options.database);
console.log("Mot de passe :", pool.options.password === "admin123" ? "Correct" : "Différent");

async function testConnection() {
  try {
    const result = await pool.query("SELECT NOW()");
    console.log("Connexion réussie !");
    console.log(result.rows[0]);
  } catch (error) {
    console.error("Erreur :", error.message);
  } finally {
    await pool.end();
  }
}

testConnection();
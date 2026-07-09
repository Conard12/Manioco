const Database = require('better-sqlite3');
const db = new Database('c:/Users/PC/afrigari/backend/database.sqlite');

console.log("=== ROOT DB TABLES ===");
try {
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log(tables);
  if (tables.length > 0) {
    console.log("\n=== LATEST ORDERS IN ROOT DB ===");
    const orders = db.prepare("SELECT id, customerId, storeId, totalAmount, status, createdAt FROM \"orders\" ORDER BY createdAt DESC LIMIT 10").all();
    console.log(orders);
  }
} catch (e) {
  console.error("Error with root db:", e.message);
}

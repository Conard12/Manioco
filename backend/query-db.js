const Database = require('better-sqlite3');
const db = new Database('c:/Users/PC/afrigari/backend/data/database.sqlite');

try {
  // Get admin's password hash
  const admin = db.prepare("SELECT password FROM \"users\" WHERE email = ?").get('admin@afrigari.com');
  if (admin) {
    console.log("Admin password hash:", admin.password);
    
    // Update client1@gmail.com password hash to match
    const result = db.prepare("UPDATE \"users\" SET password = ? WHERE email = ?").run(admin.password, 'client1@gmail.com');
    console.log("Updated client1@gmail.com password. Changes:", result.changes);
  } else {
    console.log("Admin not found.");
  }
} catch (e) {
  console.error("Error updating password:", e.message);
}

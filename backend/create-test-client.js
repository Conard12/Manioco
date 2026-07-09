const bcrypt = require('bcrypt');
const Database = require('better-sqlite3');

async function main() {
  const hash = await bcrypt.hash('password', 10);
  console.log("Generated bcrypt hash:", hash);
  
  const db = new Database('c:/Users/PC/afrigari/backend/data/database.sqlite');
  db.prepare("UPDATE \"users\" SET password = ? WHERE email = ?").run(hash, 'testclient@afrigari.com');
  console.log("Updated testclient@afrigari.com password");
  
  // Verify
  const user = db.prepare("SELECT id, email, password, role FROM \"users\" WHERE email = ?").get('testclient@afrigari.com');
  console.log("User:", user);
  
  const match = await bcrypt.compare('password', user.password);
  console.log("Password matches:", match);
}

main().catch(console.error);

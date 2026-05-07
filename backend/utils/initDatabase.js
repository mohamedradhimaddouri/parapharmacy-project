/**
 * Database Initialization Utility
 * Run with: node utils/initDatabase.js
 *
 * This script creates the database, all tables, and seeds initial data
 * including default users with properly hashed passwords.
 */
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDatabase() {
  let connection;
  try {
    console.log('🔄 Connecting to MySQL...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true
    });

    console.log('✅ Connected to MySQL');
    console.log('🔄 Reading schema file...');

    const schemaPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    console.log('🔄 Executing schema...');
    await connection.query(schema);
    console.log('✅ Schema created successfully');

    // Update default users with proper bcrypt hashes for "Password123!"
    const hashedPassword = await bcrypt.hash('Password123!', 10);
    await connection.query(
      `UPDATE parapharmacy_db.users SET password = ? WHERE email IN (?, ?, ?)`,
      [hashedPassword, 'admin@parapharmacy.com', 'manager@parapharmacy.com', 'client@parapharmacy.com']
    );
    console.log('✅ Default users password set to: Password123!');

    console.log('\n🎉 Database initialized successfully!');
    console.log('\n📝 Default credentials:');
    console.log('   Admin:   admin@parapharmacy.com   / Password123!');
    console.log('   Manager: manager@parapharmacy.com / Password123!');
    console.log('   Client:  client@parapharmacy.com  / Password123!');
  } catch (error) {
    console.error('❌ Error initializing database:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

initDatabase();

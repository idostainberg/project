const mysql = require('mysql2');



const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  database: process.env.DB_NAME || 'shop',
  password: process.env.DB_PASSWORD || 'ido123',
});

const db = pool.promise();

db.getConnection()
  .then(() => console.log('DB connected successfully!'))
  .catch((err) => console.log('DB connection failed:', err));

module.exports = db;

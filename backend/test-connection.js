const { Client } = require('pg');

const client = new Client({
  connectionString: "postgresql://arpit:password123@127.0.0.1:5433/alpha_crm"
});

async function testConnection() {
  try {
    await client.connect();
    console.log('Successfully connected to PostgreSQL!');
    const res = await client.query('SELECT NOW()');
    console.log('Query result:', res.rows[0]);
    await client.end();
  } catch (err) {
    console.error('Connection error:', err.stack);
    process.exit(1);
  }
}

testConnection();

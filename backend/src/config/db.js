const { Pool } = require("pg");

const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: "postgres",
  database: "multi_tenant_saas",
  port: 5432,
});

module.exports = pool;
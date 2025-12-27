const pool = require("../config/db");
const { hashPassword, comparePassword } = require("../utils/hash");
const { generateToken } = require("../utils/jwt");

exports.registerTenant = async (payload) => {
  const { tenantName, subdomain, adminEmail, adminPassword, adminFullName } = payload;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const tenantRes = await client.query(
      "INSERT INTO tenants(name, subdomain) VALUES($1,$2) RETURNING id",
      [tenantName, subdomain]
    );

    const passwordHash = await hashPassword(adminPassword);

    const userRes = await client.query(
      `INSERT INTO users(email, password_hash, full_name, role, tenant_id)
       VALUES($1,$2,$3,'tenant_admin',$4)
       RETURNING id, email, full_name, role`,
      [adminEmail, passwordHash, adminFullName, tenantRes.rows[0].id]
    );

    await client.query("COMMIT");

    return {
      tenantId: tenantRes.rows[0].id,
      admin: userRes.rows[0],
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
};

exports.login = async ({ email, password }) => {
  const userRes = await pool.query(
    "SELECT * FROM users WHERE email=$1",
    [email]
  );

  if (!userRes.rows.length) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }

  const user = userRes.rows[0];
  const valid = await comparePassword(password, user.password_hash);

  if (!valid) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }

  const token = generateToken({
    userId: user.id,
    tenantId: user.tenant_id,
    role: user.role,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role,
    },
    token,
  };
};

exports.getCurrentUser = async (userId) => {
  const query = `
    SELECT u.id, u.email, u.full_name, u.role, u.is_active,
           t.id AS tenant_id, t.name AS tenant_name, t.subdomain, 
           t.subscription_plan, t.max_users, t.max_projects
    FROM users u
    JOIN tenants t ON u.tenant_id = t.id
    WHERE u.id = $1
  `;

  const result = await pool.query(query, [userId]);

  if (!result.rows.length) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  const row = result.rows[0];

  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    isActive: row.is_active,
    tenant: {
      id: row.tenant_id,
      name: row.tenant_name,
      subdomain: row.subdomain,
      subscriptionPlan: row.subscription_plan,
      maxUsers: row.max_users,
      maxProjects: row.max_projects
    }
  };
};
const pool = require("../config/db");

const logAction = async ({ userId, tenantId, action, entity }) => {
  try {
    await pool.query(
      `INSERT INTO audit_logs(user_id, tenant_id, action, entity, created_at)
       VALUES ($1, $2, $3, $4, NOW())`,
      [userId, tenantId, action, entity]
    );
  } catch (err) {
    console.error("Failed to log audit action:", err);
  }
};

module.exports = { logAction };
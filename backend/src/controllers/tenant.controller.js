const pool = require("../config/db");
const { hashPassword } = require("../utils/hash");

/* =========================
   API 5 – Get Tenant Details
========================= */
exports.getTenantDetails = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { role, tenantId: userTenantId } = req.user;

    if (role !== "super_admin" && userTenantId !== parseInt(tenantId)) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const tenantRes = await pool.query(
      `SELECT id, name, subdomain, subscription_plan, max_users, max_projects, created_at
       FROM tenants
       WHERE id = $1`,
      [tenantId]
    );

    if (!tenantRes.rows.length) {
      return res.status(404).json({ message: "Tenant not found" });
    }

    // Optional: add stats like total users/projects if needed
    const statsRes = await pool.query(
      `SELECT 
        (SELECT COUNT(*) FROM users WHERE tenant_id = $1) AS total_users,
        (SELECT COUNT(*) FROM projects WHERE tenant_id = $1) AS total_projects
      `,
      [tenantId]
    );

    const tenant = tenantRes.rows[0];
    tenant.stats = statsRes.rows[0];

    res.json({ success: true, data: tenant });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   API 6 – Update Tenant
========================= */
exports.updateTenant = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { role, tenantId: userTenantId, userId } = req.user;

    if (role === "tenant_admin" && userTenantId !== parseInt(tenantId)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const allowedTenantAdmin = ["name"];
    const allowedSuperAdmin = ["name", "subscription_plan", "max_users", "max_projects"];

    const updates = [];
    const values = [];
    let index = 1;

    for (const key in req.body) {
      if (role === "tenant_admin" && !allowedTenantAdmin.includes(key)) {
        return res.status(403).json({ message: "Tenant admin can only update name" });
      }
      if (role === "super_admin" && !allowedSuperAdmin.includes(key)) continue;

      updates.push(`${key} = $${index}`);
      values.push(req.body[key]);
      index++;
    }

    if (!updates.length) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    values.push(tenantId);

    const result = await pool.query(
      `UPDATE tenants
       SET ${updates.join(", ")}, updated_at = NOW()
       WHERE id = $${index}
       RETURNING id, name, subscription_plan, max_users, max_projects, updated_at`,
      values
    );

    // Audit log
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [userId, "UPDATE_TENANT", "tenant", tenantId]
    );

    res.json({ success: true, message: "Tenant updated successfully", data: result.rows[0] });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   API 7 – List All Tenants
========================= */
exports.listTenants = async (req, res) => {
  try {
    const { role } = req.user;
    if (role === "super_admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    let { page = 1, limit = 10, status, subscriptionPlan } = req.query;
    page = parseInt(page);
    limit = Math.min(parseInt(limit), 100);
    const offset = (page - 1) * limit;

    const filters = [];
    const values = [];
    let idx = 1;

    if (status) {
      filters.push(`status = $${idx++}`);
      values.push(status);
    }

    if (subscriptionPlan) {
      filters.push(`subscription_plan = $${idx++}`);
      values.push(subscriptionPlan);
    }

    const whereClause = filters.length ? `WHERE ${filters.join(" AND ")}` : "";

    const tenantsRes = await pool.query(
      `SELECT id, name, subdomain, subscription_plan, max_users, max_projects, created_at
       FROM tenants
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...values, limit, offset]
    );

    // Count total tenants for pagination
    const countRes = await pool.query(`SELECT COUNT(*) FROM tenants ${whereClause}`, values);
    const totalTenants = parseInt(countRes.rows[0].count);
    const totalPages = Math.ceil(totalTenants / limit);

    // Add totalUsers and totalProjects per tenant
    for (let tenant of tenantsRes.rows) {
      const statsRes = await pool.query(
        `SELECT 
           (SELECT COUNT(*) FROM users WHERE tenant_id = $1) AS total_users,
           (SELECT COUNT(*) FROM projects WHERE tenant_id = $1) AS total_projects`,
        [tenant.id]
      );
      tenant.totalUsers = statsRes.rows[0].total_users;
      tenant.totalProjects = statsRes.rows[0].total_projects;
    }

    res.json({
      success: true,
      data: {
        tenants: tenantsRes.rows,
        pagination: { totalPages, totalTenants, limit, currentPage: page }
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   API 8 – Add User to Tenant
========================= */
exports.addUserToTenant = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { role, tenantId: userTenantId, userId } = req.user;
    const { email, password, fullName, role: newUserRole = "user" } = req.body;

    // Authorization: only tenant_admin
    if (role !== "tenant_admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (userTenantId !== parseInt(tenantId)) {
      return res.status(403).json({ message: "Tenant admin can only add users to own tenant" });
    }

    // Check max users limit
    const tenantRes = await pool.query(
      `SELECT max_users FROM tenants WHERE id = $1`,
      [tenantId]
    );
    const maxUsers = tenantRes.rows[0].max_users;

    const userCountRes = await pool.query(
      `SELECT COUNT(*) FROM users WHERE tenant_id = $1`,
      [tenantId]
    );
    if (parseInt(userCountRes.rows[0].count) >= maxUsers) {
      return res.status(403).json({ message: "User limit reached for this tenant" });
    }

    // Check email uniqueness in tenant
    const emailRes = await pool.query(
      `SELECT * FROM users WHERE tenant_id = $1 AND email = $2`,
      [tenantId, email]
    );
    if (emailRes.rows.length) {
      return res.status(409).json({ message: "Email already exists in this tenant" });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Insert user
    const newUserRes = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role, tenant_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, full_name, role, tenant_id, is_active, created_at`,
      [email, passwordHash, fullName, newUserRole, tenantId]
    );

    // Audit log
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [userId, "ADD_USER", "user", newUserRes.rows[0].id]
    );

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: newUserRes.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

/* =========================
   API 9 – List Tenant Users
========================= */
exports.listTenantUsers = async (req, res) => {
  try {
    const { tenantId } = req.params;
    const { role, tenantId: userTenantId } = req.user;

    // Authorization: user must belong to this tenant
    if (role !== "super_admin" && userTenantId !== parseInt(tenantId)) {
      return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    // Query params
    const search = req.query.search || "";
    const filterRole = req.query.role || null;
    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);
    const offset = (page - 1) * limit;

    let whereClauses = ["tenant_id = $1"];
    let values = [tenantId];
    let idx = 2;

    if (search) {
      whereClauses.push(`(full_name ILIKE $${idx} OR email ILIKE $${idx})`);
      values.push(`%${search}%`);
      idx++;
    }

    if (filterRole) {
      whereClauses.push(`role = $${idx}`);
      values.push(filterRole);
      idx++;
    }

    const whereQuery = whereClauses.length ? `WHERE ${whereClauses.join(" AND ")}` : "";

    // Total count for pagination
    const countResult = await pool.query(`SELECT COUNT(*) FROM users ${whereQuery}`, values);
    const total = parseInt(countResult.rows[0].count);

    // Fetch paginated users
    const usersResult = await pool.query(
      `SELECT id, email, full_name AS "fullName", role, is_active AS "isActive", created_at AS "createdAt"
       FROM users
       ${whereQuery}
       ORDER BY created_at DESC
       LIMIT $${idx} OFFSET $${idx + 1}`,
      [...values, limit, offset]
    );

    res.json({
      success: true,
      data: {
        users: usersResult.rows,
        total,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          limit
        }
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

/* =========================
   API 10 – Update User
========================= */
exports.updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role: currentRole, tenantId: currentTenantId, userId: currentUserId } = req.user;
    const { fullName, role, isActive } = req.body;

    // Fetch target user
    const userRes = await pool.query(`SELECT id, tenant_id FROM users WHERE id = $1`, [userId]);
    if (!userRes.rows.length) return res.status(404).json({ success: false, message: "User not found" });

    const targetUser = userRes.rows[0];

    // Authorization: must belong to same tenant or super_admin
    if (currentTenantId !== targetUser.tenant_id && currentRole !== "super_admin") {
      return res.status(403).json({ success: false, message: "Unauthorized access" });
    }

    const updates = [];
    const values = [];
    let idx = 1;

    // Users can update their own fullName
    if (fullName && (currentUserId === parseInt(userId) || currentRole === "tenant_admin")) {
      updates.push(`full_name = $${idx++}`);
      values.push(fullName);
    }

    // Only tenant_admin can update role and isActive
    if (currentRole === "tenant_admin") {
      if (role) {
        updates.push(`role = $${idx++}`);
        values.push(role);
      }
      if (typeof isActive !== "undefined") {
        updates.push(`is_active = $${idx++}`);
        values.push(isActive);
      }
    }

    if (!updates.length) return res.status(400).json({ success: false, message: "No valid fields to update" });

    values.push(userId);

    const result = await pool.query(
      `UPDATE users
       SET ${updates.join(", ")}, updated_at = NOW()
       WHERE id = $${idx}
       RETURNING id, full_name AS "fullName", role, updated_at AS "updatedAt"`,
      values
    );

    // Audit log
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [currentUserId, "UPDATE_USER", "user", userId]
    );

    res.json({
      success: true,
      message: "User updated successfully",
      data: result.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role, userId: currentUserId, tenantId } = req.user;

    if (role !== "tenant_admin") {
      return res.status(403).json({ message: "Forbidden" });
    }

    if (parseInt(userId) === currentUserId) {
      return res.status(403).json({ message: "Cannot delete yourself" });
    }

    // Check if user exists and belongs to tenant
    const userRes = await pool.query(
      `SELECT * FROM users WHERE id = $1 AND tenant_id = $2`,
      [userId, tenantId]
    );

    if (!userRes.rows.length) {
      return res.status(404).json({ message: "User not found" });
    }

    // Optional: Set assigned_to = NULL in tasks assigned to this user
    await pool.query(
      `UPDATE tasks SET assigned_to = NULL WHERE assigned_to = $1`,
      [userId]
    );

    // Delete user
    await pool.query(`DELETE FROM users WHERE id = $1`, [userId]);

    // Audit log
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [currentUserId, "DELETE_USER", "user", userId]
    );

    res.json({ success: true, message: "User deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.createProject = async (req, res) => {
  try {
    const { name, description = "", status = "active" } = req.body;
    const { tenantId, userId } = req.user;

    if (!name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    // Check maxProjects limit
    const tenantRes = await pool.query(
      `SELECT max_projects FROM tenants WHERE id = $1`,
      [tenantId]
    );
    const maxProjects = tenantRes.rows[0].max_projects;

    const projectCountRes = await pool.query(
      `SELECT COUNT(*) FROM projects WHERE tenant_id = $1`,
      [tenantId]
    );

    if (parseInt(projectCountRes.rows[0].count) >= maxProjects) {
      return res.status(403).json({ message: "Project limit reached" });
    }

    // Insert project
    const projectRes = await pool.query(
      `INSERT INTO projects (tenant_id, created_by, name, description, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, tenant_id, name, description, status, created_by, created_at`,
      [tenantId, userId, name, description, status]
    );

    // Audit log
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [userId, "CREATE_PROJECT", "project", projectRes.rows[0].id]
    );

    res.status(201).json({ success: true, data: projectRes.rows[0] });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
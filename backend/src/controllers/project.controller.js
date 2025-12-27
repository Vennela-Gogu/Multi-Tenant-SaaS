const pool = require("../config/db");

exports.createProject = async (req, res) => {
  try {
    const { name, description = "", status = "active" } = req.body;
    const { tenantId, userId } = req.user;

    if (!name) {
      return res.status(400).json({ message: "Project name is required" });
    }

    // Check max_projects limit
    const tenantRes = await pool.query(
      `SELECT max_projects FROM tenants WHERE id = $1`,
      [tenantId]
    );

    const maxProjects = tenantRes.rows[0].max_projects;

    const countRes = await pool.query(
      `SELECT COUNT(*) FROM projects WHERE tenant_id = $1`,
      [tenantId]
    );

    if (parseInt(countRes.rows[0].count) >= maxProjects) {
      return res.status(403).json({ message: "Project limit reached" });
    }

    const projectRes = await pool.query(
      `INSERT INTO projects (tenant_id, created_by, name, description, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, tenant_id, name, description, status, created_by, created_at`,
      [tenantId, userId, name, description, status]
    );

    res.status(201).json({
      success: true,
      data: projectRes.rows[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.listProjects = async (req, res) => {
  try {
    const { tenantId } = req.user;
    const { status, search, page = 1, limit = 20 } = req.query;

    const offset = (page - 1) * limit;

    let whereClause = `WHERE p.tenant_id = $1`;
    let values = [tenantId];
    let idx = 2;

    if (status) {
      whereClause += ` AND p.status = $${idx++}`;
      values.push(status);
    }

    if (search) {
      whereClause += ` AND LOWER(p.name) LIKE $${idx++}`;
      values.push(`%${search.toLowerCase()}%`);
    }

    const projectsQuery = `
      SELECT
        p.id,
        p.name,
        p.description,
        p.status,
        p.created_at,
        u.full_name AS created_by,
        (
          SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id
        ) AS task_count,
        (
          SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id AND t.status = 'completed'
        ) AS completed_task_count
      FROM projects p
      JOIN users u ON u.id = p.created_by
      ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT $${idx++} OFFSET $${idx}
    `;

    values.push(limit, offset);

    const projectsRes = await pool.query(projectsQuery, values);

    const countRes = await pool.query(
      `SELECT COUNT(*) FROM projects p ${whereClause}`,
      values.slice(0, idx - 2)
    );

    res.json({
      success: true,
      data: {
        projects: projectsRes.rows,
        total: parseInt(countRes.rows[0].count),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(countRes.rows[0].count / limit),
          limit: parseInt(limit)
        }
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, description, status } = req.body;
    const { userId, tenantId, role } = req.user;

    // Fetch project
    const projectRes = await pool.query(
      `SELECT * FROM projects WHERE id = $1 AND tenant_id = $2`,
      [projectId, tenantId]
    );

    if (!projectRes.rows.length) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = projectRes.rows[0];

    // Authorization
    if (role !== "tenant_admin" && project.created_by !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updatedRes = await pool.query(
      `UPDATE projects
       SET
         name = COALESCE($1, name),
         description = COALESCE($2, description),
         status = COALESCE($3, status)
       WHERE id = $4
       RETURNING id, name, description, status, created_at`,
      [name, description, status, projectId]
    );

    // Audit log
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [userId, "UPDATE_PROJECT", "project", projectId]
    );

   res.json({
  success: true,
  message: "Project updated successfully",
  data: {
    id: updatedRes.rows[0].id,
    name: updatedRes.rows[0].name,
    description: updatedRes.rows[0].description,
    status: updatedRes.rows[0].status,
    updatedAt: new Date().toISOString() // logical update time
  }
});

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { tenantId, userId, role } = req.user; // ✅ FIXED

    console.log("projectId:", projectId);
    console.log("tenantId from JWT:", tenantId);
    console.log("Deleting project", projectId, "for tenant", tenantId);

    const projectRes = await pool.query(
      `SELECT id, created_by FROM projects
       WHERE id = $1 AND tenant_id = $2`,
      [projectId, tenantId]
    );

    if (!projectRes.rows.length) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = projectRes.rows[0];

    if (role !== "tenant_admin" && project.created_by !== userId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    await pool.query(`DELETE FROM tasks WHERE project_id = $1`, [projectId]);
    await pool.query(`DELETE FROM projects WHERE id = $1`, [projectId]);

    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [userId, "DELETE_PROJECT", "project", projectId]
    );

    res.json({ success: true, message: "Project deleted successfully" });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
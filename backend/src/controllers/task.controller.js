const pool = require("../config/db");

exports.createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description = "", assignedTo = null, priority = "medium", dueDate = null } = req.body;
    const { tenantId: userTenantId, userId } = req.user;

    // Validate required fields
    if (!title) {
      return res.status(400).json({ message: "Task title is required" });
    }

    // Check project exists and belongs to user's tenant
    const projectRes = await pool.query(
      `SELECT id, tenant_id FROM projects WHERE id = $1`,
      [projectId]
    );

    if (!projectRes.rows.length) {
      return res.status(404).json({ message: "Project not found" });
    }

    const project = projectRes.rows[0];

    if (project.tenant_id !== userTenantId) {
      return res.status(403).json({ message: "Project doesn't belong to your tenant" });
    }

    // If assignedTo is provided, check if user belongs to same tenant
    if (assignedTo) {
      const userRes = await pool.query(
        `SELECT id FROM users WHERE id = $1 AND tenant_id = $2`,
        [assignedTo, userTenantId]
      );
      if (!userRes.rows.length) {
        return res.status(400).json({ message: "Assigned user doesn't belong to the same tenant" });
      }
    }

    // Insert task
    const taskRes = await pool.query(
      `INSERT INTO tasks (project_id, tenant_id, title, description, status, priority, assigned_to, due_date, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING id, project_id, tenant_id, title, description, status, priority, assigned_to, due_date, created_at`,
      [projectId, userTenantId, title, description, "todo", priority, assignedTo, dueDate]
    );

    // Audit log
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, entity, entity_id)
       VALUES ($1, $2, $3, $4)`,
      [userId, "CREATE_TASK", "task", taskRes.rows[0].id]
    );

    res.status(201).json({ success: true, data: taskRes.rows[0] });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
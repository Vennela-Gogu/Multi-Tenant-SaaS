-- Migration: Create tasks table
-- Description: Stores tasks within projects with assignment and priority tracking

CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'todo' CHECK (status IN ('todo', 'in_progress', 'completed')),
    priority VARCHAR(50) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    due_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on tenant_id for fast tenant-based queries (critical for multi-tenant isolation)
CREATE INDEX idx_tasks_tenant_id ON tasks(tenant_id);

-- Create index on project_id for project-based queries
CREATE INDEX idx_tasks_project_id ON tasks(project_id);

-- Create composite index for common query patterns (tenant + project)
CREATE INDEX idx_tasks_tenant_project ON tasks(tenant_id, project_id);

-- Create index on assigned_to for user-based queries
CREATE INDEX idx_tasks_assigned_to ON tasks(assigned_to);

-- Create index on status for filtering
CREATE INDEX idx_tasks_status ON tasks(status);

-- Create index on priority for filtering
CREATE INDEX idx_tasks_priority ON tasks(priority);

-- Create index on due_date for date-based queries
CREATE INDEX idx_tasks_due_date ON tasks(due_date);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE tasks IS 'Stores tasks within projects';
COMMENT ON COLUMN tasks.id IS 'Primary key, UUID';
COMMENT ON COLUMN tasks.project_id IS 'Foreign key to projects table';
COMMENT ON COLUMN tasks.tenant_id IS 'Foreign key to tenants table (for multi-tenant isolation)';
COMMENT ON COLUMN tasks.title IS 'Task title';
COMMENT ON COLUMN tasks.description IS 'Task description';
COMMENT ON COLUMN tasks.status IS 'Task status: todo, in_progress, or completed';
COMMENT ON COLUMN tasks.priority IS 'Task priority: low, medium, or high';
COMMENT ON COLUMN tasks.assigned_to IS 'Foreign key to users table (task assignee, nullable)';
COMMENT ON COLUMN tasks.due_date IS 'Task due date (nullable)';

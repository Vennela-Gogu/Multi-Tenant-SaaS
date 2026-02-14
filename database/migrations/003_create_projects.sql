-- Migration: Create projects table
-- Description: Stores projects for each tenant with creator tracking

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'archived', 'completed')),
    created_by UUID NOT NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on tenant_id for fast tenant-based queries (critical for multi-tenant isolation)
CREATE INDEX idx_projects_tenant_id ON projects(tenant_id);

-- Create index on created_by for user-based queries
CREATE INDEX idx_projects_created_by ON projects(created_by);

-- Create index on status for filtering
CREATE INDEX idx_projects_status ON projects(status);

-- Create composite index for common query patterns
CREATE INDEX idx_projects_tenant_status ON projects(tenant_id, status);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE projects IS 'Stores projects for each tenant';
COMMENT ON COLUMN projects.id IS 'Primary key, UUID';
COMMENT ON COLUMN projects.tenant_id IS 'Foreign key to tenants table (for multi-tenant isolation)';
COMMENT ON COLUMN projects.name IS 'Project name';
COMMENT ON COLUMN projects.description IS 'Project description';
COMMENT ON COLUMN projects.status IS 'Project status: active, archived, or completed';
COMMENT ON COLUMN projects.created_by IS 'Foreign key to users table (project creator)';

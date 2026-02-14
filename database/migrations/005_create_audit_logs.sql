-- Migration: Create audit_logs table
-- Description: Tracks all critical actions for security auditing and compliance

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on tenant_id for tenant-based audit queries
CREATE INDEX idx_audit_logs_tenant_id ON audit_logs(tenant_id);

-- Create index on user_id for user-based audit queries
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);

-- Create index on action for filtering by action type
CREATE INDEX idx_audit_logs_action ON audit_logs(action);

-- Create index on entity_type and entity_id for entity-based queries
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);

-- Create index on created_at for time-based queries
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Create composite index for common query patterns
CREATE INDEX idx_audit_logs_tenant_created ON audit_logs(tenant_id, created_at);

-- Comments for documentation
COMMENT ON TABLE audit_logs IS 'Tracks all critical actions for security auditing';
COMMENT ON COLUMN audit_logs.id IS 'Primary key, UUID';
COMMENT ON COLUMN audit_logs.tenant_id IS 'Foreign key to tenants table (for multi-tenant isolation)';
COMMENT ON COLUMN audit_logs.user_id IS 'Foreign key to users table (user who performed action)';
COMMENT ON COLUMN audit_logs.action IS 'Action type (e.g., CREATE_USER, DELETE_PROJECT, UPDATE_TASK)';
COMMENT ON COLUMN audit_logs.entity_type IS 'Entity type (e.g., user, project, task)';
COMMENT ON COLUMN audit_logs.entity_id IS 'ID of the entity affected';
COMMENT ON COLUMN audit_logs.ip_address IS 'IP address of the user (IPv4 or IPv6)';
COMMENT ON COLUMN audit_logs.created_at IS 'Timestamp when the action occurred';

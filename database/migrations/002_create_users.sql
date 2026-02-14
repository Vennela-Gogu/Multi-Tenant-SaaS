-- Migration: Create users table
-- Description: Stores user accounts with tenant association and role-based permissions

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('super_admin', 'tenant_admin', 'user')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- Unique constraint: email must be unique within a tenant
    -- Note: super_admin users may have NULL tenant_id
    CONSTRAINT unique_tenant_email UNIQUE (tenant_id, email)
);

-- Create index on tenant_id for fast tenant-based queries
CREATE INDEX idx_users_tenant_id ON users(tenant_id);

-- Create index on email for fast lookups
CREATE INDEX idx_users_email ON users(email);

-- Create index on role for role-based queries
CREATE INDEX idx_users_role ON users(role);

-- Create index on is_active for filtering active users
CREATE INDEX idx_users_is_active ON users(is_active);

-- Create trigger to update updated_at timestamp
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE users IS 'Stores user accounts with tenant association';
COMMENT ON COLUMN users.id IS 'Primary key, UUID';
COMMENT ON COLUMN users.tenant_id IS 'Foreign key to tenants table (NULL for super_admin)';
COMMENT ON COLUMN users.email IS 'User email address (unique within tenant)';
COMMENT ON COLUMN users.password_hash IS 'Bcrypt hashed password';
COMMENT ON COLUMN users.full_name IS 'User full name';
COMMENT ON COLUMN users.role IS 'User role: super_admin, tenant_admin, or user';
COMMENT ON COLUMN users.is_active IS 'Whether the user account is active';

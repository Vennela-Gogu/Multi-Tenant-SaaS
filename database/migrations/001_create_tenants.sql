-- Migration: Create tenants table
-- Description: Stores organization/tenant information with subscription plans and limits

CREATE TABLE IF NOT EXISTS tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    subdomain VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'trial')),
    subscription_plan VARCHAR(50) DEFAULT 'free' CHECK (subscription_plan IN ('free', 'pro', 'enterprise')),
    max_users INTEGER DEFAULT 5,
    max_projects INTEGER DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create index on subdomain for fast lookups
CREATE INDEX idx_tenants_subdomain ON tenants(subdomain);

-- Create index on status for filtering
CREATE INDEX idx_tenants_status ON tenants(status);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE tenants IS 'Stores organization/tenant information';
COMMENT ON COLUMN tenants.id IS 'Primary key, UUID';
COMMENT ON COLUMN tenants.name IS 'Organization name';
COMMENT ON COLUMN tenants.subdomain IS 'Unique subdomain for tenant (e.g., demo.yourapp.com)';
COMMENT ON COLUMN tenants.status IS 'Tenant status: active, suspended, or trial';
COMMENT ON COLUMN tenants.subscription_plan IS 'Subscription plan: free, pro, or enterprise';
COMMENT ON COLUMN tenants.max_users IS 'Maximum number of users allowed for this tenant';
COMMENT ON COLUMN tenants.max_projects IS 'Maximum number of projects allowed for this tenant';

INSERT INTO users (
    id,
    email,
    password,
    role,
    tenant_id,
    is_active,
    created_at
) VALUES (
    gen_random_uuid(),
    'superadmin@system.com',
    '$2b$10$hashedpasswordhere',
    'super_admin',
    NULL,
    true,
    NOW()
);

INSERT INTO tenants (
    id,
    name,
    subdomain,
    plan,
    status,
    created_at
) VALUES (
    gen_random_uuid(),
    'Demo Company',
    'demo',
    'pro',
    'active',
    NOW()
);

INSERT INTO users (
    id,
    email,
    password,
    role,
    tenant_id,
    is_active,
    created_at
)
SELECT
    gen_random_uuid(),
    'admin@demo.com',
    '$2b$10$hashedpasswordhere',
    'tenant_admin',
    id,
    true,
    NOW()
FROM tenants
WHERE subdomain = 'demo';

INSERT INTO users (
    id,
    email,
    password,
    role,
    tenant_id,
    is_active,
    created_at
)
SELECT
    gen_random_uuid(),
    'user1@demo.com',
    '$2b$10$hashedpasswordhere',
    'user',
    id,
    true,
    NOW()
FROM tenants
WHERE subdomain = 'demo';

INSERT INTO users (
    id,
    email,
    password,
    role,
    tenant_id,
    is_active,
    created_at
)
SELECT
    gen_random_uuid(),
    'user2@demo.com',
    '$2b$10$hashedpasswordhere',
    'user',
    id,
    true,
    NOW()
FROM tenants
WHERE subdomain = 'demo';

INSERT INTO projects (
    id,
    tenant_id,
    name,
    description,
    created_at
)
SELECT
    gen_random_uuid(),
    id,
    'Website Redesign',
    'Redesign company website',
    NOW()
FROM tenants
WHERE subdomain = 'demo';

INSERT INTO projects (
    id,
    tenant_id,
    name,
    description,
    created_at
)
SELECT
    gen_random_uuid(),
    id,
    'Mobile App',
    'Build demo mobile app',
    NOW()
FROM tenants
WHERE subdomain = 'demo';

INSERT INTO tasks (
    id,
    project_id,
    tenant_id,
    title,
    status,
    created_at
)
SELECT
    gen_random_uuid(),
    p.id,
    p.tenant_id,
    'Design UI',
    'todo',
    NOW()
FROM projects p
LIMIT 1;

INSERT INTO tasks (
    id,
    project_id,
    tenant_id,
    title,
    status,
    created_at
)
SELECT
    gen_random_uuid(),
    p.id,
    p.tenant_id,
    'Setup Backend',
    'in_progress',
    NOW()
FROM projects p
LIMIT 1;
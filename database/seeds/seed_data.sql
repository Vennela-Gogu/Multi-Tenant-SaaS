-- Seed Data for Multi-Tenant SaaS Application
-- This file populates the database with initial data for development and testing

-- ============================================
-- 1. SUPER ADMIN ACCOUNT
-- ============================================
-- Super admin is not associated with any tenant (tenant_id = NULL)
-- Email: superadmin@system.com
-- Password: Admin@123
INSERT INTO users (
    id,
    tenant_id,
    email,
    password_hash,
    full_name,
    role,
    is_active,
    created_at
) VALUES (
    gen_random_uuid(),
    NULL,
    'superadmin@system.com',
    '$2b$10$s4aMCWzUZTmoZCXnqxTEJebaSsYm5SjatYqahRiIWwBjPPJJc9URy', -- Admin@123
    'Super Administrator',
    'super_admin',
    TRUE,
    NOW()
);

-- ============================================
-- 2. SAMPLE TENANT: Demo Company
-- ============================================
INSERT INTO tenants (
    id,
    name,
    subdomain,
    subscription_plan,
    status,
    max_users,
    max_projects,
    created_at
) VALUES (
    gen_random_uuid(),
    'Demo Company',
    'demo',
    'pro',
    'active',
    50,
    100,
    NOW()
)
RETURNING id AS demo_tenant_id;

-- Store the tenant ID for use in subsequent inserts
-- Note: In actual execution, you may need to query for this ID
DO $$
DECLARE
    demo_tenant_uuid UUID;
    admin_user_uuid UUID;
    user1_uuid UUID;
    user2_uuid UUID;
    project1_uuid UUID;
    project2_uuid UUID;
BEGIN
    -- Get the demo tenant ID
    SELECT id INTO demo_tenant_uuid FROM tenants WHERE subdomain = 'demo';
    
    -- ============================================
    -- 3. TENANT ADMIN FOR DEMO COMPANY
    -- ============================================
    -- Email: admin@demo.com
    -- Password: Demo@123
    INSERT INTO users (
        id,
        tenant_id,
        email,
        password_hash,
        full_name,
        role,
        is_active,
        created_at
    ) VALUES (
        gen_random_uuid(),
        demo_tenant_uuid,
        'admin@demo.com',
        '$2b$10$5faEehfOQamxwNlG6tDNlOZkqlJnrJvmCk/T6NdiMc/eHmHvCXUh.', -- Demo@123
        'Demo Admin',
        'tenant_admin',
        TRUE,
        NOW()
    ) RETURNING id INTO admin_user_uuid;
    
    -- ============================================
    -- 4. REGULAR USERS FOR DEMO COMPANY
    -- ============================================
    -- User 1: user1@demo.com / User@123
    INSERT INTO users (
        id,
        tenant_id,
        email,
        password_hash,
        full_name,
        role,
        is_active,
        created_at
    ) VALUES (
        gen_random_uuid(),
        demo_tenant_uuid,
        'user1@demo.com',
        '$2b$10$JkhmPnAtTBV.0bdicFt/.Oan/ZttOF6uHB8/Tk1kk/wpGY6.D/HqC', -- User@123
        'John Doe',
        'user',
        TRUE,
        NOW()
    ) RETURNING id INTO user1_uuid;
    
    -- User 2: user2@demo.com / User@123
    INSERT INTO users (
        id,
        tenant_id,
        email,
        password_hash,
        full_name,
        role,
        is_active,
        created_at
    ) VALUES (
        gen_random_uuid(),
        demo_tenant_uuid,
        'user2@demo.com',
        '$2b$10$JkhmPnAtTBV.0bdicFt/.Oan/ZttOF6uHB8/Tk1kk/wpGY6.D/HqC', -- User@123
        'Jane Smith',
        'user',
        TRUE,
        NOW()
    ) RETURNING id INTO user2_uuid;
    
    -- ============================================
    -- 5. SAMPLE PROJECTS FOR DEMO COMPANY
    -- ============================================
    -- Project 1: Website Redesign
    INSERT INTO projects (
        id,
        tenant_id,
        name,
        description,
        status,
        created_by,
        created_at
    ) VALUES (
        gen_random_uuid(),
        demo_tenant_uuid,
        'Website Redesign',
        'Complete redesign of company website with modern UI/UX and responsive design',
        'active',
        admin_user_uuid,
        NOW()
    ) RETURNING id INTO project1_uuid;
    
    -- Project 2: Mobile App Development
    INSERT INTO projects (
        id,
        tenant_id,
        name,
        description,
        status,
        created_by,
        created_at
    ) VALUES (
        gen_random_uuid(),
        demo_tenant_uuid,
        'Mobile App Development',
        'Build a cross-platform mobile application for iOS and Android',
        'active',
        admin_user_uuid,
        NOW()
    ) RETURNING id INTO project2_uuid;
    
    -- ============================================
    -- 6. SAMPLE TASKS DISTRIBUTED ACROSS PROJECTS
    -- ============================================
    -- Tasks for Project 1 (Website Redesign)
    INSERT INTO tasks (
        id,
        project_id,
        tenant_id,
        title,
        description,
        status,
        priority,
        assigned_to,
        due_date,
        created_at
    ) VALUES 
    -- Task 1: Design UI Mockups
    (
        gen_random_uuid(),
        project1_uuid,
        demo_tenant_uuid,
        'Design UI Mockups',
        'Create high-fidelity mockups for all main pages including homepage, about, services, and contact',
        'todo',
        'high',
        user1_uuid,
        CURRENT_DATE + INTERVAL '7 days',
        NOW()
    ),
    -- Task 2: Setup Development Environment
    (
        gen_random_uuid(),
        project1_uuid,
        demo_tenant_uuid,
        'Setup Development Environment',
        'Configure local development environment with required tools and dependencies',
        'in_progress',
        'medium',
        user2_uuid,
        CURRENT_DATE + INTERVAL '3 days',
        NOW()
    ),
    -- Task 3: Implement Responsive Layout
    (
        gen_random_uuid(),
        project1_uuid,
        demo_tenant_uuid,
        'Implement Responsive Layout',
        'Build responsive CSS layout that works on desktop, tablet, and mobile devices',
        'todo',
        'high',
        user1_uuid,
        CURRENT_DATE + INTERVAL '14 days',
        NOW()
    );
    
    -- Tasks for Project 2 (Mobile App Development)
    INSERT INTO tasks (
        id,
        project_id,
        tenant_id,
        title,
        description,
        status,
        priority,
        assigned_to,
        due_date,
        created_at
    ) VALUES 
    -- Task 4: Design App Wireframes
    (
        gen_random_uuid(),
        project2_uuid,
        demo_tenant_uuid,
        'Design App Wireframes',
        'Create wireframes for all app screens including login, dashboard, and main features',
        'completed',
        'high',
        user1_uuid,
        CURRENT_DATE - INTERVAL '2 days',
        NOW()
    ),
    -- Task 5: Setup React Native Project
    (
        gen_random_uuid(),
        project2_uuid,
        demo_tenant_uuid,
        'Setup React Native Project',
        'Initialize React Native project with navigation, state management, and API integration',
        'in_progress',
        'medium',
        user2_uuid,
        CURRENT_DATE + INTERVAL '5 days',
        NOW()
    );
    
    -- ============================================
    -- 7. SAMPLE AUDIT LOGS
    -- ============================================
    -- Log some initial actions
    INSERT INTO audit_logs (
        id,
        tenant_id,
        user_id,
        action,
        entity_type,
        entity_id,
        ip_address,
        created_at
    ) VALUES 
    (
        gen_random_uuid(),
        demo_tenant_uuid,
        admin_user_uuid,
        'CREATE_PROJECT',
        'project',
        project1_uuid,
        '192.168.1.100',
        NOW() - INTERVAL '5 days'
    ),
    (
        gen_random_uuid(),
        demo_tenant_uuid,
        admin_user_uuid,
        'CREATE_USER',
        'user',
        user1_uuid,
        '192.168.1.100',
        NOW() - INTERVAL '4 days'
    ),
    (
        gen_random_uuid(),
        demo_tenant_uuid,
        user1_uuid,
        'CREATE_TASK',
        'task',
        (SELECT id FROM tasks WHERE title = 'Design UI Mockups' LIMIT 1),
        '192.168.1.101',
        NOW() - INTERVAL '3 days'
    );
    
END $$;

-- ============================================
-- VERIFICATION QUERIES (Optional)
-- ============================================
-- Uncomment to verify seed data:

-- SELECT 'Tenants' as table_name, COUNT(*) as count FROM tenants
-- UNION ALL
-- SELECT 'Users', COUNT(*) FROM users
-- UNION ALL
-- SELECT 'Projects', COUNT(*) FROM projects
-- UNION ALL
-- SELECT 'Tasks', COUNT(*) FROM tasks
-- UNION ALL
-- SELECT 'Audit Logs', COUNT(*) FROM audit_logs;

-- SELECT 'Demo Company Users' as description, email, full_name, role 
-- FROM users 
-- WHERE tenant_id = (SELECT id FROM tenants WHERE subdomain = 'demo');

-- SELECT 'Demo Company Projects' as description, name, status, 
-- (SELECT COUNT(*) FROM tasks WHERE project_id = projects.id) as task_count
-- FROM projects 
-- WHERE tenant_id = (SELECT id FROM tenants WHERE subdomain = 'demo');

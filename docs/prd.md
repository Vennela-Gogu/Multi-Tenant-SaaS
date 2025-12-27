# Product Requirements Document (PRD)

## User Roles
1. Super Admin – Manages the platform
2. Organization Admin – Manages users and projects within an organization
3. Team Member – Works on assigned projects and tasks

## Functional Requirements
1. Organizations can register independently
2. Users can sign up under an organization
3. Users can log in securely
4. JWT-based authentication is implemented
5. Role-based access control is enforced
6. Organizations can create projects
7. Projects belong to one organization only
8. Users can create tasks inside projects
9. Tasks can be assigned to users
10. Users can update task status
11. Users can view only their organization data
12. Admins can invite team members
13. Subscription plans limit usage
14. API responses follow REST standards
15. Error handling is implemented properly

## Non-Functional Requirements
1. Application must be scalable
2. Data isolation must be enforced
3. APIs should respond quickly
4. System should be secure
5. Application should be containerized using Docker
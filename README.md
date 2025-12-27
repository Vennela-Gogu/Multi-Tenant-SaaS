
# Multi-Tenant SaaS Application

## Project Description
A full-featured multi-tenant SaaS platform designed for project and task management across multiple organizations (tenants).  
Target audience: Small to medium-sized businesses looking to manage projects, tasks, and users in a secure multi-tenant environment.

---

## Features
- Multi-tenant architecture with tenant isolation  
- Role-based access control (user, tenant_admin, super_admin)  
- Project creation, update, deletion, and listing  
- Task management with priority, due dates, and status tracking  
- User management with add/edit/delete functionality  
- Tenant management (for super_admin)  
- Audit logs for tracking actions  
- Responsive frontend dashboard and navigation  
- API endpoints secured with JWT authentication  
- Dockerized setup for easy deployment  

---

## Technology Stack
**Frontend:** React 18, Tailwind CSS, Axios, React Router  
**Backend:** Node.js 20, Express.js, JWT Authentication, PostgreSQL  
**Database:** PostgreSQL 15  
**DevOps:** Docker, Docker Compose  
**Other:** Bcrypt for password hashing, Nodemailer (optional email service)

---

## Architecture Overview
The system is designed with a **modular architecture**:
- **Frontend:** React SPA with pages for Dashboard, Projects, Tasks, and Users. Components handle API integration and state management.  
- **Backend:** RESTful API using Express.js, with separate controllers for Projects, Tasks, Users, and Tenants.  
- **Database:** PostgreSQL with tenant-based isolation using `tenant_id` foreign keys.  
- **Docker:** Each service (frontend, backend, database) runs in its own container.  

![Architecture Diagram](docs/architecture.png)  
*(Replace with your diagram image)*

---

## Installation & Setup

### Prerequisites
- Node.js v20+
- Docker & Docker Compose
- PostgreSQL (if running locally without Docker)

### Local Setup

1. **Clone repository:**
```bash
git clone <your-repo-url>
cd multi-tenant-saas
Install backend dependencies:
Copy code
Bash
cd backend
npm install
Install frontend dependencies:

cd ../frontend
npm install
Set environment variables:
Copy .env.example to .env in the backend folder
Fill in values:

Env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=saas_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_EXPIRES_IN=24h
JWT_SECRET=your_jwt_secret_key_min_32_chars
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
Run database migrations & seed data:

Bash
# Example using npm scripts
npm run migrate
npm run seed
Start backend:

Bash
cd backend
npm run dev
Start frontend:

Bash
cd frontend
npm start
Docker Setup
Build and start containers:

Bash
docker-compose up -d --build
Verify services:
Backend: http://localhost:5000/api/health
Frontend: http://localhost:3000
Database: postgres://postgres:your_password@localhost:5432/saas_db
Environment Variables
Variable
Purpose
DB_HOST
Database host
DB_PORT
Database port
DB_NAME
Database name
DB_USER
Database username
DB_PASSWORD
Database password
JWT_EXPIRES_IN
Token expiry duration
JWT_SECRET
Secret key for JWT signing
PORT
Backend server port
NODE_ENV
Environment (development/production)
FRONTEND_URL
Frontend URL for CORS configuration
EMAIL_HOST, EMAIL_PORT, EMAIL_USER, EMAIL_PASSWORD
Optional email service
API Documentation
Authentication
POST /api/auth/login – Login
GET /api/auth/me – Get current user info
Projects
POST /api/projects – Create project
GET /api/projects – List projects
PUT /api/projects/:id – Update project
DELETE /api/projects/:id – Delete project
Tasks
POST /api/projects/:projectId/tasks – Create task
GET /api/projects/:projectId/tasks – List tasks
PUT /api/tasks/:id – Update task
PATCH /api/tasks/:id/status – Update task status
DELETE /api/tasks/:id – Delete task
Users
POST /api/tenants/:tenantId/users – Create user
GET /api/tenants/:tenantId/users – List users
PUT /api/users/:id – Update user
DELETE /api/users/:id – Delete user

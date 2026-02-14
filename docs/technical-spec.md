# Technical Specification

## 1. Project Structure

### 1.1 Backend Folder Structure

```
backend/
├── src/
│   ├── app.js                 # Express application setup and middleware
│   ├── server.js              # Server entry point and startup
│   ├── config/
│   │   └── db.js             # Database connection configuration
│   ├── controllers/
│   │   ├── auth.controller.js      # Authentication logic
│   │   ├── tenant.controller.js   # Tenant management logic
│   │   ├── user.controller.js      # User management logic
│   │   ├── project.controller.js  # Project management logic
│   │   └── task.controller.js     # Task management logic
│   ├── middleware/
│   │   ├── auth.middleware.js           # JWT authentication middleware
│   │   ├── authorization.middleware.js  # Role-based authorization
│   │   ├── rbac.middleware.js          # RBAC helper functions
│   │   ├── validate.middleware.js      # Input validation middleware
│   │   └── error.middleware.js         # Global error handler
│   ├── routes/
│   │   ├── auth.routes.js     # Authentication routes
│   │   ├── tenant.routes.js   # Tenant management routes
│   │   ├── user.routes.js     # User management routes
│   │   ├── project.routes.js  # Project management routes
│   │   ├── health.routes.js  # Health check routes
│   │   └── test.routes.js    # Test routes (development)
│   ├── services/
│   │   └── auth.service.js   # Authentication business logic
│   ├── utils/
│   │   ├── jwt.js            # JWT token generation and validation
│   │   ├── hash.js           # Password hashing utilities
│   │   └── audit.js          # Audit logging utilities
│   └── validators/
│       └── auth.validator.js # Input validation schemas
├── migrations/               # Database migration files (if using migration tool)
├── tests/                    # Test files
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── .env.example             # Environment variables template
├── .env                      # Environment variables (not in git)
├── package.json             # Node.js dependencies and scripts
├── package-lock.json        # Locked dependency versions
├── Dockerfile               # Docker container definition
└── README.md               # Backend-specific documentation
```

**Purpose of Major Folders:**

- **src/**: All source code for the backend application
- **src/config/**: Configuration files for database, external services
- **src/controllers/**: Request handlers that contain business logic
- **src/middleware/**: Express middleware for authentication, validation, error handling
- **src/routes/**: API route definitions and endpoint mappings
- **src/services/**: Business logic services (separated from controllers)
- **src/utils/**: Utility functions (JWT, hashing, logging)
- **src/validators/**: Input validation schemas and rules
- **migrations/**: Database schema migration files
- **tests/**: Unit, integration, and end-to-end tests

### 1.2 Frontend Folder Structure

```
frontend/
├── public/
│   ├── index.html           # HTML template
│   └── favicon.ico          # Site favicon
├── src/
│   ├── api/
│   │   └── index.js         # Axios instance and interceptors
│   ├── components/
│   │   ├── Navbar.jsx       # Navigation bar component
│   │   ├── ProjectModal.jsx # Project create/edit modal
│   │   ├── TaskModal.jsx    # Task create/edit modal
│   │   └── UserModal.jsx    # User create/edit modal
│   ├── pages/
│   │   ├── Login.jsx        # Login page
│   │   ├── Register.jsx     # Tenant registration page
│   │   ├── Dashboard.jsx   # Dashboard page
│   │   ├── ProjectsPage.jsx # Projects list page
│   │   ├── ProjectDetailsPage.jsx # Project details page
│   │   └── UsersPage.jsx   # Users management page
│   ├── services/
│   │   ├── auth.service.js  # Authentication API calls
│   │   ├── project.service.js # Project API calls
│   │   ├── task.service.js  # Task API calls
│   │   └── user.service.js  # User API calls
│   ├── utils/
│   │   └── ProtectedRoute.jsx # Route protection component
│   ├── App.js               # Main application component
│   ├── index.js             # React application entry point
│   └── index.css            # Global styles
├── package.json            # React dependencies and scripts
├── package-lock.json       # Locked dependency versions
├── Dockerfile              # Docker container definition
└── README.md              # Frontend-specific documentation
```

**Purpose of Major Folders:**

- **public/**: Static assets served directly
- **src/api/**: API client configuration (Axios setup)
- **src/components/**: Reusable UI components
- **src/pages/**: Page-level components (routes)
- **src/services/**: API service functions for backend communication
- **src/utils/**: Utility components and helper functions
- **App.js**: Main application component with routing

### 1.3 Database Folder Structure

```
database/
├── migrations/
│   ├── 001_create_tenants.sql
│   ├── 002_create_users.sql
│   ├── 003_create_projects.sql
│   ├── 004_create_tasks.sql
│   ├── 005_create_audit_logs.sql
│   └── README.md            # Migration instructions
└── seeds/
    └── seed_data.sql       # Initial seed data
```

**Purpose:**

- **migrations/**: Database schema creation and modification scripts
- **seeds/**: Initial data for development and testing

## 2. Development Setup Guide

### 2.1 Prerequisites

**Required Software:**

1. **Node.js**: Version 20.x or higher
   - Download from: https://nodejs.org/
   - Verify installation: `node --version` (should show v20.x.x)
   - Verify npm: `npm --version` (should show 10.x.x or higher)

2. **PostgreSQL**: Version 15 or higher
   - Download from: https://www.postgresql.org/download/
   - Verify installation: `psql --version` (should show 15.x or higher)
   - Create a database user with appropriate permissions

3. **Git**: Version 2.x or higher
   - Download from: https://git-scm.com/downloads
   - Verify installation: `git --version`

4. **Docker** (Optional, for containerized development):
   - Download from: https://www.docker.com/get-started
   - Verify installation: `docker --version` and `docker-compose --version`

5. **Code Editor**: 
   - Recommended: Visual Studio Code
   - Extensions: ESLint, Prettier, PostgreSQL

### 2.2 Environment Variables

**Backend Environment Variables** (`.env` file in `backend/`):

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=saas_db
DB_USER=postgres
DB_PASSWORD=your_password_here

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_minimum_32_characters_long
JWT_EXPIRES_IN=24h

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# Optional: Email Service (for future use)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

**Frontend Environment Variables** (`.env` file in `frontend/`):

```env
REACT_APP_API_URL=http://localhost:5000/api
```

**Security Notes:**
- Never commit `.env` files to version control
- Use strong, unique values for `JWT_SECRET` (minimum 32 characters)
- Use different secrets for development and production
- Keep database passwords secure

### 2.3 Installation Steps

#### Step 1: Clone Repository

```bash
git clone <repository-url>
cd multi-tenant-saas
```

#### Step 2: Database Setup

1. **Create PostgreSQL Database:**

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE saas_db;

# Create user (optional, or use existing postgres user)
CREATE USER saas_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE saas_db TO saas_user;

# Exit psql
\q
```

2. **Run Migrations:**

```bash
# Navigate to database folder
cd database/migrations

# Run migrations in order
psql -U postgres -d saas_db -f 001_create_tenants.sql
psql -U postgres -d saas_db -f 002_create_users.sql
psql -U postgres -d saas_db -f 003_create_projects.sql
psql -U postgres -d saas_db -f 004_create_tasks.sql
psql -U postgres -d saas_db -f 005_create_audit_logs.sql
```

3. **Seed Initial Data:**

```bash
psql -U postgres -d saas_db -f ../seeds/seed_data.sql
```

#### Step 3: Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Copy environment variables template
cp .env.example .env

# Edit .env file with your configuration
# (Use your preferred text editor)

# Start development server
npm run dev
```

The backend server should now be running on `http://localhost:5000`

#### Step 4: Frontend Setup

```bash
# Open a new terminal window
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Copy environment variables template (if exists)
# cp .env.example .env

# Start development server
npm start
```

The frontend application should now be running on `http://localhost:3000`

### 2.4 Running Locally

**Development Mode:**

1. **Backend:**
   ```bash
   cd backend
   npm run dev
   ```
   - Uses nodemon for auto-restart on file changes
   - Runs on port 5000
   - Logs requests and errors to console

2. **Frontend:**
   ```bash
   cd frontend
   npm start
   ```
   - Runs React development server
   - Opens browser automatically at http://localhost:3000
   - Hot-reloads on file changes

**Production Build:**

1. **Build Frontend:**
   ```bash
   cd frontend
   npm run build
   ```
   - Creates optimized production build in `build/` folder

2. **Start Backend (Production):**
   ```bash
   cd backend
   npm start
   ```
   - Runs without nodemon
   - Uses production environment variables

### 2.5 Running with Docker

**Using Docker Compose:**

```bash
# From project root directory
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop containers
docker-compose down

# Stop and remove volumes (clean database)
docker-compose down -v
```

**Individual Containers:**

```bash
# Build backend image
cd backend
docker build -t saas-backend .

# Run backend container
docker run -p 5000:5000 --env-file .env saas-backend

# Build frontend image
cd frontend
docker build -t saas-frontend .

# Run frontend container
docker run -p 3000:3000 saas-frontend
```

### 2.6 Running Tests

**Backend Tests:**

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

**Frontend Tests:**

```bash
cd frontend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

**Note**: Test files should be created in respective `tests/` directories.

### 2.7 Database Migrations

**Manual Migration Execution:**

```bash
# Connect to database
psql -U postgres -d saas_db

# Run migration file
\i database/migrations/001_create_tenants.sql

# Or from command line
psql -U postgres -d saas_db -f database/migrations/001_create_tenants.sql
```

**Migration Best Practices:**

1. Always backup database before running migrations
2. Test migrations on development database first
3. Run migrations in order (001, 002, 003, etc.)
4. Never modify existing migration files (create new ones)
5. Document breaking changes in migration files

### 2.8 Troubleshooting

**Common Issues:**

1. **Database Connection Error:**
   - Verify PostgreSQL is running: `pg_isready`
   - Check database credentials in `.env`
   - Ensure database exists: `psql -U postgres -l`

2. **Port Already in Use:**
   - Change port in `.env` file
   - Or kill process using port: `lsof -ti:5000 | xargs kill`

3. **Module Not Found:**
   - Delete `node_modules` and `package-lock.json`
   - Run `npm install` again

4. **CORS Errors:**
   - Verify `FRONTEND_URL` in backend `.env` matches frontend URL
   - Check CORS middleware configuration

5. **JWT Token Errors:**
   - Verify `JWT_SECRET` is set in `.env`
   - Ensure token hasn't expired (24 hours)
   - Check token format in Authorization header

### 2.9 Development Workflow

1. **Feature Development:**
   - Create feature branch: `git checkout -b feature/feature-name`
   - Make changes and test locally
   - Commit changes: `git commit -m "Description"`
   - Push to remote: `git push origin feature/feature-name`
   - Create pull request

2. **Database Changes:**
   - Create new migration file
   - Test migration on development database
   - Update seed data if needed
   - Document changes in migration file

3. **API Development:**
   - Define endpoint in routes file
   - Create controller function
   - Add validation middleware
   - Test with Postman or similar tool
   - Update API documentation

---

## Document Version

**Version**: 1.0  
**Last Updated**: 2024  
**Status**: Approved

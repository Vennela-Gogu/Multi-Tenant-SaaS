# System Architecture

## 1. High-Level Architecture

The system follows a three-tier client-server architecture with clear separation of concerns:

```
┌─────────────────┐
│   Web Browser   │
│   (React SPA)   │
└────────┬────────┘
         │ HTTPS/REST API
         │
┌────────▼─────────────────┐
│   Backend API Server     │
│   (Node.js + Express)    │
│   - Authentication       │
│   - Business Logic       │
│   - Data Validation      │
└────────┬─────────────────┘
         │ SQL Queries
         │
┌────────▼─────────────────┐
│   PostgreSQL Database    │
│   - Multi-tenant Data    │
│   - Audit Logs          │
└──────────────────────────┘
```

### Architecture Diagram

The system architecture diagram is saved at: `docs/images/system-architecture.png`

**Note**: The diagram shows:
- Client layer (Browser with React application)
- Application layer (Express.js API server)
- Data layer (PostgreSQL database)
- Authentication flow (JWT token exchange)
- Data flow arrows indicating request/response patterns

## 2. System Components

### 2.1 Frontend (React Application)

**Technology**: React 18, React Router, Axios, Tailwind CSS

**Responsibilities**:
- User interface rendering
- Client-side routing
- API communication
- Form validation
- State management
- User experience optimization

**Key Features**:
- Single Page Application (SPA)
- Responsive design (mobile, tablet, desktop)
- Protected routes with authentication checks
- Real-time form validation
- Error handling and user feedback

### 2.2 Backend API (Node.js + Express)

**Technology**: Node.js 20, Express.js, PostgreSQL driver (pg)

**Responsibilities**:
- Request handling and routing
- Authentication and authorization
- Business logic implementation
- Data validation
- Database interaction
- Error handling and logging

**Key Features**:
- RESTful API design
- JWT authentication middleware
- Role-based access control (RBAC)
- Multi-tenant data isolation
- Input validation and sanitization
- Comprehensive error handling

### 2.3 Database (PostgreSQL)

**Technology**: PostgreSQL 15

**Responsibilities**:
- Data persistence
- Data integrity enforcement
- Query optimization
- Transaction management
- Referential integrity

**Key Features**:
- ACID compliance
- Foreign key constraints
- Indexes for performance
- Row-level security (optional)
- JSON support for flexible data

### 2.4 Authentication Service (JWT)

**Technology**: jsonwebtoken library

**Responsibilities**:
- Token generation
- Token validation
- User session management
- Security enforcement

**Key Features**:
- Stateless authentication
- Token expiration (24 hours)
- Secure token signing
- User and tenant context in tokens

## 3. Database Schema Design

### 3.1 Entity Relationship Diagram

The database ERD is saved at: `docs/images/database-erd.png`

**Note**: The diagram shows:
- All tables (tenants, users, projects, tasks, audit_logs)
- Primary keys (PK) and foreign keys (FK)
- Relationships between entities
- Tenant isolation through tenant_id columns
- Indexes on frequently queried columns

### 3.2 Core Entities

**Tenants Table**:
- Stores organization/tenant information
- Contains subscription plan and limits
- Tracks tenant status (active, suspended, trial)

**Users Table**:
- Stores user accounts
- Linked to tenant via tenant_id
- Contains authentication credentials
- Role-based permissions

**Projects Table**:
- Stores project information
- Belongs to tenant and creator
- Tracks project status

**Tasks Table**:
- Stores task information
- Belongs to project and tenant
- Can be assigned to users
- Tracks status and priority

**Audit Logs Table**:
- Tracks all critical actions
- Enables security auditing
- Supports compliance requirements

## 4. API Architecture

### 4.1 API Endpoint Organization

All API endpoints are organized by functional modules:

- **Authentication Module** (`/api/auth/*`)
- **Tenant Module** (`/api/tenants/*`)
- **User Module** (`/api/users/*`)
- **Project Module** (`/api/projects/*`)
- **Task Module** (`/api/projects/:id/tasks/*`)

### 4.2 Complete API Endpoint List

#### Authentication Endpoints

| Method | Endpoint | Auth Required | Roles | Description |
|--------|----------|---------------|-------|-------------|
| POST | `/api/auth/register-tenant` | No | - | Register new tenant organization |
| POST | `/api/auth/login` | No | - | User login and token generation |
| GET | `/api/auth/me` | Yes | All | Get current user information |
| POST | `/api/auth/logout` | Yes | All | Logout and invalidate session |

#### Tenant Management Endpoints

| Method | Endpoint | Auth Required | Roles | Description |
|--------|----------|---------------|-------|-------------|
| GET | `/api/tenants` | Yes | super_admin | List all tenants |
| GET | `/api/tenants/:tenantId` | Yes | super_admin, tenant_admin | Get tenant details |
| PUT | `/api/tenants/:tenantId` | Yes | super_admin | Update tenant information |
| POST | `/api/tenants/:tenantId/users` | Yes | tenant_admin | Add user to tenant |
| GET | `/api/tenants/:tenantId/users` | Yes | tenant_admin, user | List tenant users |

#### User Management Endpoints

| Method | Endpoint | Auth Required | Roles | Description |
|--------|----------|---------------|-------|-------------|
| PUT | `/api/users/:userId` | Yes | tenant_admin, self | Update user information |
| DELETE | `/api/users/:userId` | Yes | tenant_admin | Delete user |

#### Project Management Endpoints

| Method | Endpoint | Auth Required | Roles | Description |
|--------|----------|---------------|-------|-------------|
| GET | `/api/projects` | Yes | All | List projects (filtered by tenant) |
| GET | `/api/projects/:projectId` | Yes | All | Get project details |
| POST | `/api/projects` | Yes | tenant_admin, user | Create new project |
| PUT | `/api/projects/:projectId` | Yes | tenant_admin, creator | Update project |
| DELETE | `/api/projects/:projectId` | Yes | tenant_admin, creator | Delete project |

#### Task Management Endpoints

| Method | Endpoint | Auth Required | Roles | Description |
|--------|----------|---------------|-------|-------------|
| GET | `/api/projects/:projectId/tasks` | Yes | All | List tasks for project |
| POST | `/api/projects/:projectId/tasks` | Yes | tenant_admin, user | Create new task |
| PUT | `/api/tasks/:taskId` | Yes | tenant_admin, assignee | Update task |
| PATCH | `/api/tasks/:taskId/status` | Yes | tenant_admin, assignee | Update task status |
| DELETE | `/api/tasks/:taskId` | Yes | tenant_admin, creator | Delete task |

### 4.3 API Response Format

**Success Response:**
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "message": "Optional success message"
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### 4.4 Authentication Flow

1. **Registration Flow:**
   - Client sends registration data to `/api/auth/register-tenant`
   - Server creates tenant and admin user
   - Returns success response (no token)

2. **Login Flow:**
   - Client sends credentials to `/api/auth/login`
   - Server validates credentials
   - Server generates JWT token with user and tenant info
   - Returns token to client
   - Client stores token in localStorage/sessionStorage

3. **Authenticated Request Flow:**
   - Client includes token in Authorization header: `Bearer <token>`
   - Server validates token
   - Server extracts user and tenant context
   - Server processes request with tenant isolation
   - Server returns response

### 4.5 Multi-Tenant Data Isolation

**Implementation Strategy:**

1. **JWT Token Contains Tenant ID:**
   - Every authenticated request includes tenant_id in token
   - Middleware extracts tenant_id from token

2. **Automatic Tenant Filtering:**
   - All database queries automatically include `WHERE tenant_id = $1`
   - Prevents accidental cross-tenant data access

3. **Resource Ownership Validation:**
   - Before update/delete operations, verify resource belongs to user's tenant
   - Return 403 Forbidden if tenant mismatch

4. **Foreign Key Constraints:**
   - Database enforces referential integrity within tenant boundaries
   - Cascade deletes maintain data consistency

## 5. Security Architecture

### 5.1 Authentication Layers

1. **Token Validation**: Every protected endpoint validates JWT token
2. **Role Verification**: Middleware checks user role before allowing operations
3. **Tenant Validation**: Ensures user can only access their tenant's data
4. **Resource Ownership**: Verifies user has permission to access/modify resource

### 5.2 Data Flow Security

```
User Request
    ↓
HTTPS Encryption
    ↓
CORS Validation
    ↓
JWT Token Validation
    ↓
Role-Based Authorization
    ↓
Tenant Isolation Check
    ↓
Input Validation & Sanitization
    ↓
Parameterized Database Queries
    ↓
Response with Sanitized Data
```

## 6. Deployment Architecture

### 6.1 Development Environment

- Frontend: React development server (localhost:3000)
- Backend: Node.js Express server (localhost:5000)
- Database: PostgreSQL (localhost:5432)
- All services run locally

### 6.2 Production Environment

- Frontend: Static files served via CDN or web server
- Backend: Node.js application in container or cloud service
- Database: Managed PostgreSQL service or dedicated server
- Load Balancer: Distributes traffic across backend instances
- Reverse Proxy: Handles SSL termination and routing

### 6.3 Docker Architecture

```
docker-compose.yml
├── frontend (React app)
├── backend (Node.js API)
└── database (PostgreSQL)
```

Each service runs in its own container with defined networking and volumes.

## 7. Scalability Considerations

### 7.1 Horizontal Scaling

- **Stateless Backend**: JWT authentication enables horizontal scaling
- **Load Balancing**: Multiple backend instances can serve requests
- **Database Connection Pooling**: Efficient database connection management

### 7.2 Vertical Scaling

- **Database Optimization**: Indexes on tenant_id and frequently queried columns
- **Query Optimization**: Efficient queries with proper joins and filters
- **Caching**: Can implement Redis for session and frequently accessed data

### 7.3 Future Enhancements

- Microservices architecture for independent scaling
- Read replicas for database scaling
- CDN for static asset delivery
- Message queue for asynchronous processing

---

## Document Version

**Version**: 1.0  
**Last Updated**: 2024  
**Status**: Approved

# System Architecture

## High-Level Architecture
The system follows a client-server architecture. The frontend communicates with backend APIs, which interact with the PostgreSQL database. Authentication and authorization are handled using JWT.

## Components
- Frontend (React)
- Backend API (Node.js + Express)
- Database (PostgreSQL)
- Authentication Service (JWT)
- Docker Containers

## Database Entities
- Tenant
- User
- Role
- Project
- Task
- SubscriptionPlan

## API Modules
- Auth APIs
- Organization APIs
- Project APIs
- Task APIs
- User Management APIs
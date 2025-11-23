# Employee Skill Management (Backend)

**Tech:** Node.js, Express, MySQL, JWT, Multer, CSV parsing (csv-parse)

## Overview
Backend APIs to manage employees and their skills. Features include:
- User authentication (JWT)
- Role-based access control (RBAC)
- CRUD users
- Bulk upload of employees & skills via CSV
- Server-Sent Events (SSE) notifications example

## Quick start
1. Copy `.env.example` to `.env` and fill DB and JWT values.
2. Run `npm install`
3. Create the database: `mysql -u root -p < sql/schema.sql`
4. Start: `npm run dev` or `npm start`

## API (examples)
- POST /api/auth/register
- POST /api/auth/login
- GET /api/employees/  (auth + roles)
- POST /api/employees/bulk-upload  (file: CSV with name,email,skill,level)

## Notes
- This repo is intentionally backend-only to show the server-side work.
- Replace simple password handling and add production hardening for real deployments.

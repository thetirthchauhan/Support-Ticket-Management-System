# Support Ticket Management API

**Enrollment Number:** 24010101618

## Tech Stack
- Next.js (App Router)
- Prisma ORM
- MongoDB
- JWT Authentication
- bcrypt Password Hashing

## Setup & Run

### Prerequisites
- Node.js 
- MongoDB running locally (replica set required)

### Steps

1. Install dependencies:
```
npm install
```

2. Setup database:
```
npx prisma db push
npm run setup
```

3. Start server:
```
npm run dev
```

### Login
- Email: admin@test.com  
- Password: admin123

### Swagger Docs
Open browser: http://localhost:3000/docs

## Database Schema

- **roles** - id, name (MANAGER, SUPPORT, USER)
- **users** - id, name, email, password (hashed), role_id, created_at
- **tickets** - id, title, description, status, priority, created_by, assigned_to, created_at
- **ticket_comments** - id, ticket_id, user_id, comment, created_at
- **ticket_status_logs** - id, ticket_id, old_status, new_status, changed_by, changed_at

## API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /auth/login | Public |

### Users
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /users | MANAGER |
| GET | /users | MANAGER |

### Tickets
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /tickets | USER, MANAGER |
| GET | /tickets | MANAGER (all), SUPPORT (assigned), USER (own) |
| PATCH | /tickets/{id}/assign | MANAGER, SUPPORT |
| PATCH | /tickets/{id}/status | MANAGER, SUPPORT |
| DELETE | /tickets/{id} | MANAGER |

### Comments
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /tickets/{id}/comments | MANAGER, SUPPORT (assigned), USER (owner) |
| GET | /tickets/{id}/comments | MANAGER, SUPPORT (assigned), USER (owner) |
| PATCH | /comments/{id} | MANAGER or author |
| DELETE | /comments/{id} | MANAGER or author |

## Validation Rules
- Title: minimum 5 characters
- Description: minimum 10 characters
- Priority: LOW, MEDIUM, HIGH
- Status transitions: OPEN → IN_PROGRESS → RESOLVED → CLOSED (sequential only)
- Tickets cannot be assigned to USER role
- Passwords stored as bcrypt hash
- Protected routes require JWT token in header: `Authorization: Bearer <token>`

## Status Codes
- 200 - Success
- 201 - Created
- 204 - Deleted
- 400 - Bad request / validation error
- 401 - Unauthorized (no/invalid token)
- 403 - Forbidden (wrong role)
- 404 - Not found

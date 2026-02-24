# Support Ticket Management API

This is a Support Ticket Management system built with Next.js, Prisma ORM, and MongoDB.

**Enrollment Number:** 24010101618

## Features
- **Authentication**: JWT & secure password hashing (bcrypt).
- **RBAC**: Three roles (`MANAGER`, `SUPPORT`, `USER`).
- **Ticket Management**: Create, assign, comment, change status.
- **Swagger Documentation**: Interactive documentation available at `/docs`.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Database**
   ```bash
   npx prisma db push
   npm run setup
   ```
   The setup script will create roles and an Admin user (`admin@test.com` / `admin123`).

3. **Run Server**
   ```bash
   npm run dev
   ```
   The backend will start at `http://localhost:3000`.

4. **Explore API via Swagger**
   Open your browser and visit [http://localhost:3000/docs](http://localhost:3000/docs) to see the API documentation and test endpoints interactively.

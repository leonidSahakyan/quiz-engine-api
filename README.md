
# 🧠 Quiz Engine API

Backend Quiz Engine built with **NestJS**, **MySQL**, and **TypeORM**, providing JWT authentication, admin quiz management, question handling, timed quiz attempts, and detailed user scoring.

## 🌟 Features

- JWT authentication with role-based access (admin / user)
- Quiz creation & management (admin side)
- Flexible question management with multiple-choice options
- Time-limited quiz attempts
- Multiple attempts per quiz
- Detailed results & user history with best, last, and average scores
- Built-in Swagger UI (/api/docs) + ready Postman collection
- Comprehensive end-to-end test coverage for all major flows

## 🧠 Quiz Scoring Rules

- Double submit is not allowed — the same attempt cannot be submitted twice (but users can retake the same quiz multiple times).
- Missing answers are treated as wrong.
- If time expires, all answers are marked wrong automatically.
- Invalid question IDs or option indexes are rejected.

## 🛠 Project Setup

Clone the repository:

```bash
git clone https://github.com/leonidSahakyan/quiz-engine-api.git
cd quiz-engine-api
```

Install dependencies:

```bash
npm install
```

Copy `.env.example` → `.env` and fill in your database and app settings

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=
DB_NAME=quiz_engine

PORT=3000
ALLOWED_ORIGIN=http://localhost:3000
JWT_SECRET=your_jwt_secret
```

#### Database Options (choose one)

1. **Using Migrations & Seeders**
```bash
npm run migration:run:dev
npm run seed:dev
```

2. **Using MySQL Dump**

💾 Optional: Use `dump.sql` from the `mysql-init/` folder to prefill the database.

```bash
mysql -u root -p quiz_engine < mysql-init/dump.sql
```

Start backend:

```bash
npm run start:dev
```

Backend will be available at: [http://localhost:3000](http://localhost:3000)  
Swagger API Docs: [http://localhost:3000/api/docs](http://localhost:3000/api/docs)

## 👤 Example Users (Seed Data)

- **Admin**
  - username: `admin`
  - password: `admin123`
- **User**
  - username: `user`
  - password: `user123`
  
## Running Tests
```bash
npm run test:e2e
```

> **Note:** `postman-collection.json` in the root folder includes all API endpoints ready for Postman import.

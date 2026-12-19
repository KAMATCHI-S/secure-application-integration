# Secure Application Integration

Internship board with a secure application form (Node.js + Express + SQLite).

## Setup

    npm install
    npm start
    npm test

App runs at http://localhost:3000

## Endpoints

- GET /api/internships - list internships
- POST /api/applications - submit an application

## Security measures

- Server-side validation (name, email, phone, message, internship_id)
- Parameterized SQL queries (SQL injection protection)
- helmet (secure HTTP headers)
- Rate limiting on /api/applications
- 10kb request body limit
- textContent used in frontend (XSS protection)
- Error handler (no stack traces sent to client)
- Foreign key between applications and internships
- Automated tests for valid, invalid and injection inputs
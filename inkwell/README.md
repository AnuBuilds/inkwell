# Inkwell — Blog Platform

A full-stack blogging platform with user authentication, post CRUD, and comments.

## Stack
- **Frontend**: React 18 + Vite + React Router
- **Backend**: Node.js + Express
- **Database**: PostgreSQL

---

## Setup

### 1. Database

Create a PostgreSQL database and run the schema:

```bash
createdb inkwell
psql inkwell -f backend/db/schema.sql
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # fill in DATABASE_URL and JWT_SECRET
npm run dev               # runs on http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev               # runs on http://localhost:5173
```

---

## API Reference

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/auth/register` | Register — body: `{ name, email, password }` |
| POST | `/api/auth/login` | Login — body: `{ email, password }` |
| GET  | `/api/auth/me` | Get current user (requires JWT) |

### Posts
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/posts` | List all posts |
| GET    | `/api/posts/:id` | Get single post |
| POST   | `/api/posts` | Create post (auth required) |
| PUT    | `/api/posts/:id` | Update post (owner only) |
| DELETE | `/api/posts/:id` | Delete post (owner only) |

### Comments
| Method | Route | Description |
|--------|-------|-------------|
| GET    | `/api/posts/:postId/comments` | List comments on a post |
| POST   | `/api/posts/:postId/comments` | Add comment (auth required) |
| DELETE | `/api/posts/:postId/comments/:id` | Delete comment (owner only) |

---

## Project Structure

```
inkwell/
├── backend/
│   ├── db/
│   │   ├── schema.sql      ← PostgreSQL schema
│   │   └── index.js        ← DB connection pool
│   ├── middleware/
│   │   └── auth.js         ← JWT middleware
│   ├── routes/
│   │   ├── auth.js
│   │   ├── posts.js
│   │   └── comments.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── client.js   ← All API calls
    │   ├── hooks/
    │   │   └── useAuth.jsx ← Auth context
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── PostDetail.jsx
    │   │   ├── WritePost.jsx
    │   │   ├── Auth.jsx
    │   │   └── Profile.jsx
    │   ├── components/
    │   │   └── Navbar.jsx
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── index.css
    │   └── utils.js
    ├── index.html
    ├── vite.config.js
    └── package.json
```

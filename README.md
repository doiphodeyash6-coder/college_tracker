# College Tracker

A full-stack college discovery and comparison application built with React, Vite, Express, MongoDB, and JWT authentication.

## Project Structure

- `frontend/client/` - React front-end application using Vite.
- `frontend/server/` - Express API server with MongoDB.

## Features

- Browse, search, filter, and sort colleges
- View detailed college profiles
- Compare multiple colleges side-by-side
- User authentication with JWT-based login/signup
- Save favorite colleges and comparison groups
- Auto-seeding of sample college data for fresh local setups

## Tech Stack

- Frontend: React 19, React Router, React Query, Vite, Axios
- Backend: Node.js, Express, MongoDB, Mongoose
- Authentication: JWT, bcrypt
- Dev utilities: nodemon, morgan, express-validator

## Setup

### Prerequisites

- Node.js 18+ installed
- npm installed

### Install dependencies

1. Install server dependencies:

```bash
cd frontend/server
npm install
```

2. Install client dependencies:

```bash
cd ../client
npm install
```

## Environment Variables

Create a `.env` file in `frontend/server/` with the following values:

```bash
MONGODB_URI=<your mongo connection string>
JWT_SECRET=<your jwt secret>
PORT=5000
```

Notes:
- If `MONGODB_URI` is absent, the server starts an in-memory MongoDB instance automatically for local development.
- `JWT_SECRET` is required for production authentication.

## Running the App

### Start the backend

```bash
cd frontend/server
npm run dev
```

The server starts on `http://localhost:5000` by default.

### Start the frontend

```bash
cd ../client
npm run dev
```

The client typically runs on `http://localhost:5173`.

## Optional: Seed the database

The backend auto-seeds the college collection when the database is empty. To manually seed data, run:

```bash
cd frontend/server
npm run seed
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - register a new user
- `POST /api/auth/login` - login and retrieve JWT
- `GET /api/auth/me` - get current user profile (requires `Authorization: Bearer <token>`)

### Colleges

- `GET /api/colleges` - list colleges
  - query params: `page`, `limit`, `search`, `location`, `minFees`, `maxFees`, `rating`, `sortBy`
- `GET /api/colleges/:id` - get college details
- `GET /api/compare?ids=<id1,id2,...>` - compare multiple colleges by IDs

### Saved Data (authenticated)

- `GET /api/saved` - fetch saved colleges
- `POST /api/saved` - toggle saving a college
- `DELETE /api/saved/:id` - remove saved college by ID
- `GET /api/saved/comparisons` - fetch saved comparison groups
- `POST /api/saved/comparisons` - save a comparison group
- `DELETE /api/saved/comparisons/:id` - delete a saved comparison group

## Notes

- Frontend uses `http://localhost:5000/api` as the backend base URL.
- The application supports public college browsing while saved content and comparison storage require authentication.

## License

This project is provided as-is.

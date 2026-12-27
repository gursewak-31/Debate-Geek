# Debate Geek

Debate Geek is an AI chat app where Google Gemini plays a friendly debate opponent. Share an opinion or claim and the assistant takes the opposite side with a short, playful counterargument.

Each debate is saved with its own generated topic and conversation history. Start a new debate from the sidebar or select a previous debate to revisit its messages. The assistant is designed for lighthearted debates, not general-purpose questions or tasks.

## Features

- Sign up, log in, and log out
- Start multiple debates, each with a Gemini-generated topic
- Browse and reopen saved debates from the sidebar
- Exchange messages live over WebSockets
- Store debates and message history in PostgreSQL
- Receive short, friendly counterarguments from Gemini

## Tech stack

- **Client:** React 19, TypeScript, Vite, Tailwind CSS
- **Server:** Node.js, Express, TypeScript, WebSockets
- **AI:** Google Gemini through `@google/genai`
- **Database:** PostgreSQL
- **Authentication:** JWT access tokens and refresh tokens in HTTP-only cookies

## Project structure

```text
Debate-Geek/
|-- client/
|   |-- public/
|   `-- src/
|       |-- api/          # HTTP API helpers
|       |-- components/   # Shared page and UI components
|       |-- context/      # Authentication state
|       |-- hooks/        # Client hooks
|       |-- pages/        # Login, signup, and debate room
|       |-- routes/       # Public and protected route guards
|       `-- types/        # Client TypeScript types
`-- server/
    |-- database/
    |   `-- schema.sql    # PostgreSQL tables
    `-- src/
        |-- config/       # Environment, database, and Gemini setup
        |-- controller/   # HTTP request handlers
        |-- database/     # PostgreSQL queries
        |-- middleware/   # Authentication, validation, and errors
        |-- router/       # API route definitions
        |-- schemas/      # Request validation schemas
        |-- service/      # Application and authentication logic
        `-- websocket.ts  # Live chat and socket authentication
```

## Requirements

- Node.js and npm
- A PostgreSQL database
- A Gemini API key

## Local setup

### 1. Configure the server

Copy `server/.env.example` to `server/.env` and replace the placeholder values. Set `CONNECTION_STRING` to your PostgreSQL connection string and `GEMINI_API_KEY` to your Gemini API key. The example file includes the server port and allowed client origin.

### 2. Configure the client

Copy `client/.env.example` to `client/.env`. Update `VITE_API_URL` and `VITE_SOCKET_URL` if your server is not running at the example URL.

### 3. Create the database tables

Run the schema against your PostgreSQL database before starting the server:

```bash
psql "your_postgresql_connection_string" -f server/database/schema.sql
```

The schema creates `users`, `refresh_tokens`, `debates`, and `messages`.

### 4. Install dependencies

In one terminal:

```bash
cd server
npm install
```

In another terminal:

```bash
cd client
npm install
```

### 5. Run the app

Start the server:

```bash
cd server
npm run dev
```

Start the client in a separate terminal:

```bash
cd client
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`), then sign up or log in to start a debate.

## Available scripts

### Server (`server/`)

- `npm run dev` - run the TypeScript server with file watching
- `npm run build` - compile the server with TypeScript
- `npm start` - run the compiled server from `dist/`

### Client (`client/`)

- `npm run dev` - start the Vite development server
- `npm run build` - type-check and build the client
- `npm run preview` - preview a production client build
- `npm run lint` - run ESLint

## API overview

All listed HTTP endpoints are served by the server. Routes marked as authenticated require a valid access token.

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/auth/signup` | Create an account |
| `POST` | `/auth/login` | Log in |
| `GET` | `/auth/user` | Get the authenticated user (authenticated) |
| `GET` | `/auth/refresh` | Refresh the access token using the refresh cookie |
| `POST` | `/auth/logout` | Log out and revoke the refresh token |
| `GET` | `/app/debates` | List the authenticated user's debates (authenticated) |
| `GET` | `/app/conversation/:debateId` | Load a debate's saved messages (authenticated) |


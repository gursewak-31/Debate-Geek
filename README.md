# Debate Geek

Debate Geek is an AI chat app where Gemini acts as a friendly debate opponent. Share an opinion or claim and the assistant takes the opposite side, replying with a short, playful counterargument. It keeps the conversation focused on the current debate, and after seven user messages it declares the user the winner and invites them to start another debate.

The app includes account signup and login, persistent per-user chat history, and live chat updates over WebSockets. The assistant is intentionally debate-focused and does not act as a general-purpose chatbot.

## Tech stack

- **Client:** React 19, TypeScript, Vite, Tailwind CSS
- **Server:** Node.js, Express, TypeScript, WebSockets
- **AI:** Google Gemini via `@google/genai` (model configured in `server/src/service/app-service.ts`)
- **Database:** PostgreSQL
- **Authentication:** JWT access tokens and refresh tokens stored as secure, HTTP-only cookies

## Project structure

```text
Debate-Geek/
├── client/   # React web app
└── server/   # Express API, WebSocket chat, and Gemini integration
```

## Requirements

- Node.js and npm
- A PostgreSQL database
- A Gemini API key

## Local setup

### 1. Configure the server

Copy `server/.env.example` to `server/.env`, then replace its placeholder values with your local settings. In particular, set `CONNECTION_STRING` to your PostgreSQL connection string and `GEMINI_API_KEY` to your Gemini API key. The example file already includes the required variable names and a default client origin.

The application expects `users`, `messages`, and refresh-token tables with columns used by the queries in `server/src/database/`. This repository does not currently include a schema or migration file, so create those tables before starting the server.

### 2. Configure the client

Create `client/.env` with the server's HTTP and WebSocket URLs:

```env
VITE_API_URL=http://localhost:3000
VITE_SOCKET_URL=ws://localhost:3000
```

Set `CLIENT_ORIGIN` to the origin where the client is running. Keep the client API and socket URLs pointed at the same server.

### 3. Install dependencies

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

### 4. Run the app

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

Open the local URL printed by Vite (usually `http://localhost:5173`), then sign up or log in to start chatting.

## Available scripts

### Server (`server/`)

- `npm run dev` — run the TypeScript server with file watching
- `npm run build` — compile the server with TypeScript
- `npm start` — run the compiled server from `dist/`

### Client (`client/`)

- `npm run dev` — start the Vite development server
- `npm run build` — type-check and build the client
- `npm run preview` — preview a production client build
- `npm run lint` — run ESLint

## API overview

The server exposes these HTTP routes:

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/auth/signup` | Create an account |
| `POST` | `/auth/login` | Log in |
| `GET` | `/auth/user` | Get the authenticated user |
| `GET` | `/auth/refresh` | Refresh the access token |
| `POST` | `/auth/logout` | Log out and revoke the refresh token |
| `GET` | `/app/conversation` | Load the authenticated user's saved messages |

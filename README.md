# Dialogue | Full-stack AI chat

A conversational AI application built with React, TypeScript, FastAPI, MySQL and OpenAI. Conversation history is persisted on the server and passed back to the model to maintain context across turns.

## Engineering highlights

- Persistent multi-turn conversations with ordered messages and a history panel.
- Layered backend architecture: REST controllers, services, repositories and SQLAlchemy models.
- Typed frontend API client, DTO mapping and consistent frontend/backend error codes.
- Configurable OpenAI integration, database-backed conversation history and API health endpoint.

**Stack:** React · TypeScript · Vite · Python · FastAPI · SQLAlchemy · MySQL · OpenAI API

---

## Project purpose

**Dialogue** is a personal chat experience built around:

- **Continuous conversation** — the model receives recent message history from the database on every turn, not only the latest line.
- **Persistent history** — conversations and messages survive refresh and can be reopened from a side panel.
- **A calm, minimal UI** — presence animations, typewriter-style messages, and a focused single-screen layout.

The backend is the source of truth for data. The frontend is a thin client that calls a REST API; there is no demo or `localStorage` chat store in production flow.

---

## Quick start (local)

| Step | Where | Command |
|------|--------|---------|
| 1 | `gptBack` | `.\dev.ps1` — **starts the API server** |
| 2 | `gptFront` | `npm run dev` — starts the UI |

First time only: complete [one-time setup](#one-time-setup) below (venv, `.env`, MySQL schema).

---

## Repository layout

```
gptPj/
├── gptFront/          # React + TypeScript + Vite
├── gptBack/           # Python + FastAPI + SQLAlchemy
├── database/          # MySQL schema (canonical copy)
│   └── conversations.sql
└── README.md
```

| Part | Role |
|------|------|
| **gptFront** | Chat UI, history panel, API client, user-facing error messages |
| **gptBack** | REST API, OpenAI integration, business logic, MySQL access |
| **database/** | `dialogue` schema: `conversations` + `messages` tables |

---

## Architecture

```mermaid
flowchart LR
  subgraph browser [Browser]
    UI[gptFront React]
  end

  subgraph server [Local server]
    API[FastAPI gptBack]
    OAI[OpenAI API]
  end

  DB[(MySQL dialogue)]

  UI -->|REST JSON| API
  API --> DB
  API --> OAI
```

### Request flow (send message)

1. User sends text in **gptFront**.
2. **POST** `/api/v1/conversations/{id}/messages` hits **gptBack**.
3. Backend saves the user message (`author = human`), loads conversation history from MySQL.
4. History is sent to **OpenAI Chat Completions** (with a configurable system prompt and message window).
5. Assistant reply is saved (`author = assistant`) and returned with the user message.
6. UI appends both messages and refreshes the history list when needed.

### Backend layers (`gptBack`)

| Layer | Responsibility |
|-------|----------------|
| `api/v1/` | HTTP routes, request/response models |
| `services/` | Use cases (create conversation, send message, OpenAI) |
| `repositories/` | SQLAlchemy queries only |
| `models/db_models.py` | ORM aligned with `conversations.sql` |
| `errors/` | Stable `ErrorCode` enum + default English messages |

### Frontend layers (`gptFront`)

| Area | Responsibility |
|------|----------------|
| `services/api/` | `fetch` client, DTO mapping |
| `errors/` | Error codes (synced with backend) + UI messages |
| `components/` | Chat, history panel, presence |

### Data model (MySQL)

- **`conversations`** — `id` (UUID), optional `title`, `created_at`, `updated_at`
- **`messages`** — ordered by `sequence_number`; `author` is `human` (UI: user) or `assistant`

API responses use `user` / `assistant`; the database uses `human` / `assistant` per the schema.

---

## Prerequisites

- **Node.js** 18+ (for gptFront)
- **Python** 3.11+ (for gptBack)
- **MySQL** 8.x (local)
- **OpenAI API key** — [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

---

## One-time setup

### 1. Database

Create the schema once (adjust user/password as needed):

```bash
mysql -u root -p < database/conversations.sql
```

Or from PowerShell in the project root:

```powershell
Get-Content database\conversations.sql | mysql -u root -p
```

This creates database **`dialogue`** and tables `conversations`, `messages`.

### 2. Backend dependencies and `.env`

```powershell
cd gptBack
.\scripts\setup.ps1
```

Or manually: `python -m venv .venv` → `pip install -r requirements.txt` → `copy .env.example .env`

Edit **`gptBack/.env`** (required before the server can handle chat):

| Variable | Description |
|----------|-------------|
| `MYSQL_HOST` | e.g. `127.0.0.1` or `localhost` |
| `MYSQL_PORT` | e.g. `3306` or `3307` |
| `MYSQL_USER` | MySQL user |
| `MYSQL_PASSWORD` | MySQL password |
| `MYSQL_DATABASE` | Must be `dialogue` |
| `OPENAI_API_KEY` | Your OpenAI key |
| `OPENAI_MODEL` | e.g. `gpt-4o-mini` |
| `CORS_ORIGINS` | Vite URLs (default includes `localhost:5173`) |

### 3. Frontend `.env`

```powershell
cd gptFront
copy .env.example .env
```

Set `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1`

---

## Start the backend server

From the **`gptBack`** folder, run:

```powershell
cd gptBack
.\dev.ps1
```

Alternative (same result): double-click **`dev.bat`**, or `.\.venv\Scripts\python.exe run.py` after activating the venv.

**Do not use** bare `python run.py` without the venv — it will fail with `ModuleNotFoundError: uvicorn`.

### Server is listening when you see

```text
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Application startup complete.
```

Default listen address: **`127.0.0.1:8000`** (from `HOST` and `PORT` in `.env`).

### Verify the server

| Check | URL |
|-------|-----|
| Root | [http://127.0.0.1:8000](http://127.0.0.1:8000) |
| Health | [http://127.0.0.1:8000/api/v1/health](http://127.0.0.1:8000/api/v1/health) → `{"status":"ok"}` |
| API docs | [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) |

Stop the server with **Ctrl+C** in that terminal.

---

## Start the frontend

From **`gptFront`**:

```powershell
cd gptFront
npm install
npm run dev
```

Open the URL Vite prints (usually [http://localhost:5173](http://localhost:5173)).

### Production build (optional)

```powershell
npm run build
npm run preview
```

---

## API overview (`/api/v1`)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Service health check |
| `GET` | `/conversations` | List summaries (title, preview, counts) |
| `GET` | `/conversations/{id}` | Full conversation with all messages |
| `POST` | `/conversations` | New conversation (optional `greeting`, default `"Hello."`) |
| `POST` | `/conversations/{id}/messages` | Send user message; returns user + assistant messages |

### Error responses

Errors return a consistent JSON body:

```json
{
  "code": "CONVERSATION_NOT_FOUND",
  "message": "Conversation not found.",
  "details": { "conversationId": "..." }
}
```

Codes are defined in `gptBack/app/errors/codes.py` and mirrored in `gptFront/src/errors/codes.ts`.

---

## Typical local workflow

1. Start **MySQL**.
2. **Terminal 1** — `cd gptBack` → **`.\dev.ps1`** (leave running; confirm `Uvicorn running on http://127.0.0.1:8000`).
3. **Terminal 2** — `cd gptFront` → **`npm run dev`**.
4. Open the UI in the browser; use **Past dialogues** for history.

---

## Security notes

- Never commit **`.env`** files (they are gitignored).
- Keep `OPENAI_API_KEY` only on the server (`gptBack`), not in frontend env as a secret (the frontend only needs the public API URL).
- Rotate API keys if they were exposed.

---

## License

Private / educational project — add a license here if you publish the repo.

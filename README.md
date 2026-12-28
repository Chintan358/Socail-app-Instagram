# Lumina — Social Media Web Application

Lumina is a full-stack, Instagram-inspired social media web application built with **React (Vite + Tailwind CSS)** and **Django REST Framework**, backed by **SQLite** and **Cloudinary** for media storage.

---

## Features

- **Authentication & Security**: Custom user model (`CustomUser`), registration, email-or-username login, JWT access/refresh tokens with rotation & blacklisting, protected routes, change/forgot/reset password, and rate-limited auth endpoints.
- **Profiles**: View/edit profile, Cloudinary avatar upload (with old avatar cleanup), followers/following counts & lists, follow/unfollow.
- **Posts & Media**: Upload JPG/JPEG/PNG/WEBP images (validated by MIME type, size <= 5 MB, and Pillow integrity) to Cloudinary, edit captions, delete posts (with Cloudinary asset cleanup), and shareable `/p/:id` links.
- **Feed & Explore**: Personalized paginated feed (followed users + own posts), public explore grid, and debounced user search.
- **Interactions**: Like/unlike, comments (add/delete with ownership checks), private bookmarks/saved posts.
- **Notifications & Messaging**: Activity notifications (follow, like, comment, message — excluding self-actions) and 1-to-1 private messaging with unread counts.

---

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router DOM, Axios, Context API, Lucide React, Vitest + React Testing Library
- **Backend**: Python, Django, Django REST Framework, DRF Simple JWT, Django CORS Headers, Pillow, WhiteNoise, Gunicorn
- **Database**: PostgreSQL in production via `DATABASE_URL` (`dj-database-url` + `psycopg2-binary`), with SQLite fallback for zero-setup local dev
- **Media Storage**: Cloudinary (Python SDK, server-side uploads only)
- **Deployment**: Render (Backend + Managed PostgreSQL) & Vercel (Frontend)

---

## Project Structure

```text
.
├── backend/
│   ├── apps/
│   │   ├── accounts/       # CustomUser, JWT auth, password reset
│   │   ├── profiles/       # Profile, avatar upload, search, suggestions
│   │   ├── posts/          # Post, Like, feed, explore
│   │   ├── comments/       # Comment CRUD
│   │   ├── follows/        # Follow/unfollow & constraints
│   │   ├── bookmarks/      # Private saved posts
│   │   ├── notifications/  # Activity notifications
│   │   ├── messaging/      # Conversation, ConversationMember, Message
│   │   └── common/         # Cloudinary utils, pagination, permissions, exception handler
│   ├── config/             # Django settings & root URLs
│   ├── build.sh            # Render build script
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     # common, layout, posts
│   │   ├── context/        # AuthContext, ToastContext
│   │   ├── hooks/          # useDebounce
│   │   ├── pages/          # auth, home, explore, profile, post, saved, notifications, messages, settings
│   │   ├── services/       # Axios client + interceptors & domain API services
│   │   ├── test/           # Vitest unit/component tests
│   │   └── utils/          # constants & formatters
│   ├── vercel.json         # SPA rewrite rules
│   └── .env.example
├── render.yaml             # Render Blueprint configuration
└── README.md
```

---

## Local Development Setup

### 1. Backend Setup

```bash
cd backend
python -m venv venv
# Windows PowerShell:
.\venv\Scripts\Activate.ps1
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

Backend runs at `http://localhost:8000` (API base: `http://localhost:8000/api/v1`).

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## Environment Variables

### Backend (`backend/.env`)

- `SECRET_KEY` — Django secret key
- `DEBUG` — `True` locally, `False` in production
- `ALLOWED_HOSTS` — Comma-separated hostnames (e.g. `lumina-api.onrender.com`)
- `CORS_ALLOWED_ORIGINS` — Comma-separated allowed frontend origins (e.g. `https://your-app.vercel.app`)
- `CSRF_TRUSTED_ORIGINS` — Comma-separated trusted origins
- `DATABASE_PATH` — Leave empty locally (`backend/db.sqlite3`); set to `/var/data/db.sqlite3` on Render
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Cloudinary credentials (never exposed to frontend)
- `APP_NAME` — Configurable app name (default `Lumina`)
- `FRONTEND_URL` — Frontend URL for password reset links

### Frontend (`frontend/.env`)

- `VITE_API_BASE_URL` — Backend API base URL (e.g. `https://lumina-api.onrender.com/api/v1`)
- `VITE_APP_NAME` — Display name (default `Lumina`)

---

## Testing

### Backend Tests (Django)

```bash
backend/venv/Scripts/python.exe backend/manage.py test apps --verbosity=2
```

### Frontend Tests (Vitest)

```bash
cd frontend
npm test
```

---

## Deployment

### Backend on Render

1. Push this repository to GitHub.
2. Create a new **Web Service** on Render pointing to `backend/` (or use `render.yaml`).
3. Attach a **Persistent Disk** mounted at `/var/data`.
4. Set environment variables (`SECRET_KEY`, `DEBUG=False`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS`, `DATABASE_PATH=/var/data/db.sqlite3`, `CLOUDINARY_*`, `FRONTEND_URL`).
5. Build command: `./build.sh`
6. Start command: `gunicorn config.wsgi:application --workers 1 --threads 4 --bind 0.0.0.0:$PORT`

> **SQLite on Render Limitations & Backup Strategy**:
> - Render's default filesystem is ephemeral; the Persistent Disk at `/var/data` is required for data persistence (available on paid Render instances).
> - SQLite supports a single writer at a time, so Gunicorn must run with `--workers 1 --threads 4` and cannot scale horizontally across multiple instances.
> - Schedule periodic SQLite backups (e.g., `sqlite3 /var/data/db.sqlite3 ".backup '/var/data/backup.sqlite3'"`) via Render Cron Jobs or shell access.

### Frontend on Vercel

1. Import the GitHub repository in Vercel and set the **Root Directory** to `frontend`.
2. Set `VITE_API_BASE_URL` to your Render backend URL (`https://<your-render-service>.onrender.com/api/v1`).
3. `frontend/vercel.json` is preconfigured for React Router SPA rewrites so page refreshes work on all routes.

---

## API Reference (`/api/v1/`)

- **Health**: `GET /health/`
- **Auth**: `POST /auth/register/`, `POST /auth/login/`, `POST /auth/logout/`, `POST /auth/token/refresh/`, `GET /auth/me/`, `POST /auth/password/change/`, `POST /auth/password/forgot/`, `POST /auth/password/reset/`
- **Profiles & Users**: `GET /profiles/<username>/`, `GET/PATCH /profiles/me/`, `DELETE /profiles/me/avatar/`, `GET /users/search/?q=`, `GET /users/suggestions/`
- **Posts & Likes**: `GET /posts/feed/`, `GET /posts/explore/`, `GET /posts/user/<username>/`, `POST /posts/`, `GET/PATCH/DELETE /posts/<id>/`, `POST/DELETE /posts/<id>/like/`, `GET /posts/<id>/likes/`
- **Comments**: `GET/POST /posts/<id>/comments/`, `GET/PATCH/DELETE /comments/<id>/`
- **Follows**: `POST/DELETE /follows/<username>/`, `GET /follows/<username>/followers/`, `GET /follows/<username>/following/`
- **Bookmarks**: `GET /bookmarks/`, `POST/DELETE /bookmarks/<post_id>/`
- **Notifications**: `GET /notifications/`, `PATCH /notifications/<id>/read/`, `POST /notifications/read-all/`
- **Messaging**: `GET/POST /messages/conversations/`, `GET /messages/conversations/<id>/`, `POST /messages/conversations/<id>/send/`

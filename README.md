# Lumina — Social Media Web Application

A full-stack, production-oriented social media web application inspired by Instagram, built with **React (Vite + Tailwind CSS)** and **Django REST Framework + SQLite + Cloudinary**.

## Technology Stack

- **Frontend**: React, Vite, Tailwind CSS, React Router DOM, Axios, Context API, Lucide React
- **Backend**: Python, Django, Django REST Framework, DRF Simple JWT, Django CORS Headers, Pillow
- **Database**: SQLite (with Render Persistent Disk at `/var/data/db.sqlite3` in production)
- **Media Storage**: Cloudinary (server-side uploads via Cloudinary Python SDK)
- **Deployment**: Backend on Render, Frontend on Vercel

## Project Structure

```text
.
├── backend/          # Django REST Framework API
├── frontend/         # React + Vite + Tailwind CSS SPA
├── .gitignore
└── README.md
```

*(Documentation will be expanded as each module is implemented.)*

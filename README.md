# MERN Stack Blog Application

A full-stack blog application built with **MongoDB**, **Express.js**, **React.js**, and **Node.js** (MERN Stack), featuring **TanStack Query** for frontend-backend integration, **Docker** containerization, and **CI/CD** automation with GitHub Actions.

## 📁 Project Structure

```
├── backend/                   # Express.js Backend API
│   ├── src/
│   │   ├── controllers/       # Route controllers
│   │   ├── models/            # Mongoose models
│   │   ├── routes/            # API routes
│   │   ├── __tests__/         # Jest test files
│   │   └── index.js           # Entry point
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .eslintrc.js
│   └── package.json
│
├── frontend/                  # React Frontend
│   ├── src/
│   │   ├── api/               # Axios API layer
│   │   ├── components/        # Reusable components
│   │   ├── pages/             # Page components
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── nginx.conf
│   ├── .eslintrc.cjs
│   └── package.json
│
├── .github/workflows/         # CI/CD Pipelines
│   ├── backend-ci.yml
│   ├── frontend-ci.yml
│   ├── backend-cd.yml
│   └── frontend-cd.yml
│
├── docker-compose.yml         # Multi-container orchestration
├── DEPLOYMENT_REPORT.md       # Deployment report
├── .gitignore
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local) or MongoDB Atlas account
- Docker & Docker Compose

### Local Development

**Backend:**
```bash
cd backend
cp .env.example .env     # Edit with your MongoDB URI
npm install
npm run dev
```

**Frontend:**
```bash
cd frontend
cp .env.example .env     # Edit with your API URL
npm install
npm run dev
```

### Docker Compose (Recommended)
```bash
# Start all services (frontend + backend + MongoDB)
docker-compose up --build

# Access the app:
# Frontend: http://localhost:3000
# Backend API: http://localhost:5000/api
```

## 🔗 API Endpoints

| Method | Endpoint          | Description        |
|--------|-------------------|--------------------|
| GET    | `/api/health`     | Health check       |
| GET    | `/api/posts`      | Get all posts      |
| GET    | `/api/posts/:id`  | Get single post    |
| POST   | `/api/posts`      | Create a post      |
| PUT    | `/api/posts/:id`  | Update a post      |
| DELETE | `/api/posts/:id`  | Delete a post      |

## 🐳 Docker

```bash
# Build and push backend
docker build -t <username>/mern-blog-backend ./backend
docker push <username>/mern-blog-backend

# Build and push frontend
docker build --build-arg VITE_API_URL=<backend-url>/api -t <username>/mern-blog-frontend ./frontend
docker push <username>/mern-blog-frontend
```

## ☁️ Cloud Deployment (Google Cloud Run)

```bash
gcloud run deploy mern-blog-backend \
  --image <username>/mern-blog-backend:latest \
  --region us-central1 --platform managed --allow-unauthenticated \
  --port 5000 --set-env-vars "MONGODB_URI=<atlas-uri>"

gcloud run deploy mern-blog-frontend \
  --image <username>/mern-blog-frontend:latest \
  --region us-central1 --platform managed --allow-unauthenticated --port 80
```

## ⚙️ GitHub Secrets for CI/CD

| Secret             | Description                        |
|--------------------|------------------------------------|
| `DOCKER_USERNAME`  | Docker Hub username                |
| `DOCKER_PASSWORD`  | Docker Hub access token            |
| `GCP_SA_KEY`       | GCP service account key (JSON)     |
| `MONGODB_URI`      | MongoDB Atlas connection string    |
| `FRONTEND_URL`     | Deployed frontend URL              |
| `BACKEND_API_URL`  | Deployed backend API URL           |

## 🛠 Tech Stack

- **Frontend:** React 18, Vite, TanStack Query, React Router, Axios
- **Backend:** Node.js, Express.js, Mongoose
- **Database:** MongoDB
- **DevOps:** Docker, Docker Compose, GitHub Actions, Google Cloud Run

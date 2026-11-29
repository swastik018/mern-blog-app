# MERN Stack Blog Application — Deployment Report

## Web Application Projects with React (CSE 3395)
### Assignment 4: Containerization, Cloud Deployment and CI/CD Automation

**Student Name:** Swastik Mohapatra  
**Registration Number:** 24E113C48  
**GitHub Profile:** https://github.com/swastik018  
**Date:** November 2026

### Submission URLs
| Resource | URL |
|----------|-----|
| **GitHub Repository** | `https://github.com/swastik018/mern-blog-app` |
| **Docker Hub (Backend)** | `https://hub.docker.com/r/swastik018/mern-blog-backend` |
| **Docker Hub (Frontend)** | `https://hub.docker.com/r/swastik018/mern-blog-frontend` |
| **Deployed App (Render)** | `https://mern-blog-frontend-latest-66uu.onrender.com` |
| **Backend API (Render)** | `https://mern-blog-backend-latest-1.onrender.com` |

---

## 1. Project Overview

This report documents the containerization, cloud deployment, and CI/CD automation of a full-stack MERN (MongoDB, Express.js, React.js, Node.js) Blog Application. The frontend uses **TanStack Query (React Query)** for efficient server-state management and **React Router** for client-side navigation. The backend provides a RESTful API for CRUD operations on blog posts.

---

## 2. Application Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Client Browser                       │
│                    (React Frontend)                      │
│         React Router + TanStack Query + Axios            │
│                   Port 3000 (nginx)                      │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTP REST API Calls
                        ▼
┌─────────────────────────────────────────────────────────┐
│                   Backend API Server                     │
│               Express.js + Mongoose ODM                  │
│                      Port 5000                           │
└───────────────────────┬─────────────────────────────────┘
                        │ MongoDB Connection
                        ▼
┌─────────────────────────────────────────────────────────┐
│                    MongoDB Database                      │
│          (Local: Docker / Cloud: MongoDB Atlas)          │
│                      Port 27017                          │
└─────────────────────────────────────────────────────────┘
```

---

## 3. Docker Containerization

### 3.1 Backend Dockerfile

The backend uses a **Node.js 18 Alpine** image for a minimal footprint:
- Copies `package.json` and runs `npm ci --only=production` to install only production dependencies.
- Copies the `src/` directory containing the application code.
- Exposes port 5000 and starts the server with `node src/index.js`.

### 3.2 Frontend Dockerfile (Multi-Stage Build)

The frontend uses a **two-stage build** for an optimized production image:
- **Stage 1 (Build):** Uses `node:18-alpine`, installs dependencies, accepts `VITE_API_URL` as a build argument, and runs `npm run build` to produce static assets.
- **Stage 2 (Serve):** Uses `nginx:alpine`, copies the built assets and a custom `nginx.conf` to serve the React SPA with proper routing support.

### 3.3 .dockerignore Files

Both services have `.dockerignore` files to exclude `node_modules`, `.env`, `.git`, test files, and other non-essential files, reducing the Docker build context size.

---

## 4. Docker Compose Configuration

The `docker-compose.yml` orchestrates three services:

| Service    | Image / Build      | Port Mapping | Purpose                        |
|------------|---------------------|--------------|--------------------------------|
| `mongodb`  | `mongo:7`           | 27017:27017  | Database service               |
| `backend`  | Built from `./backend` | 5000:5000    | REST API server                |
| `frontend` | Built from `./frontend` | 3000:80      | React SPA served by nginx      |

**Key configurations:**
- **Service dependencies:** `backend` depends on `mongodb`; `frontend` depends on `backend`.
- **Environment variables:** `MONGODB_URI` points to the Docker MongoDB service (`mongodb://mongodb:27017/mern-blog`).
- **Named volume:** `mongo-data` persists database data across container restarts.
- **Custom bridge network:** `mern-blog-network` enables inter-service communication.

**Commands:**
```bash
# Start all services
docker compose up --build

# Start in detached mode
docker compose up -d --build

# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v
```

**Verified Local Container Execution (`docker images` & `docker ps`):**
```text
IMAGE                              ID             DISK USAGE   CONTENT SIZE
mongo:7                            41e8195b2791        1.2GB          305MB
wapwrassignment4-backend:latest    2e3fc30b79f6        212MB         51.2MB
wapwrassignment4-frontend:latest   3c3c60b99ea5        103MB         28.9MB

NAMES                IMAGE                       STATUS          PORTS
mern-blog-frontend   wapwrassignment4-frontend   Up              0.0.0.0:3000->80/tcp
mern-blog-backend    wapwrassignment4-backend    Up              0.0.0.0:5000->5000/tcp
mern-blog-mongodb    mongo:7                     Up              0.0.0.0:27017->27017/tcp
```

---

## 5. Cloud Deployment

### 5.1 MongoDB Atlas Configuration

1. Created a free-tier MongoDB Atlas cluster (M0).
2. Created a database user with read/write privileges.
3. Whitelisted IP addresses (or allowed access from anywhere for Cloud Run).
4. Obtained the connection string: `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/mern-blog`

### 5.2 Docker Hub

1. Created Docker Hub repositories:
   - `swastik018/mern-blog-backend`
   - `swastik018/mern-blog-frontend`
2. Built and pushed images:
```bash
# Backend
cd backend
docker build -t swastik018/mern-blog-backend:latest .
docker push swastik018/mern-blog-backend:latest

# Frontend
cd frontend
docker build --build-arg VITE_API_URL=<cloud-run-backend-url>/api \
  -t swastik018/mern-blog-frontend:latest .
docker push swastik018/mern-blog-frontend:latest
```

### 5.3 Cloud Platform Deployment (Render)

Both containerized services are deployed to **Render** (`render.com`) directly from the Docker Hub registry (`swastik018/mern-blog-backend:latest` and `swastik018/mern-blog-frontend:latest`):

1. **Backend Web Service (`mern-blog-backend`):**
   - Deployed from existing Docker image: `docker.io/swastik018/mern-blog-backend:latest`
   - Configured environment variables: `MONGODB_URI` (MongoDB Atlas connection string) and `FRONTEND_URL` (live frontend URL for CORS)
2. **Frontend Web Service (`mern-blog-frontend`):**
   - Deployed from existing Docker image: `docker.io/swastik018/mern-blog-frontend:latest`
   - Built via GitHub Actions with `VITE_API_URL` pointing to the deployed backend `/api` endpoint
   - Nginx dynamically binds to Render's injected `PORT` environment variable (`${PORT:-80}`)

*(Note: Google Cloud Run was initially evaluated, but GCP billing in India enforced a minimum ₹1,000 prepayment even on the Free Trial account, so Render's free container hosting was used to deploy the exact same Docker Hub images.)*

---

## 6. CI/CD Automation with GitHub Actions

### 6.1 Continuous Integration (CI)

Two CI workflows trigger on push/PR to `main`:

**Backend CI** (`backend-ci.yml`):
1. Checks out code
2. Sets up Node.js 18
3. Installs dependencies (`npm ci`)
4. Runs ESLint linting (`npm run lint`)
5. Runs Jest tests (`npm test`)

**Frontend CI** (`frontend-ci.yml`):
1. Checks out code
2. Sets up Node.js 18
3. Installs dependencies (`npm ci`)
4. Runs ESLint linting (`npm run lint`)
5. Builds the React application (`npm run build`)

### 6.2 Continuous Deployment (CD)

Two CD workflows trigger on push to `main` (and support manual `workflow_dispatch`):

**Backend CD** (`backend-cd.yml`):
1. Logs in to Docker Hub
2. Builds and pushes the Docker image (tagged with `latest` and commit SHA)
3. Triggers the Render Deploy Hook to automatically redeploy the backend container

**Frontend CD** (`frontend-cd.yml`):
1. Logs in to Docker Hub
2. Builds and pushes the Docker image with `VITE_API_URL` passed as a build argument
3. Triggers the Render Deploy Hook to automatically redeploy the frontend container

### 6.3 GitHub Secrets Required

The following secrets are configured in the GitHub repository **Settings → Secrets and variables → Actions**:

| Secret Name | Description |
|---|---|
| `DOCKER_USERNAME` | Docker Hub username (`swastik018`) |
| `DOCKER_PASSWORD` | Docker Hub Personal Access Token |
| `BACKEND_API_URL` | Deployed backend API URL (e.g., `https://.../api`) |
| `RENDER_BACKEND_DEPLOY_HOOK` | Render Deploy Hook URL for `mern-blog-backend` |
| `RENDER_FRONTEND_DEPLOY_HOOK` | Render Deploy Hook URL for `mern-blog-frontend` |

---

## 7. Technology Stack Summary

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18, Vite, TanStack Query | UI, build tooling, server-state |
| Backend | Node.js, Express.js, Mongoose | REST API, database ORM |
| Database | MongoDB 7 / MongoDB Atlas | Document database |
| Container | Docker, Docker Compose | Containerization, orchestration |
| Registry | Docker Hub | Container image storage |
| Cloud | Render (Docker Web Services) | Containerized cloud hosting |
| CI/CD | GitHub Actions | Automated testing and deployment |

---

## 8. Challenges Encountered

1. **CORS Configuration:** The frontend and backend run on different origins in production. Configured CORS in Express to allow `FRONTEND_URL` dynamically via environment variables.

2. **React Router + nginx:** The React SPA needs all routes to serve `index.html`. Configured `try_files $uri $uri/ /index.html` in `nginx.conf`.

3. **Build-time vs Runtime Variables:** Vite embeds environment variables at build time. Used Docker `ARG` to inject `VITE_API_URL` during the Docker image build process.

4. **Service Dependencies in Docker Compose:** Ensured the backend starts after MongoDB, and the frontend starts after the backend, using the `depends_on` directive.

5. **Cloud Platform Billing & Dynamic Port Binding:** Google Cloud Billing required a ₹1,000 minimum prepayment in India even after Free Trial card verification, blocking Cloud Run activation. Migrated cloud hosting to Render's free Docker Web Service tier and updated the frontend Nginx container entrypoint to bind dynamically to `${PORT:-80}` so the same Docker image runs both locally (port 80) and on Render (injected `PORT`).

---

## 9. Role of Each Tool in the Deployment Process

| Tool | Role |
|---|---|
| **Docker** | Packages each service (frontend/backend) into portable containers |
| **Docker Compose** | Orchestrates multi-container setup (frontend + backend + MongoDB) |
| **Docker Hub** | Cloud registry to store and distribute Docker images |
| **GitHub Actions** | Automates CI (lint + test) and CD (build + push + deploy) pipelines |
| **Render / Cloud Platform** | Pulls Docker Hub images and hosts containerized services with public HTTPS URLs |

---

## 10. Conclusion

This assignment demonstrates a complete DevOps pipeline for a MERN Stack Blog Application — from local development with Docker Compose to cloud deployment from Docker Hub with MongoDB Atlas, with fully automated CI/CD pipelines using GitHub Actions. The containerization ensures consistent environments across development, testing, and production, while the CI/CD pipelines automate the entire build-test-deploy lifecycle.

---

## 11. Deployment & Execution Screenshots

### 11.1 GitHub Actions CI/CD Workflows Passing
![GitHub Actions CI/CD Workflows](screenshots/01-github-actions-cicd.png)

### 11.2 Docker Hub — Backend Image Published (`swastik018/mern-blog-backend`)
![Docker Hub Backend Tags](screenshots/02-dockerhub-backend.png)

### 11.3 Docker Hub — Frontend Image Published (`swastik018/mern-blog-frontend`)
![Docker Hub Frontend Tags](screenshots/03-dockerhub-frontend.png)

### 11.4 Cloud Deployment — Render Dashboard (Both Services Live)
![Render Dashboard](screenshots/04-render-dashboard.png)

### 11.5 Blog Application Running in the Cloud (Initial Home Page)
![Live Blog App Home](screenshots/05-live-app-home.png)

### 11.6 Blog Application Running in the Cloud (Post Created & Persisted in MongoDB Atlas)
![Live Blog App Post Created](screenshots/06-live-app-post-created.png)

### 11.7 Application Running Locally via Docker Compose (`http://localhost:3000`)
![Docker Compose Local App](screenshots/07-docker-compose-local-app.png)

# 🏛️ GovAI Nexus

### AI-Powered Digital Governance Platform

<p align="center">
  <strong>Smarter Government. Faster Services. Transparent Governance.</strong>
</p>

<p align="center">
  An independent academic and portfolio project exploring AI-assisted digital governance for Tamil Nadu.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-Academic%20%26%20Portfolio-635BDB?style=for-the-badge" alt="Academic Project"/>
  <img src="https://img.shields.io/badge/Python-3.12-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React"/>
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/React%20Native-Mobile-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native"/>
</p>

<p align="center">
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-technology-stack">Technology</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-installation--setup">Installation</a> •
  <a href="#-deployment">Deployment</a>
</p>

---

> [!IMPORTANT]
> **Project Disclaimer**
>
> GovAI Nexus is an independent academic and portfolio simulation project. It is not affiliated with, endorsed by, or operated by the Government of Tamil Nadu or any government agency. Do not use this application to store real citizen information or sensitive government data.

---

## 📌 Overview

**GovAI Nexus** is a full-stack digital governance platform designed to explore how artificial intelligence, automation, and modern software engineering can support government service delivery and administrative workflows.

The platform brings citizen-facing services, employee operations, officer-level monitoring, administrative management, AI-assisted capabilities, and mobile access into one integrated ecosystem.

It demonstrates a centralized approach to:

- Digital government service access.
- Citizen applications and grievance management.
- Document submission and verification workflows.
- Government employee task management.
- Department and administrative oversight.
- AI-assisted information retrieval.
- Analytics and operational insights.
- Mobile-based citizen services.

The system consists of a React web application, a React Native mobile application, and a Python FastAPI backend.

## ✨ Platform Features

### 🌐 1. Public Government Portal

A centralized public-facing interface for accessing government-related information and services.

- Government services and schemes.
- Public announcements.
- Department information.
- Public information and resources.

### 👤 2. Citizen Portal

A unified interface for citizens to interact with available services.

- Browse government services and schemes.
- Submit service applications.
- Track application progress.
- Manage submitted documents.
- File grievances and feedback.
- Access AI-assisted information.

### 💼 3. Employee Portal

A workflow-oriented workspace for government employees.

- View assigned applications.
- Review submitted documents.
- Process application workflows.
- Manage assigned tasks.
- Record application notes.
- Track task progress.

### 🏢 4. Officer Portal

An administrative monitoring interface for officers and department-level operations.

- Review applications and grievances.
- Monitor employee workloads.
- View departmental analytics.
- Track administrative workflows.

### ⚙️ 5. Administration Portals

Administrative capabilities for platform management and oversight.

- User management.
- Department management.
- Platform administration.
- Audit information.
- Administrative monitoring.

### 🧠 6. AI & Analytics Centre

An AI-assisted environment for information retrieval and operational insights.

- Gemini-powered AI assistance.
- Retrieval-Augmented Generation (RAG).
- OCR-related document workflows.
- Sentiment summaries.
- Heuristic predictions.
- Analytics and information exploration.

### 📱 7. Mobile Application

A cross-platform mobile application developed using React Native and Expo.

- Citizen service access.
- Document workflows.
- Offline-related capabilities.
- Mobile application integration with the backend.

> [!NOTE]
> Some capabilities are prototypes or heuristic implementations rather than production-grade services. Refer to the source code and tests to understand their actual implementation status.

---

## 🏗️ Architecture

GovAI Nexus follows a modular full-stack architecture connecting web and mobile clients to a centralized backend.

```mermaid
flowchart TB
    A["GovAI Nexus Platform"]

    A --> B["Web Application"]
    A --> C["Mobile Application"]

    B --> D["Public Portal"]
    B --> E["Citizen Portal"]
    B --> F["Employee Portal"]
    B --> G["Officer Portal"]
    B --> H["Administration"]
    B --> I["AI & Analytics"]

    C --> J["React Native / Expo"]

    D --> K["FastAPI Backend"]
    E --> K
    F --> K
    G --> K
    H --> K
    I --> K
    J --> K

    K --> L["Application Services"]
    K --> M["AI & Retrieval Modules"]
    K --> N["Database Layer"]

    L --> N
    M --> N
```

### System Components

| Component | Technology |
|---|---|
| Web application | React, TypeScript, Vite |
| Mobile application | React Native, Expo |
| Backend API | Python, FastAPI |
| ORM | SQLAlchemy |
| Database migrations | Alembic |
| Local database | SQLite |
| Deployment database | PostgreSQL |
| AI integration | Gemini |
| Retrieval | RAG modules |
| OCR | OCR-related modules |
| Deployment | Docker Compose, Nginx |
| CI | GitHub Actions |

---

## 🛠️ Technology Stack

### Frontend

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white"/>
</p>

- React
- TypeScript
- Vite
- Tailwind CSS

### Backend & Database

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white"/>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white"/>
  <img src="https://img.shields.io/badge/SQLAlchemy-D71F00?style=flat"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat&logo=sqlite&logoColor=white"/>
</p>

- Python 3.12
- FastAPI
- SQLAlchemy
- Alembic
- SQLite
- PostgreSQL

### Artificial Intelligence

<p>
  <img src="https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat&logo=googlegemini&logoColor=white"/>
  <img src="https://img.shields.io/badge/RAG-AI%20Retrieval-635BDB?style=flat"/>
</p>

- Gemini integration
- Retrieval-Augmented Generation
- OCR-related workflows
- Analytics and heuristic prediction modules

### Mobile Development

<p>
  <img src="https://img.shields.io/badge/React_Native-20232A?style=flat&logo=react&logoColor=61DAFB"/>
  <img src="https://img.shields.io/badge/Expo-000020?style=flat&logo=expo&logoColor=white"/>
</p>

- React Native
- Expo

### DevOps & Deployment

<p>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white"/>
  <img src="https://img.shields.io/badge/Nginx-009639?style=flat&logo=nginx&logoColor=white"/>
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=flat&logo=githubactions&logoColor=white"/>
</p>

- Docker Compose
- Nginx
- GitHub Actions

---

## 📂 Repository Structure

```text
GovAI-Nexus/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   │
│   ├── ai_engine/
│   ├── alembic/
│   ├── tests/
│   └── requirements.txt
│
├── src/
│   └── React web application
│
├── mobile/
│   └── Expo / React Native application
│
├── nginx/
│   └── Reverse-proxy configuration
│
├── docs/
│   └── Project and deployment documentation
│
├── Dockerfile.backend
├── Dockerfile.frontend
├── docker-compose.yml
└── package.json
```

---

## 🚀 Installation & Setup

### Prerequisites

Install the following tools before starting:

| Tool | Requirement |
|---|---|
| Python | 3.12 |
| Node.js | 22.12 or newer |
| npm | Compatible with installed Node.js |
| Git | Latest stable version |
| Docker | Optional |
| Docker Compose | Optional |

### 1. Clone the Repository

```bash
git clone https://github.com/suvinbrettleeroy/GovAI-Nexus.git

cd GovAI-Nexus
```

### 2. Configure the Backend

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate it:

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**

```bash
source .venv/bin/activate
```

Install backend dependencies:

```bash
python -m pip install -r backend/requirements.txt
```

### 3. Configure Environment Variables

Copy the backend environment example to a root-level `.env` file.

```powershell
# Windows PowerShell
Copy-Item backend/.env.example .env
```

Configure the required values for your environment.

Never commit `.env` files or real credentials.

### 4. Run Database Migrations

```bash
alembic -c backend/alembic.ini upgrade head
```

### 5. Start the Backend

```bash
python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8080 --reload
```

Backend:

```text
http://localhost:8080
```

Health check:

```text
http://localhost:8080/health
```

API documentation:

```text
http://localhost:8080/api/v1/docs
```

### 6. Start the Frontend

Open another terminal in the repository root.

```bash
npm install
```

Start the web application:

```bash
npm run dev:ui
```

Frontend:

```text
http://localhost:4000
```

During local development, Vite proxies `/api` requests to the backend on port `8080`.

### 7. Start the Mobile Application

```bash
cd mobile

npm install

npx expo start
```

Configure the API base URL in `mobile/app.json` to point to a backend address accessible from your simulator or device.

---

## 🔐 Environment Configuration

The backend reads environment variables and a root-level `.env` file.

| Variable | Description |
|---|---|
| `SECRET_KEY` | Required outside development; signs and verifies authentication tokens. |
| `ENVIRONMENT` | Application environment, such as `development` or `production`. |
| `DATABASE_URL` | Optional database connection URL. SQLite is used for development when omitted. |
| `GEMINI_API_KEY` | Google Gemini API key. |
| `OPENAI_API_KEY` | Optional provider key for features configured to use OpenAI. |
| `CORS_ORIGINS` | Allowed browser origins. |
| `UPLOAD_DIR` | Upload storage path. |
| `MAX_UPLOAD_SIZE_BYTES` | Maximum upload size; defaults to 5 MB. |

### Example Development Configuration

```env
ENVIRONMENT=development
SECRET_KEY=<generate-a-unique-secret>
GEMINI_API_KEY=<your-gemini-api-key>
CORS_ORIGINS=["http://localhost:4000"]
UPLOAD_DIR=backend/data/uploads
```

For PostgreSQL deployment, configure `DATABASE_URL` with the connection URL supplied by your database provider.

**Security reminder:** Never expose API keys, database credentials, private keys, or passwords in source code or public repositories.

---

## 🧪 Testing & Quality Checks

### Backend Tests

Run from the repository root with the Python environment activated:

```bash
python -m pytest backend/tests -v
```

### Frontend Linting

```bash
npm run lint
```

### Frontend Production Build

```bash
npm run build
```

Review test results and build output before deployment.

---

## ☁️ Deployment

### Render — Backend Deployment

Create a Python 3 Web Service using the repository root as its root directory.

**Build Command**

```bash
pip install -r backend/requirements.txt
```

**Start Command**

```bash
uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT
```

Configure the following environment variables in Render:

- `SECRET_KEY`
- `ENVIRONMENT=production`
- `DATABASE_URL`
- Required AI provider keys
- `CORS_ORIGINS`

Use persistent or external storage if uploaded files must survive service restarts. Render service filesystems are otherwise ephemeral.

> [!WARNING]
> The frontend API client currently uses the same-origin `/api/v1` path. A separately deployed frontend requires a reverse proxy or API-base configuration that routes requests to the backend.

### Docker Compose

Configure required environment variables before starting the services.

Start database and Redis:

```bash
docker compose up -d db redis
```

Run migrations:

```bash
docker compose run --rm api alembic -c backend/alembic.ini upgrade head
```

Start the platform:

```bash
docker compose up --build -d
```

The Compose configuration includes:

- API backend
- Frontend
- Nginx reverse proxy
- PostgreSQL
- Redis

---

## 🔒 Security & Privacy

Security and privacy are important considerations in the design of GovAI Nexus.

- Use unique production secrets.
- Store credentials in deployment-provider secret management.
- Never commit `.env` files or API keys.
- Do not store real citizen information.
- Do not use real citizen documents in demonstrations.
- Review access controls and environment configuration before deployment.

> This project has not undergone a formal security or compliance audit.

---

## 📈 Project Scope & Implementation Status

GovAI Nexus is an evolving academic and portfolio project.

Its purpose is to demonstrate the integration of:

- Full-stack application development.
- Digital service workflows.
- Role-oriented portals.
- AI-assisted information retrieval.
- Document-related workflows.
- Analytics and administrative monitoring.
- Cross-platform mobile development.

Some modules are prototypes, stubs, or heuristic implementations. Their actual capabilities should be assessed through the source code and tests rather than inferred from the feature descriptions.

---

## 👨‍💻 Contributor

<p align="center">
  <a href="https://github.com/suvinbrettleeroy">
    <img src="https://avatars.githubusercontent.com/u/226311077?v=4" width="110" alt="Suvin Brettlee Roy B"/>
  </a>
</p>

<h3 align="center">Suvin Brettlee Roy B</h3>

<p align="center">
  <a href="https://github.com/suvinbrettleeroy">@suvinbrettleeroy</a>
</p>

---

## 📄 License

No license file is currently included in this repository. Reuse and redistribution terms have not been specified.

---

<p align="center">
  <strong>GovAI Nexus</strong>
  <br/>
  Exploring the Future of AI-Assisted Digital Governance.
  <br/><br/>
  <sub>Built as an independent academic and portfolio project.</sub>
</p>

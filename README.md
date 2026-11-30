# GovAI Nexus
### AI-Powered Digital Governance Platform

<p align="center">
  <strong>Smarter Government. Faster Services. Transparent Governance.</strong>
</p>

<p align="center">
  <a href="https://govai-nexus-seven.vercel.app/"><strong>🌐 Live Demo</strong></a>
  &nbsp; • &nbsp;
  <a href="https://github.com/suvinbrettleeroy/GovAI-Nexus"><strong>📦 GitHub Repository</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-GovAI%20Nexus-635BDB?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Domain-GovTech-14B8A6?style=for-the-badge" />
  <img src="https://img.shields.io/badge/AI-Generative%20AI-635BDB?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Status-Development-172746?style=for-the-badge" />
</p>

---

## 🌐 Live Deployment

| Resource | Link |
|---|---|
| **Live Website** | https://govai-nexus-seven.vercel.app/ |
| GitHub Repository | https://github.com/suvinbrettleeroy/GovAI-Nexus |
| Frontend | Vercel |
| Backend | FastAPI |
| Frontend Development Port | `4000` |
| Backend Development Port | `8080` |

> **Note:** GovAI Nexus is an independent academic and portfolio project. It is not an official or authorized Government of Tamil Nadu platform.

---

## 📌 Project Overview

**GovAI Nexus** is an AI-powered digital governance platform designed to bring government services, citizen interactions, administrative workflows, and intelligent analytics into a unified digital ecosystem.

The platform aims to simplify access to government services, improve administrative efficiency, provide transparent application tracking, and support data-driven decision-making through Artificial Intelligence.

It connects citizens, government employees, department officers, and administrators through dedicated portals supported by a centralized backend and AI services.

### 🎯 Core Objectives

- Digitize and simplify citizen-government interactions.
- Provide centralized access to government schemes and services.
- Improve application processing and document verification workflows.
- Enable transparent application and grievance tracking.
- Support administrative monitoring and departmental analytics.
- Integrate AI-powered assistance and document intelligence.
- Provide a responsive, mobile-friendly citizen experience.
- Support Tamil and English interfaces.

---

## ✨ Key Platform Modules

### 1. Public Government Website

A public-facing portal that provides information and access to government services.

- Government homepage and platform information.
- Departments and government services.
- Government schemes and announcements.
- Public documents and transparency information.
- Application tracking.
- Grievance information.
- AI-powered government assistant.
- Contact and help information.

### 2. Citizen Portal

A centralized portal for citizens to discover and access government services.

- Citizen dashboard.
- Government schemes discovery.
- Government services directory.
- Certificates, licences, and permits.
- Document directory.
- Online application workflows.
- Application status tracking.
- Personal document management.
- Renewal reminders.
- Grievance and feedback management.
- Notifications and profile settings.
- GovAI Assistant.

### 3. Employee Portal

A dedicated workspace for government employees to process assigned tasks.

- Employee dashboard.
- Assigned applications.
- Document verification.
- Application processing.
- Grievance handling.
- Task management and Kanban workflow.
- Citizen communication.
- Notifications.
- Reports and profile management.

### 4. Officer / HOD Portal

A departmental monitoring and administrative workspace.

- Department dashboard.
- Application monitoring.
- Employee workload monitoring.
- Grievance oversight.
- Workflow management.
- SLA monitoring.
- Predictive intelligence.
- Fraud and anomaly investigation.
- Departmental reports.

### 5. Super Admin Portal

A centralized administrative control centre.

- User and role management.
- Role-based access control.
- Department management.
- Government service and scheme management.
- Document management.
- Licence and workflow configuration.
- Notification templates.
- AI configuration.
- Integration settings.
- Audit logs.
- System health monitoring.
- Security and backup configuration.
- Administrative reports.

### 6. AI & Analytics Centre

An intelligent analytics and AI workspace.

- AI dashboard.
- Knowledge Centre.
- Government AI Assistant.
- Retrieval-Augmented Generation (RAG).
- Predictive intelligence.
- Fraud intelligence.
- Public transparency analytics.
- Citizen sentiment analysis.
- Infrastructure monitoring.
- AI governance.
- Analytical reports.

**Implementation note:** Some predictive and fraud-related capabilities use rule-based or heuristic logic. They should not be interpreted as independently validated production ML models.

### 7. Mobile Application

A cross-platform citizen application built using React Native and Expo.

Planned and implemented application areas include:

- Citizen authentication.
- Citizen dashboard.
- Government services and schemes.
- Application tracking.
- Grievance management.
- AI assistant.
- Notifications.
- Profile management.
- Offline access to selected public information.

---

## 🧠 AI & Intelligent Capabilities

| Capability | Purpose |
|---|---|
| Government AI Assistant | Help users navigate government information and services |
| RAG | Retrieve relevant information from an indexed knowledge base |
| Document Intelligence | Support document processing and OCR workflows |
| Predictive Intelligence | Support analysis of application delays and administrative workload |
| Fraud Intelligence | Identify suspicious patterns using configured rules and checks |
| Sentiment Analysis | Analyze citizen feedback and sentiment |
| Analytics | Present operational and administrative insights |

### AI Technology

- Google Gemini integration.
- Retrieval-Augmented Generation (RAG).
- BAAI BGE-M3 embeddings.
- Vector search using pgvector where configured.
- Document processing and OCR.
- Python-based AI and analytics services.

> AI output should be treated as decision-support information. It does not replace authorized government officials or official verification.

---

## 🏗️ System Architecture

GovAI Nexus follows a modular full-stack architecture with a React frontend, Python FastAPI backend, database layer, AI services, and a cross-platform mobile application.

```mermaid
flowchart TB
    A[Citizens] --> B[Public Website]
    A --> C[Citizen Portal]
    D[Government Employees] --> E[Employee Portal]
    F[Department Officers] --> G[Officer / HOD Portal]
    H[Administrators] --> I[Super Admin Portal]

    B --> J[React Frontend]
    C --> J
    E --> J
    G --> J
    I --> J

    K[Mobile Application] --> L[FastAPI Backend]
    J --> L

    L --> M[Authentication and RBAC]
    L --> N[Government Services]
    L --> O[Application Workflows]
    L --> P[Grievance Management]
    L --> Q[AI and Analytics Services]

    N --> R[(Database)]
    O --> R
    P --> R
    Q --> S[RAG and Knowledge Base]
    Q --> T[AI / ML Processing]
```

### Architectural Approach

- Modular monolithic backend.
- Centralized API layer.
- Role-based access control.
- Shared backend for web and mobile clients.
- Separate AI and analytics services.
- Database-driven service and workflow management.

---

## 🛠️ Technology Stack

### Frontend

| Technology | Usage |
|---|---|
| React 19 | Frontend application |
| Vite | Development and build tooling |
| TypeScript | Type-safe development |
| Tailwind CSS v4 | Styling |
| shadcn/ui | UI components |
| Radix UI | Accessible primitives |
| Lucide React | Icons |
| Motion / Framer Motion | Animations |
| TanStack Query | Server-state management |
| Zustand | Client-state management |

### Backend

| Technology | Usage |
|---|---|
| Python 3.12 | Backend development |
| FastAPI | REST API framework |
| SQLAlchemy 2.0 | Database ORM |
| Pydantic v2 | Data validation |
| Alembic | Database migrations |
| Uvicorn | ASGI server |

### Database and Storage

- SQLite for development.
- PostgreSQL for production-oriented deployment.
- pgvector for vector search where configured.
- Redis for caching and supporting background workflows.

### AI / ML / Document Processing

- Google Gemini.
- BAAI BGE-M3 embeddings.
- RAG architecture.
- Scikit-learn.
- XGBoost dependency.
- PaddleOCR.
- Tesseract OCR.
- PyMuPDF.
- OpenCV.
- Indic NLP Library.
- Whisper and gTTS dependencies.

### Mobile Development

- React Native.
- Expo.
- Expo Router.
- Zustand.
- TanStack Query.
- Expo SecureStore.
- Expo Notifications.
- Camera and document-picker integrations.

### DevOps and Deployment

- Docker.
- Docker Compose.
- Redis.
- Celery.
- GitHub Actions.
- Vercel frontend deployment.
- Render deployment configuration for backend hosting.

---

## 📂 Project Structure

The repository is organized around frontend, backend, mobile, and deployment components.

```text
GovAI-Nexus/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── features/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── stores/
│   │   └── ...
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── core/
│   │   └── ...
│   ├── alembic/
│   └── requirements.txt
│
├── mobile/
│   ├── app/
│   ├── components/
│   ├── services/
│   └── package.json
│
├── docker-compose.yml
├── README.md
└── ...
```

*The structure above is a high-level overview; consult the repository for the exact current directory and file names.*

---

## ⚙️ Local Development Setup

### Prerequisites

Install the following tools:

- Python 3.12
- Node.js and npm
- Git
- SQLite or PostgreSQL
- Docker (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/suvinbrettleeroy/GovAI-Nexus.git
cd GovAI-Nexus
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the environment:

**Windows**
```bash
venv\Scripts\activate
```

**Linux / macOS**
```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure the backend environment variables using the project's environment template and documentation.

Start the backend:

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8080
```

Backend development address:

```text
http://localhost:8080
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 4000
```

Frontend development address:

```text
http://localhost:4000
```

### 4. API Documentation

When the FastAPI server is running, access:

```text
http://localhost:8080/docs
```

---

## 🔐 Security and Privacy

Security is an important part of the platform architecture.

- JWT-based authentication using HS256.
- Role-based access control.
- Department and jurisdiction access restrictions.
- Password and session security.
- Input validation using Pydantic.
- API-level authorization.
- Audit logging.
- Environment-based configuration.
- Sensitive credentials stored outside source code.
- Privacy-conscious handling of citizen information.

**Important:** This project has not been represented as formally audited or certified under the DPDP Act. Production use would require independent security, privacy, legal, and compliance assessments.

---

## 📊 Project Implementation Notes

The following are repository figures and implementation qualifications previously documented for the project. They should not be interpreted as independent production-readiness certification.

| Area | Reported information |
|---|---|
| Backend | 74 database models/tables reported |
| API | 182+ REST routes reported |
| Tests | 366 test functions defined; passing count requires a fresh test run |
| Mobile | 11 screen files reported |
| Authentication | JWT HS256 |
| Frontend port | 4000 |
| Backend port | 8080 |
| Forecasting | Heuristic-based implementation; no verified trained XGBoost model load |
| Fraud intelligence | Rule-based checks and heuristics |
| RAG evaluation | Previously reported 94% on 3 built-in synthetic samples; not an external benchmark |
| DigiLocker | Configuration references exist; complete OAuth integration is not established |
| Voice | Backend dependencies/stubs exist; complete mobile voice functionality is not established |
| TNSDC | Deployment configuration only; not represented as deployed |

For current implementation status, inspect the source code, environment configuration, and test output.

---

## 🚀 Deployment

### Frontend — Vercel

Live deployment:

**https://govai-nexus-seven.vercel.app/**

The frontend is hosted on Vercel.

### Backend — FastAPI

The backend is designed to run as a Python FastAPI service. A Render deployment guide/configuration has been prepared.

Before production deployment:

1. Configure a production PostgreSQL database.
2. Configure secure environment variables.
3. Set a strong, unique production secret key.
4. Configure frontend-to-backend API URLs and CORS.
5. Apply database migrations.
6. Verify authentication and authorization.
7. Validate file uploads and document processing.
8. Run backend and frontend tests.
9. Verify all external integrations and AI credentials.
10. Configure logging, monitoring, backups, and recovery.

**Deployment note:** A live frontend URL does not by itself establish that every backend API, database, AI integration, or mobile feature is connected and operational.

---

## 🔮 Future Enhancements

Potential future improvements include:

- Complete production PostgreSQL and pgvector integration.
- Stronger AI evaluation and monitoring.
- Expanded Tamil-language capabilities.
- Complete mobile notification and voice workflows.
- Verified external government-service integrations.
- Improved observability and operational dashboards.
- Independent security and privacy audits.
- Production-grade deployment and disaster recovery.

---

## 👨‍💻 Developer

**Suvin Brettlee Roy B.**

B.Tech — Computer Science and Engineering  
Artificial Intelligence & Data Science

**Areas of Interest**
- Artificial Intelligence and Machine Learning
- Generative AI and LLM Applications
- Retrieval-Augmented Generation
- Agentic AI and Automation
- Full-Stack Development
- Data Science and Analytics

<p>
  <a href="https://github.com/suvinbrettleeroy">GitHub</a>
</p>

---

## 📄 License

No license has been added to this repository yet. All rights are reserved by the repository owner unless a license is added.

---

<p align="center">
  <strong>GovAI Nexus</strong><br/>
  Smarter Government. Faster Services. Transparent Governance.
</p>

<p align="center">
  <a href="https://govai-nexus-seven.vercel.app/">Visit Live Website</a>
  &nbsp; • &nbsp;
  <a href="https://github.com/suvinbrettleeroy/GovAI-Nexus">Explore GitHub Repository</a>
</p>

import React, { useState } from 'react';
import {
  FileCode, Database, Cpu, Shield, Layers, BookOpen,
  Code2, Server, GitBranch, Check
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface ArchitectureDocsViewerProps {
  language: 'en' | 'ta';
}

type DocKey =
  | 'architecture' | 'database' | 'api' | 'ai'
  | 'security' | 'python_models' | 'fastapi_main' | 'roadmap';

const DOC_TABS: { key: DocKey; label: string; icon: React.ElementType }[] = [
  { key: 'architecture', label: 'System Architecture (6 Layers)', icon: Layers },
  { key: 'database', label: 'PostgreSQL & pgvector (43 Tables)', icon: Database },
  { key: 'api', label: 'FastAPI REST Endpoints', icon: Code2 },
  { key: 'python_models', label: 'backend/models.py (SQLAlchemy 2.0)', icon: FileCode },
  { key: 'fastapi_main', label: 'backend/main.py (FastAPI App)', icon: Server },
  { key: 'ai', label: 'AI, RAG & PaddleOCR IDP', icon: Cpu },
  { key: 'security', label: 'Security & DPDP 2023', icon: Shield },
  { key: 'roadmap', label: '6-Phase Roadmap', icon: BookOpen },
];

export const ArchitectureDocsViewer: React.FC<ArchitectureDocsViewerProps> = ({ language }) => {
  const isTamil = language === 'ta';
  const [selectedDoc, setSelectedDoc] = useState<DocKey>('architecture');
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-8 px-4 sm:px-8 space-y-6">
      {/* Top Header */}
      <header className="flex flex-col gap-4 border-b border-border pb-5 md:flex-row md:items-end md:justify-between animate-fade-up">
        <div className="max-w-3xl space-y-2">
          <Badge variant="info" className="gap-1.5">
            <Server className="size-3" />
            <span>Python 3.12 + FastAPI + PostgreSQL (pgvector)</span>
          </Badge>
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {isTamil ? 'GovAI Nexus - கட்டமைப்பு & பைதான் குறியீடு ஆவணங்கள்' : 'GovAI Nexus Architecture & Python Codebase Explorer'}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isTamil
              ? 'படிநிலை 1 மற்றும் 2 க்கான முழுமையான தொழில்நுட்ப ஆவணங்கள், தரவுத்தள மாதிரிகள் மற்றும் FastAPI எண்ட்பாயிண்டுகள்.'
              : 'Complete Phase 1 & Phase 2 technical foundation, relational database models, and FastAPI API contracts.'}
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => copyToClipboard(`https://github.com/govai-nexus/tn-digital-governance`)}
          aria-label={isTamil ? 'மோனோரெபோ URI ஐ நகலெடு' : 'Copy monorepo blueprint URI'}
          className="shrink-0"
        >
          {copied ? <Check className="size-4 text-success" /> : <GitBranch className="size-4" />}
          <span>{copied ? 'Copied URI' : 'Monorepo Blueprint'}</span>
        </Button>
      </header>

      {/* Navigation Tabs for Documents */}
      <nav
        aria-label={isTamil ? 'ஆவணப் பிரிவுகள்' : 'Documentation sections'}
        className="sticky top-0 z-20 -mx-4 border-b border-border bg-background/85 px-4 backdrop-blur-md sm:-mx-8 sm:px-8"
      >
        <div className="flex items-center gap-1.5 overflow-x-auto py-2.5 text-xs font-medium scrollbar-none">
          {DOC_TABS.map(({ key, label, icon: Icon }) => {
            const active = selectedDoc === key;
            return (
              <button
                key={key}
                onClick={() => setSelectedDoc(key)}
                aria-pressed={active}
                className={cn(
                  'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 transition-all outline-none',
                  'focus-visible:ring-[3px] focus-visible:ring-ring/40',
                  active
                    ? 'bg-primary font-semibold text-primary-foreground shadow-[var(--shadow-sm)]'
                    : 'bg-secondary text-muted-foreground hover:bg-secondary/70 hover:text-foreground'
                )}
              >
                <Icon className="size-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-muted p-6 font-mono text-xs text-foreground shadow-[var(--shadow-md)] animate-fade-in">
        {selectedDoc === 'architecture' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-3)]">
              # SYSTEM ARCHITECTURE SPECIFICATION (Modular Monolith)
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`PRESENTATION LAYER:
  • Web Frontends: React 19 + TypeScript + Tailwind CSS (Vite)
  • Mobile Apps: React Native + Expo SDK 52 (Expo Router) for Android & iOS
  • Portals: 1. Public Web | 2. Citizen | 3. Employee | 4. Officer/HOD | 5. Super Admin | 6. AI & Analytics

API GATEWAY & ROUTING (FastAPI):
  • Base URI: /api/v1/*
  • OpenAPI 3.1 & Pydantic v2 data validation
  • Rate Limiting, JWT + OTP session management
  • CORS configured for Web & Mobile domains

DOMAIN APPLICATION MODULES (Python 3.12+):
  • IAM & Roles: RBAC (CITIZEN, EMPLOYEE, OFFICER, SUPER_ADMIN)
  • Services & Schemes: Tamil Nadu Revenue, Social Welfare, Land Records
  • Application Processing: Asynchronous state machine & verification
  • Document Management: Presigned S3 uploads & SHA-256 deduplication
  • Grievance Redressal: Priority routing & CM Helpline escalation

AI & ML INTELLIGENCE LAYER:
  • RAG Engine: Hybrid Dense (pgvector HNSW) + Sparse (BM25) search
  • LLM Grounding: Strict citation of verified Government Orders (G.O.s)
  • OCR Subsystem: PaddleOCR v4 (Tamil & English) + confidence scoring
  • ML Engines: Scikit-learn & XGBoost for demand & processing delay forecasting

PERSISTENCE & INFRASTRUCTURE:
  • Primary Database: PostgreSQL 16+ (43 normalized tables)
  • Vector Extension: pgvector (1024-dim BGE-M3 multilingual embeddings)
  • Cache & Broker: Redis 7+
  • Background Tasks: Celery workers`}
            </pre>
          </div>
        )}

        {selectedDoc === 'database' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-5)]">
              # DATABASE DATA MODEL: 43 TABLES SPECIFICATION
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`GROUP A: Identity & Access Management (IAM)
  1. users (id, email, phone_number, hashed_password, user_type, is_active, language)
  2. citizen_profiles (id, user_id, full_name_en, full_name_ta, dob, gender, district_id)
  3. employee_profiles (id, user_id, employee_code, department_id, designation)
  4. roles (id, name, code, description)
  5. permissions (id, name, code, module)
  6. user_roles (id, user_id, role_id)
  7. role_permissions (id, role_id, permission_id)
  8. user_sessions (id, user_id, refresh_token, ip_address, expires_at)
  9. consent_records (id, user_id, purpose, consented, consent_version, timestamp)

GROUP B: Tamil Nadu Geography & Department Hierarchy
  10. states (id, name_en, name_ta, code)
  11. districts (id, state_id, name_en, name_ta, headquarters) [38 Districts]
  12. local_bodies (id, district_id, name_en, name_ta, body_type)
  13. departments (id, name_en, name_ta, code, hod_name, contact_email)
  14. department_employees (id, department_id, user_id, role_in_department)

GROUP C: Services & Schemes
  15. government_services (id, department_id, title_en, title_ta, fee, sla_days)
  16. government_schemes (id, department_id, title_en, title_ta, benefit_summary)
  17. scheme_eligibility (id, scheme_id, criteria_key, criteria_operator, criteria_value)
  18. service_requirements (id, service_id, document_name_en, is_mandatory)

GROUP D: Application & Document Workflows
  19. service_applications (id, application_number, user_id, service_id, status)
  20. application_documents (id, application_id, document_type, file_path, status)
  21. document_extraction (id, document_id, extracted_text, confidence_score)
  22. document_verification (id, document_id, verifier_user_id, is_approved)
  23. application_status_history (id, application_id, previous_status, new_status)

GROUP E: Complaints & Grievances
  24. complaints (id, complaint_number, user_id, department_id, priority, status)
  25. complaint_assignments (id, complaint_id, assigned_to_user_id)
  26. complaint_updates (id, complaint_id, action_taken, internal_notes)
  27. complaint_categories (id, department_id, category_name_en, sla_hours)

GROUP F: AI, RAG & Vector Knowledge Base
  28. knowledge_documents (id, title, department_id, source_url, is_verified)
  29. document_chunks (id, knowledge_doc_id, chunk_index, content, embedding_vector [VECTOR(1024)])
  30. ai_conversations (id, user_id, session_title, language)
  31. ai_messages (id, conversation_id, sender, text_content, citations)
  32. ai_predictions (id, model_name, prediction_type, target_entity, output)
  33. model_registry (id, model_name, version, weights_uri, is_active)

GROUP G: Fraud, Anomaly & Transparency
  34. fraud_alerts (id, alert_number, related_entity_id, risk_score, evidence)
  35. government_projects (id, title_en, allocated_budget_cr, spent_budget_cr, status)
  36. project_progress (id, project_id, milestone_title, milestone_status)
  37. public_datasets (id, title_en, file_format, download_count)
  38. citizen_feedback (id, user_id, service_id, rating, detected_sentiment)
  39. sentiment_results (id, batch_date, department_id, positive_count)

GROUP H: Audit & System Operations
  40. notifications (id, user_id, title_en, message_en, is_read)
  41. audit_logs (id, user_id, action, resource, ip_address, timestamp)
  42. system_configuration (id, config_key, config_value, environment)
  43. background_jobs (id, job_type, status, retry_count, created_at)`}
            </pre>
          </div>
        )}

        {selectedDoc === 'api' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-1)]">
              # REST API SPECIFICATION (FastAPI Endpoints at /api/v1/*)
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`POST /api/v1/auth/register          -> Citizen registration with DPDP 2023 consent
POST /api/v1/auth/login             -> Returns JWT Access & Refresh Token pair
GET  /api/v1/auth/me                -> Fetches authenticated profile & permissions
GET  /api/v1/services               -> Filterable Tamil Nadu service catalog
GET  /api/v1/schemes                -> State welfare schemes & benefit descriptions
POST /api/v1/schemes/check-eligibility -> Automated multi-criteria rule matching
POST /api/v1/applications           -> Application submission with form_data JSON
POST /api/v1/applications/{id}/submit -> Final submission triggering async OCR checks
POST /api/v1/documents/upload       -> Presigned S3 multipart document upload
GET  /api/v1/documents/{id}/extraction -> PaddleOCR extracted text & bounding boxes
POST /api/v1/documents/{id}/verify  -> Caseworker approval with digital signature
POST /api/v1/ai/chat                -> Bilingual RAG chat with G.O. citations
POST /api/v1/ai/chat/stream         -> SSE token streaming for responsive chat
POST /api/v1/ml/predict/delay       -> Application queue turnaround forecasting
GET  /api/v1/fraud/alerts           -> Duplicate hash and velocity anomaly records
GET  /api/v1/public/projects        -> Tamil Nadu infrastructure milestone tracker
GET  /api/v1/analytics/departments  -> Department-level SLA compliance metrics`}
            </pre>
          </div>
        )}

        {selectedDoc === 'python_models' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-3)]">
              # BACKEND/APP/DATABASE/MODELS.PY (SQLAlchemy 2.0 Declarative Models)
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`from datetime import datetime
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import declarative_base, relationship

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    id = Column(String(36), primary_key=True)
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone_number = Column(String(20), unique=True, nullable=False, index=True)
    hashed_password = Column(String(255), nullable=False)
    user_type = Column(String(50), nullable=False, default="citizen") # citizen, employee, officer, admin
    is_active = Column(Boolean, default=True)
    preferred_language = Column(String(10), default="en")

class DocumentChunk(Base):
    __tablename__ = "document_chunks"
    id = Column(String(36), primary_key=True)
    knowledge_document_id = Column(String(36), ForeignKey("knowledge_documents.id"), nullable=False)
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    chunk_metadata = Column(JSON, nullable=True)
    embedding_vector_id = Column(String(100), nullable=True) # pgvector HNSW index`}
            </pre>
          </div>
        )}

        {selectedDoc === 'fastapi_main' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-5)]">
              # BACKEND/APP/MAIN.PY (FastAPI App with CORS & Routers)
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings

app = FastAPI(
    title=settings.PROJECT_TITLE,
    version="1.0.0",
    description="Enterprise REST API for Tamil Nadu GovAI Nexus Digital Governance Platform",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)`}
            </pre>
          </div>
        )}

        {selectedDoc === 'ai' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-2)]">
              # AI, RAG & MULTI-AGENT ORCHESTRATION ARCHITECTURE
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`1. MULTILINGUAL RAG PIPELINE:
   • Citizen Query -> Tamil/English intent detector
   • Hybrid Retrieval: pgvector Cosine Distance (BGE-M3) + BM25 keyword matching
   • Cross-encoder Reranker selects top 5 high-relevance chunks
   • Citation Guardrail: Answers must reference official G.O. / Gazette numbers
   • Refusal Policy: If no official government documentation matches, prompt citizen to contact Department Nodal Officer

2. INTELLIGENT DOCUMENT PROCESSING (PaddleOCR):
   • Layout Parser identifies seals, signatures, and document headers
   • Bilingual OCR extracts text from Community, Income, and Nativity certificates
   • Field Confidence: Scores below 80% automatically trigger manual caseworker review

3. MULTI-AGENT SYSTEM (9 Specialized Agents):
   • Orchestrator Agent · Citizen Service Agent · Knowledge Retrieval Agent
   • Document Intelligence Agent · Complaint Management Agent · Analytics Agent
   • Fraud Intelligence Agent · Language & Translation Agent · Governance Monitoring Agent`}
            </pre>
          </div>
        )}

        {selectedDoc === 'security' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-4)]">
              # SECURITY, PRIVACY & DPDP ACT 2023 COMPLIANCE
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`• Consent Ledger: Immutable consent entries logged in consent_records table
• Purpose Limitation: Data collected for certificate issuance cannot be repurposed
• Zero Trust RBAC: Strict privilege separation between citizens, caseworkers, and officers
• Password Security: Argon2id salted hashing with high memory cost
• Cryptography: TLS 1.3 in transit, AES-256 for persistent database volumes
• Audit Trail: Every administrative review or status mutation is logged to audit_logs with IP and actor details`}
            </pre>
          </div>
        )}

        {selectedDoc === 'roadmap' && (
          <div className="space-y-4">
            <div className="text-sm font-bold text-[var(--chart-3)]">
              # SIX-PHASE MASTER DEVELOPMENT ROADMAP
            </div>
            <pre className="whitespace-pre-wrap leading-relaxed text-muted-foreground">
{`Phase 1: Foundation & System Architecture (COMPLETED)
  - 12 comprehensive architecture deliverables, 43 database tables, FastAPI schemas

Phase 2: Complete UI/UX Design & Prototyping (CURRENT IN UI)
  - 6 Portals, 45 distinct page-level layouts, 24 mobile app screens (Expo), design tokens

Phase 3: Full-Stack Core Platform Development
  - FastAPI backend implementation, PostgreSQL connection pooling, DPDP consent workflows

Phase 4: AI, ML, GenAI & Intelligent Automation
  - RAG bi-encoder embeddings, PaddleOCR pipeline, XGBoost workload forecasting

Phase 5: Advanced Governance, Analytics & Mobile Ecosystem
  - Open Data portal, React Native / Expo store deployment, District GIS maps

Phase 6: Enterprise Testing, Security Audit & Production Deployment
  - STQC & CERT-In compliance certification, load testing, multi-AZ deployment on Cloud Run`}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

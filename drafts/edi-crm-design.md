# EDI Audiology CRM System Design Document

**Version:** 1.0  
**Date:** February 4, 2026  
**Author:** OpenClaw Engineering  
**Status:** Draft

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Core Modules](#3-core-modules)
4. [User Interface Wireframes](#4-user-interface-wireframes)
5. [Security Considerations](#5-security-considerations)
6. [AI Assistant Integration](#6-ai-assistant-integration)
7. [Testing & QA Strategy](#7-testing--qa-strategy)
8. [Deployment Pipeline](#8-deployment-pipeline)
9. [Appendices](#9-appendices)

---

## 1. Executive Summary

### 1.1 Business Context

EDI Audiology specializes in:
- **Calibration services** for audiometric equipment
- **Repair services** for hearing aids and diagnostic devices
- **Sales** of audiological equipment and supplies

### 1.2 Project Goals

Build a custom CRM system to:
- Centralize customer and equipment data
- Streamline service order workflows (calibration, repair, sales)
- Automate invoicing and payment tracking
- Provide scheduling and calendar management
- Enable AI-assisted operations for efficiency gains

### 1.3 Success Metrics

| Metric | Target |
|--------|--------|
| Service order processing time | Reduce by 40% |
| Invoice generation | < 2 minutes per order |
| Customer lookup | < 3 seconds |
| System uptime | 99.9% |
| Data query response | < 200ms (p95) |

---

## 2. System Architecture

### 2.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENTS                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Desktop    │  │   Mobile     │  │   Tablet     │  │  AI Agent    │    │
│  │   Browser    │  │   Browser    │  │   (Field)    │  │  (OpenClaw)  │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
│         │                 │                 │                 │            │
│         └─────────────────┴────────┬────────┴─────────────────┘            │
│                                    │                                        │
└────────────────────────────────────┼────────────────────────────────────────┘
                                     │ HTTPS
┌────────────────────────────────────┼────────────────────────────────────────┐
│                          FLY.IO EDGE                                        │
├────────────────────────────────────┼────────────────────────────────────────┤
│                        ┌───────────▼───────────┐                            │
│                        │     Fly Proxy         │                            │
│                        │   (Load Balancer)     │                            │
│                        │   + SSL Termination   │                            │
│                        └───────────┬───────────┘                            │
│                                    │                                        │
└────────────────────────────────────┼────────────────────────────────────────┘
                                     │
┌────────────────────────────────────┼────────────────────────────────────────┐
│                        APPLICATION TIER                                     │
├────────────────────────────────────┼────────────────────────────────────────┤
│    ┌───────────────────────────────┴───────────────────────────────┐       │
│    │                                                               │       │
│    │  ┌─────────────────────────────────────────────────────────┐ │       │
│    │  │              REACT FRONTEND (SPA)                       │ │       │
│    │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────┐   │ │       │
│    │  │  │Dashboard│ │Customers│ │Equipment│ │Service Orders│   │ │       │
│    │  │  └─────────┘ └─────────┘ └─────────┘ └─────────────┘   │ │       │
│    │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────┐   │ │       │
│    │  │  │Invoicing│ │ Calendar│ │ Reports │ │   Settings  │   │ │       │
│    │  │  └─────────┘ └─────────┘ └─────────┘ └─────────────┘   │ │       │
│    │  └─────────────────────────────────────────────────────────┘ │       │
│    │                              │                               │       │
│    │                              │ REST/GraphQL                  │       │
│    │                              ▼                               │       │
│    │  ┌─────────────────────────────────────────────────────────┐ │       │
│    │  │              NODE.JS BACKEND (Express)                  │ │       │
│    │  │                                                         │ │       │
│    │  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │ │       │
│    │  │  │  API Routes  │  │  Auth Layer  │  │   Services   │  │ │       │
│    │  │  │  /customers  │  │  JWT + RBAC  │  │  Business    │  │ │       │
│    │  │  │  /equipment  │  │              │  │  Logic       │  │ │       │
│    │  │  │  /orders     │  └──────────────┘  └──────────────┘  │ │       │
│    │  │  │  /invoices   │                                      │ │       │
│    │  │  │  /calendar   │  ┌──────────────┐  ┌──────────────┐  │ │       │
│    │  │  │  /ai         │  │  Validators  │  │   Webhooks   │  │ │       │
│    │  │  └──────────────┘  └──────────────┘  └──────────────┘  │ │       │
│    │  └─────────────────────────────────────────────────────────┘ │       │
│    │                              │                               │       │
│    └──────────────────────────────┼───────────────────────────────┘       │
│                                   │                                        │
└───────────────────────────────────┼────────────────────────────────────────┘
                                    │
┌───────────────────────────────────┼────────────────────────────────────────┐
│                          DATA TIER                                          │
├───────────────────────────────────┼────────────────────────────────────────┤
│                                   │                                        │
│    ┌──────────────────────────────┼──────────────────────────────┐        │
│    │                              ▼                              │        │
│    │  ┌─────────────────────────────────────────────────────┐   │        │
│    │  │            POSTGRESQL (Fly Postgres)                │   │        │
│    │  │                                                     │   │        │
│    │  │  ┌───────────┐ ┌───────────┐ ┌───────────────────┐ │   │        │
│    │  │  │ customers │ │ equipment │ │ service_orders    │ │   │        │
│    │  │  ├───────────┤ ├───────────┤ ├───────────────────┤ │   │        │
│    │  │  │ contacts  │ │ cal_certs │ │ order_line_items  │ │   │        │
│    │  │  └───────────┘ └───────────┘ └───────────────────┘ │   │        │
│    │  │  ┌───────────┐ ┌───────────┐ ┌───────────────────┐ │   │        │
│    │  │  │ invoices  │ │ payments  │ │ calendar_events   │ │   │        │
│    │  │  ├───────────┤ ├───────────┤ ├───────────────────┤ │   │        │
│    │  │  │ users     │ │ audit_log │ │ ai_interactions   │ │   │        │
│    │  │  └───────────┘ └───────────┘ └───────────────────┘ │   │        │
│    │  └─────────────────────────────────────────────────────┘   │        │
│    │                              │                              │        │
│    │                              │ Replication                  │        │
│    │                              ▼                              │        │
│    │  ┌─────────────────────────────────────────────────────┐   │        │
│    │  │            REPLICA (Read-only, Backups)             │   │        │
│    │  └─────────────────────────────────────────────────────┘   │        │
│    │                                                             │        │
│    └─────────────────────────────────────────────────────────────┘        │
│                                                                            │
│    ┌─────────────────────────────────────────────────────────────┐        │
│    │                      REDIS (Fly Redis)                      │        │
│    │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐    │        │
│    │  │ Session Cache│ │ Rate Limits  │ │ Job Queue (Bull) │    │        │
│    │  └──────────────┘ └──────────────┘ └──────────────────┘    │        │
│    └─────────────────────────────────────────────────────────────┘        │
│                                                                            │
└────────────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────────────────┐
│                       EXTERNAL SERVICES                                     │
├────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │
│  │   Stripe     │  │  SendGrid    │  │  OpenAI /    │  │   AWS S3     │   │
│  │  (Payments)  │  │   (Email)    │  │  Anthropic   │  │ (Documents)  │   │
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                     │
│  │Google Calendar│ │   Twilio     │  │   Sentry     │                     │
│  │    Sync      │  │    (SMS)     │  │  (Errors)    │                     │
│  └──────────────┘  └──────────────┘  └──────────────┘                     │
└────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Technology Stack

#### Frontend
| Component | Technology | Rationale |
|-----------|------------|-----------|
| Framework | React 18 + TypeScript | Type safety, component reuse |
| State Management | Zustand + TanStack Query | Lightweight, excellent caching |
| Routing | React Router v6 | Standard, well-documented |
| UI Components | shadcn/ui + Tailwind CSS | Accessible, customizable |
| Forms | React Hook Form + Zod | Performance, validation |
| Tables | TanStack Table | Sorting, filtering, pagination |
| Calendar | FullCalendar | Drag-drop scheduling |
| Charts | Recharts | Dashboard visualizations |

#### Backend
| Component | Technology | Rationale |
|-----------|------------|-----------|
| Runtime | Node.js 20 LTS | Stability, performance |
| Framework | Express.js | Simplicity, middleware ecosystem |
| API Style | REST + optional GraphQL | Flexibility per use case |
| ORM | Prisma | Type-safe queries, migrations |
| Validation | Zod | Schema sharing with frontend |
| Auth | Passport.js + JWT | Industry standard |
| Job Queue | BullMQ | Background tasks, retries |
| Logging | Pino | Fast structured logging |

#### Database
| Component | Technology | Rationale |
|-----------|------------|-----------|
| Primary | PostgreSQL 15 | ACID, JSON support, extensions |
| Cache | Redis 7 | Sessions, rate limits, queues |
| Search | pg_trgm + GIN indexes | Full-text search built-in |
| File Storage | AWS S3 / Cloudflare R2 | Documents, certificates |

#### Infrastructure
| Component | Technology | Rationale |
|-----------|------------|-----------|
| Platform | Fly.io | Edge deployment, easy scaling |
| CI/CD | GitHub Actions | Integration with repo |
| Monitoring | Sentry + Fly Metrics | Error tracking, performance |
| Secrets | Fly Secrets + 1Password | Secure credential management |

### 2.3 Fly.io Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     FLY.IO ORGANIZATION                         │
│                        (edi-audiology)                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    PRODUCTION                            │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  App: edi-crm-prod          Region: sea, lax           │   │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │   │
│  │  │  Machine 1  │ │  Machine 2  │ │  Machine 3  │       │   │
│  │  │  (sea)      │ │  (sea)      │ │  (lax)      │       │   │
│  │  │  1GB/1CPU   │ │  1GB/1CPU   │ │  1GB/1CPU   │       │   │
│  │  └─────────────┘ └─────────────┘ └─────────────┘       │   │
│  │                                                         │   │
│  │  Postgres: edi-crm-db-prod                              │   │
│  │  ┌─────────────┐ ┌─────────────┐                       │   │
│  │  │   Primary   │ │   Replica   │                       │   │
│  │  │   (sea)     │ │   (lax)     │                       │   │
│  │  │  4GB/2CPU   │ │  2GB/1CPU   │                       │   │
│  │  └─────────────┘ └─────────────┘                       │   │
│  │                                                         │   │
│  │  Redis: edi-crm-redis-prod                              │   │
│  │  ┌─────────────┐                                       │   │
│  │  │   Primary   │  256MB                                │   │
│  │  │   (sea)     │                                       │   │
│  │  └─────────────┘                                       │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                     STAGING                              │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │  App: edi-crm-staging       Region: sea                 │   │
│  │  ┌─────────────┐                                        │   │
│  │  │  Machine 1  │  512MB/shared                          │   │
│  │  └─────────────┘                                        │   │
│  │                                                         │   │
│  │  Postgres: edi-crm-db-staging (single, 1GB)             │   │
│  │  Redis: edi-crm-redis-staging (256MB)                   │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.4 Data Flow Diagram

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Create  │────▶│ Validate │────▶│  Save    │────▶│  Notify  │
│  Order   │     │  Input   │     │  to DB   │     │  User    │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │                │
                      ▼                ▼
                 ┌──────────┐    ┌──────────┐
                 │  Return  │    │  Queue   │
                 │  Errors  │    │  Jobs    │
                 └──────────┘    └──────────┘
                                      │
            ┌─────────────────────────┼─────────────────────────┐
            ▼                         ▼                         ▼
      ┌──────────┐            ┌──────────┐             ┌──────────┐
      │  Email   │            │  Generate │            │  Update  │
      │Customer  │            │  Invoice  │            │ Calendar │
      └──────────┘            └──────────┘             └──────────┘
```

---

## 3. Core Modules

### 3.1 Customers Module

#### 3.1.1 Data Model

```
┌─────────────────────────────────────────────────────────────────┐
│                         customers                               │
├─────────────────────────────────────────────────────────────────┤
│ id              UUID PRIMARY KEY                                │
│ company_name    VARCHAR(255) NOT NULL                           │
│ customer_type   ENUM('clinic', 'hospital', 'manufacturer',      │
│                       'school', 'government', 'individual')     │
│ status          ENUM('active', 'inactive', 'prospect') DEFAULT 'active' │
│ tax_id          VARCHAR(50)                                     │
│ notes           TEXT                                            │
│ created_at      TIMESTAMP DEFAULT NOW()                         │
│ updated_at      TIMESTAMP DEFAULT NOW()                         │
│ created_by      UUID REFERENCES users(id)                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         contacts                                │
├─────────────────────────────────────────────────────────────────┤
│ id              UUID PRIMARY KEY                                │
│ customer_id     UUID REFERENCES customers(id) ON DELETE CASCADE │
│ first_name      VARCHAR(100) NOT NULL                           │
│ last_name       VARCHAR(100) NOT NULL                           │
│ title           VARCHAR(100)                                    │
│ email           VARCHAR(255)                                    │
│ phone           VARCHAR(50)                                     │
│ mobile          VARCHAR(50)                                     │
│ is_primary      BOOLEAN DEFAULT false                           │
│ receives_invoices BOOLEAN DEFAULT false                         │
│ created_at      TIMESTAMP DEFAULT NOW()                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         addresses                               │
├─────────────────────────────────────────────────────────────────┤
│ id              UUID PRIMARY KEY                                │
│ customer_id     UUID REFERENCES customers(id) ON DELETE CASCADE │
│ address_type    ENUM('billing', 'shipping', 'service')          │
│ street_1        VARCHAR(255)                                    │
│ street_2        VARCHAR(255)                                    │
│ city            VARCHAR(100)                                    │
│ state           VARCHAR(50)                                     │
│ postal_code     VARCHAR(20)                                     │
│ country         VARCHAR(50) DEFAULT 'USA'                       │
│ is_default      BOOLEAN DEFAULT false                           │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.1.2 API Endpoints

```
GET    /api/v1/customers              List customers (paginated, filterable)
GET    /api/v1/customers/:id          Get customer details
POST   /api/v1/customers              Create customer
PUT    /api/v1/customers/:id          Update customer
DELETE /api/v1/customers/:id          Soft delete customer
GET    /api/v1/customers/:id/contacts List customer contacts
POST   /api/v1/customers/:id/contacts Add contact
GET    /api/v1/customers/:id/equipment List customer equipment
GET    /api/v1/customers/:id/orders   List service orders
GET    /api/v1/customers/:id/invoices List invoices
GET    /api/v1/customers/search       Full-text search
```

#### 3.1.3 Features

- **Quick Search**: Type-ahead search by company name, contact name, phone, email
- **Customer 360 View**: Single page showing all related data
- **Merge Duplicates**: Tool to combine duplicate customer records
- **Import/Export**: CSV import with mapping, Excel export
- **Activity Timeline**: All interactions in chronological order

---

### 3.2 Equipment Module

#### 3.2.1 Data Model

```
┌─────────────────────────────────────────────────────────────────┐
│                       equipment_types                           │
├─────────────────────────────────────────────────────────────────┤
│ id              UUID PRIMARY KEY                                │
│ name            VARCHAR(100) NOT NULL                           │
│ category        ENUM('audiometer', 'tympanometer', 'oae',       │
│                       'abr', 'hearing_aid', 'accessory', 'other')│
│ calibration_interval_months  INTEGER DEFAULT 12                 │
│ default_calibration_price    DECIMAL(10,2)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         equipment                               │
├─────────────────────────────────────────────────────────────────┤
│ id              UUID PRIMARY KEY                                │
│ customer_id     UUID REFERENCES customers(id)                   │
│ equipment_type_id UUID REFERENCES equipment_types(id)           │
│ manufacturer    VARCHAR(100)                                    │
│ model           VARCHAR(100)                                    │
│ serial_number   VARCHAR(100) UNIQUE                             │
│ purchase_date   DATE                                            │
│ warranty_expiry DATE                                            │
│ last_calibration DATE                                           │
│ next_calibration DATE                                           │
│ status          ENUM('active', 'retired', 'in_service',         │
│                       'loaner', 'sold')                         │
│ notes           TEXT                                            │
│ created_at      TIMESTAMP DEFAULT NOW()                         │
│ updated_at      TIMESTAMP DEFAULT NOW()                         │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    calibration_certificates                     │
├─────────────────────────────────────────────────────────────────┤
│ id              UUID PRIMARY KEY                                │
│ equipment_id    UUID REFERENCES equipment(id)                   │
│ service_order_id UUID REFERENCES service_orders(id)             │
│ certificate_number VARCHAR(50) UNIQUE                           │
│ calibration_date DATE NOT NULL                                  │
│ expiration_date  DATE NOT NULL                                  │
│ technician_id    UUID REFERENCES users(id)                      │
│ standards_used   TEXT[]                                         │
│ measurements     JSONB                                          │
│ pass_fail        ENUM('pass', 'fail', 'conditional')            │
│ pdf_url          VARCHAR(500)                                   │
│ created_at       TIMESTAMP DEFAULT NOW()                        │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.2.2 API Endpoints

```
GET    /api/v1/equipment               List equipment (filtered)
GET    /api/v1/equipment/:id           Get equipment details
POST   /api/v1/equipment               Register new equipment
PUT    /api/v1/equipment/:id           Update equipment
DELETE /api/v1/equipment/:id           Retire equipment
GET    /api/v1/equipment/:id/history   Service history
GET    /api/v1/equipment/:id/certificates Calibration certs
GET    /api/v1/equipment/due           Equipment due for calibration
GET    /api/v1/equipment/search        Search by serial, model
GET    /api/v1/equipment-types         List equipment types
POST   /api/v1/equipment-types         Create equipment type
```

#### 3.2.3 Features

- **Equipment Registry**: Complete inventory of customer equipment
- **Calibration Tracking**: Due dates, automated reminders
- **Service History**: Full repair/calibration history per unit
- **Certificate Generation**: PDF certificates with measurements
- **Barcode/QR Support**: Scan serial numbers for quick lookup
- **Due List Dashboard**: Equipment coming due in 30/60/90 days

---

### 3.3 Service Orders Module

#### 3.3.1 Data Model

```
┌─────────────────────────────────────────────────────────────────┐
│                       service_orders                            │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ order_number     VARCHAR(20) UNIQUE (auto: SO-2026-0001)        │
│ customer_id      UUID REFERENCES customers(id) NOT NULL         │
│ contact_id       UUID REFERENCES contacts(id)                   │
│ order_type       ENUM('calibration', 'repair', 'sale',          │
│                        'loaner', 'evaluation') NOT NULL         │
│ status           ENUM('draft', 'pending', 'in_progress',        │
│                        'completed', 'shipped', 'cancelled')     │
│ priority         ENUM('low', 'normal', 'high', 'urgent')        │
│ received_date    DATE DEFAULT CURRENT_DATE                      │
│ promised_date    DATE                                           │
│ completed_date   DATE                                           │
│ shipping_method  VARCHAR(100)                                   │
│ tracking_number  VARCHAR(100)                                   │
│ internal_notes   TEXT                                           │
│ customer_notes   TEXT                                           │
│ assigned_to      UUID REFERENCES users(id)                      │
│ subtotal         DECIMAL(10,2) DEFAULT 0                        │
│ tax_amount       DECIMAL(10,2) DEFAULT 0                        │
│ shipping_amount  DECIMAL(10,2) DEFAULT 0                        │
│ total_amount     DECIMAL(10,2) DEFAULT 0                        │
│ created_at       TIMESTAMP DEFAULT NOW()                        │
│ updated_at       TIMESTAMP DEFAULT NOW()                        │
│ created_by       UUID REFERENCES users(id)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    order_line_items                             │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ order_id         UUID REFERENCES service_orders(id) ON DELETE CASCADE │
│ equipment_id     UUID REFERENCES equipment(id)                  │
│ line_type        ENUM('calibration', 'repair', 'parts',         │
│                        'product', 'labor', 'shipping')          │
│ description      TEXT NOT NULL                                  │
│ quantity         INTEGER DEFAULT 1                              │
│ unit_price       DECIMAL(10,2) NOT NULL                         │
│ discount_percent DECIMAL(5,2) DEFAULT 0                         │
│ line_total       DECIMAL(10,2) GENERATED ALWAYS AS              │
│                  (quantity * unit_price * (1 - discount_percent/100)) STORED │
│ notes            TEXT                                           │
│ sort_order       INTEGER DEFAULT 0                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    order_status_history                         │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ order_id         UUID REFERENCES service_orders(id)             │
│ from_status      VARCHAR(50)                                    │
│ to_status        VARCHAR(50) NOT NULL                           │
│ changed_by       UUID REFERENCES users(id)                      │
│ notes            TEXT                                           │
│ changed_at       TIMESTAMP DEFAULT NOW()                        │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.3.2 State Machine

```
                                    ┌─────────────┐
                                    │             │
                         ┌─────────►│  CANCELLED  │
                         │          │             │
                         │          └─────────────┘
                         │
┌─────────┐      ┌───────┴───┐      ┌─────────────┐      ┌───────────┐
│         │      │           │      │             │      │           │
│  DRAFT  ├─────►│  PENDING  ├─────►│ IN_PROGRESS ├─────►│ COMPLETED │
│         │      │           │      │             │      │           │
└─────────┘      └───────────┘      └─────────────┘      └─────┬─────┘
                                                               │
                                                               ▼
                                                         ┌───────────┐
                                                         │           │
                                                         │  SHIPPED  │
                                                         │           │
                                                         └───────────┘
```

#### 3.3.3 API Endpoints

```
GET    /api/v1/orders                  List orders (paginated, filtered)
GET    /api/v1/orders/:id              Get order with line items
POST   /api/v1/orders                  Create order
PUT    /api/v1/orders/:id              Update order
DELETE /api/v1/orders/:id              Delete draft order
POST   /api/v1/orders/:id/items        Add line item
PUT    /api/v1/orders/:id/items/:itemId Update line item
DELETE /api/v1/orders/:id/items/:itemId Remove line item
POST   /api/v1/orders/:id/status       Change status
GET    /api/v1/orders/:id/history      Status change history
POST   /api/v1/orders/:id/invoice      Generate invoice from order
GET    /api/v1/orders/dashboard        Order statistics
```

#### 3.3.4 Features

- **Order Intake Form**: Streamlined entry with equipment scanner
- **Work Queue**: Kanban-style board by status
- **Priority Management**: Color-coded urgency indicators
- **Equipment Linking**: Auto-populate from customer equipment
- **Quick Actions**: One-click status changes
- **Print Work Orders**: Formatted printable work orders
- **Email Notifications**: Customer updates on status changes

---

### 3.4 Invoicing Module

#### 3.4.1 Data Model

```
┌─────────────────────────────────────────────────────────────────┐
│                         invoices                                │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ invoice_number   VARCHAR(20) UNIQUE (auto: INV-2026-0001)       │
│ customer_id      UUID REFERENCES customers(id) NOT NULL         │
│ order_id         UUID REFERENCES service_orders(id)             │
│ status           ENUM('draft', 'sent', 'viewed', 'paid',        │
│                        'partial', 'overdue', 'void')            │
│ issue_date       DATE DEFAULT CURRENT_DATE                      │
│ due_date         DATE                                           │
│ terms            VARCHAR(50) DEFAULT 'Net 30'                   │
│ po_number        VARCHAR(50)                                    │
│ billing_address  JSONB                                          │
│ subtotal         DECIMAL(10,2) NOT NULL                         │
│ tax_rate         DECIMAL(5,4) DEFAULT 0                         │
│ tax_amount       DECIMAL(10,2) DEFAULT 0                        │
│ discount_amount  DECIMAL(10,2) DEFAULT 0                        │
│ total_amount     DECIMAL(10,2) NOT NULL                         │
│ amount_paid      DECIMAL(10,2) DEFAULT 0                        │
│ balance_due      DECIMAL(10,2) GENERATED ALWAYS AS              │
│                  (total_amount - amount_paid) STORED            │
│ notes            TEXT                                           │
│ footer           TEXT                                           │
│ sent_at          TIMESTAMP                                      │
│ viewed_at        TIMESTAMP                                      │
│ paid_at          TIMESTAMP                                      │
│ created_at       TIMESTAMP DEFAULT NOW()                        │
│ updated_at       TIMESTAMP DEFAULT NOW()                        │
│ created_by       UUID REFERENCES users(id)                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      invoice_line_items                         │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ invoice_id       UUID REFERENCES invoices(id) ON DELETE CASCADE │
│ description      TEXT NOT NULL                                  │
│ quantity         DECIMAL(10,2) DEFAULT 1                        │
│ unit_price       DECIMAL(10,2) NOT NULL                         │
│ line_total       DECIMAL(10,2) NOT NULL                         │
│ sort_order       INTEGER DEFAULT 0                              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              │ 1:N
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         payments                                │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ invoice_id       UUID REFERENCES invoices(id)                   │
│ payment_date     DATE NOT NULL                                  │
│ amount           DECIMAL(10,2) NOT NULL                         │
│ method           ENUM('check', 'credit_card', 'ach', 'wire',    │
│                        'cash', 'stripe')                        │
│ reference_number VARCHAR(100)                                   │
│ stripe_payment_id VARCHAR(100)                                  │
│ notes            TEXT                                           │
│ recorded_by      UUID REFERENCES users(id)                      │
│ created_at       TIMESTAMP DEFAULT NOW()                        │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.4.2 API Endpoints

```
GET    /api/v1/invoices                List invoices
GET    /api/v1/invoices/:id            Get invoice detail
POST   /api/v1/invoices                Create invoice
PUT    /api/v1/invoices/:id            Update invoice
DELETE /api/v1/invoices/:id            Void invoice
POST   /api/v1/invoices/:id/send       Send invoice via email
GET    /api/v1/invoices/:id/pdf        Generate PDF
POST   /api/v1/invoices/:id/payments   Record payment
GET    /api/v1/invoices/overdue        List overdue invoices
GET    /api/v1/invoices/aging          Aging report
POST   /api/v1/invoices/from-order/:orderId  Create from order
```

#### 3.4.3 Features

- **One-Click Invoicing**: Generate from completed service orders
- **PDF Generation**: Professional branded invoices
- **Email Delivery**: Send with PDF attachment
- **Payment Tracking**: Multiple payments per invoice
- **Online Payment**: Stripe integration for credit card payments
- **Aging Reports**: 30/60/90+ day aging analysis
- **Recurring Invoices**: For annual calibration contracts
- **Payment Reminders**: Automated overdue notifications

---

### 3.5 Calendar/Scheduling Module

#### 3.5.1 Data Model

```
┌─────────────────────────────────────────────────────────────────┐
│                      calendar_events                            │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ title            VARCHAR(255) NOT NULL                          │
│ event_type       ENUM('calibration', 'pickup', 'delivery',      │
│                        'site_visit', 'meeting', 'reminder')     │
│ customer_id      UUID REFERENCES customers(id)                  │
│ order_id         UUID REFERENCES service_orders(id)             │
│ assigned_to      UUID REFERENCES users(id)                      │
│ start_time       TIMESTAMP NOT NULL                             │
│ end_time         TIMESTAMP NOT NULL                             │
│ all_day          BOOLEAN DEFAULT false                          │
│ location         VARCHAR(255)                                   │
│ description      TEXT                                           │
│ status           ENUM('scheduled', 'confirmed', 'completed',    │
│                        'cancelled', 'rescheduled')              │
│ recurrence_rule  VARCHAR(255)  -- iCal RRULE format             │
│ recurrence_id    UUID REFERENCES calendar_events(id)            │
│ color            VARCHAR(7)                                     │
│ reminder_minutes INTEGER[]                                      │
│ external_id      VARCHAR(255)  -- Google Calendar sync          │
│ created_at       TIMESTAMP DEFAULT NOW()                        │
│ updated_at       TIMESTAMP DEFAULT NOW()                        │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     technician_availability                     │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ user_id          UUID REFERENCES users(id) NOT NULL             │
│ day_of_week      INTEGER (0-6, 0=Sunday)                        │
│ start_time       TIME                                           │
│ end_time         TIME                                           │
│ is_available     BOOLEAN DEFAULT true                           │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                     time_off_requests                           │
├─────────────────────────────────────────────────────────────────┤
│ id               UUID PRIMARY KEY                               │
│ user_id          UUID REFERENCES users(id) NOT NULL             │
│ start_date       DATE NOT NULL                                  │
│ end_date         DATE NOT NULL                                  │
│ reason           TEXT                                           │
│ status           ENUM('pending', 'approved', 'denied')          │
│ approved_by      UUID REFERENCES users(id)                      │
│ created_at       TIMESTAMP DEFAULT NOW()                        │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.5.2 API Endpoints

```
GET    /api/v1/calendar                Get events (date range)
GET    /api/v1/calendar/:id            Get event detail
POST   /api/v1/calendar                Create event
PUT    /api/v1/calendar/:id            Update event
DELETE /api/v1/calendar/:id            Delete event
GET    /api/v1/calendar/availability   Check availability
POST   /api/v1/calendar/sync           Sync with Google Calendar
GET    /api/v1/users/:id/schedule      User's schedule
POST   /api/v1/users/:id/time-off      Request time off
GET    /api/v1/calendar/upcoming       Next 7 days summary
```

#### 3.5.3 Features

- **Visual Calendar**: Month/week/day views with drag-drop
- **Technician Scheduling**: Assign calibrations to technicians
- **Route Optimization**: Group site visits by location
- **Availability Management**: Working hours, time off
- **Google Calendar Sync**: Two-way sync optional
- **Automated Reminders**: Email/SMS before appointments
- **Conflict Detection**: Warn on double-booking
- **Resource View**: See all technicians side-by-side

---

## 4. User Interface Wireframes

### 4.1 Dashboard

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌──────┐                                              🔔 │ 👤 Arlo v │    │
│  │ EDI  │  Dashboard   Customers   Equipment   Orders   Invoices   Calendar│
│  └──────┘                                                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Good afternoon, Arlo                                         Feb 4, 2026  │
│                                                                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  ┌─────────┐│
│  │  ORDERS TODAY   │  │  CALIBRATIONS   │  │   INVOICES      │  │ REVENUE ││
│  │                 │  │     DUE         │  │    OVERDUE      │  │  (MTD)  ││
│  │      12         │  │      28         │  │      $4,250     │  │ $32,450 ││
│  │   ▲ 3 from      │  │   Next 30 days  │  │   5 invoices    │  │ ▲ 12%   ││
│  │   yesterday     │  │                 │  │                 │  │         ││
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  └─────────┘│
│                                                                             │
│  ┌───────────────────────────────────────┐  ┌─────────────────────────────┐│
│  │  WORK QUEUE                   View All│  │  UPCOMING SCHEDULE          ││
│  ├───────────────────────────────────────┤  ├─────────────────────────────┤│
│  │  ○ SO-2026-0342  Acme Audiology       │  │  TODAY                      ││
│  │    Calibration · Due Today · High     │  │  ● 10:00  Pickup - Valley   ││
│  │  ─────────────────────────────────────│  │           Hearing Center    ││
│  │  ○ SO-2026-0341  City Hospital        │  │  ● 14:00  Site Cal - UCSF   ││
│  │    Repair · In Progress · Normal      │  │                             ││
│  │  ─────────────────────────────────────│  │  TOMORROW                   ││
│  │  ○ SO-2026-0340  Hearing Health       │  │  ● 09:00  Delivery - Bay    ││
│  │    Calibration · Pending · Normal     │  │           Audiology         ││
│  │  ─────────────────────────────────────│  │  ● 11:00  Meeting - ABC Co  ││
│  │  ○ SO-2026-0339  AudioLab Inc         │  │                             ││
│  │    Sale · Pending · Low               │  │                             ││
│  └───────────────────────────────────────┘  └─────────────────────────────┘│
│                                                                             │
│  ┌───────────────────────────────────────┐  ┌─────────────────────────────┐│
│  │  EQUIPMENT DUE FOR CALIBRATION        │  │  RECENT ACTIVITY            ││
│  ├───────────────────────────────────────┤  ├─────────────────────────────┤│
│  │  Due This Week (8)                    │  │  • Invoice INV-2026-0089    ││
│  │  ┌────────────────────────────────┐   │  │    paid by Stanford Med     ││
│  │  │ GSI 61 #SN-2845  │ Valley Hear │   │  │    2 hours ago              ││
│  │  │ Due: Feb 6       │ [Schedule]  │   │  │  ──────────────────────────││
│  │  └────────────────────────────────┘   │  │  • Order SO-2026-0338       ││
│  │  ┌────────────────────────────────┐   │  │    completed by Mike        ││
│  │  │ Interacoustics │ City Hospital│   │  │    3 hours ago              ││
│  │  │ Due: Feb 7      │ [Schedule]  │   │  │  ──────────────────────────││
│  │  └────────────────────────────────┘   │  │  • New customer added:      ││
│  │                         [View All →]  │  │    Sonoma Hearing Services  ││
│  └───────────────────────────────────────┘  └─────────────────────────────┘│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Customer List View

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌──────┐                                              🔔 │ 👤 Arlo v │    │
│  │ EDI  │  Dashboard   Customers   Equipment   Orders   Invoices   Calendar│
│  └──────┘              ────────                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Customers                                              [+ New Customer]    │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │ 🔍 Search customers...                    [Type ▼] [Status ▼] [⚙]  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                                                             │
│  Showing 1-25 of 342 customers                                              │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │ □  Company               Contact           Phone          Type   Status ││
│  ├─────────────────────────────────────────────────────────────────────────┤│
│  │ □  Acme Audiology       Sarah Johnson    (415) 555-0123  Clinic Active ││
│  │ □  Bay Area Hearing     Michael Chen     (510) 555-0456  Clinic Active ││
│  │ □  City Hospital        Dr. Lisa Park    (415) 555-0789  Hospital Active││
│  │ □  Delta Hearing Aid    Tom Williams     (925) 555-0321  Clinic Inactive││
│  │ □  Echo Diagnostics     Amy Rodriguez    (650) 555-0654  Manuf. Active ││
│  │ □  Fremont Audiology    David Kim        (510) 555-0987  Clinic Active ││
│  │ □  Golden Gate ENT      Dr. Robert Lee   (415) 555-0147  Hospital Active││
│  │ □  Hearing Health Ctr   Nancy Brown      (408) 555-0258  Clinic Active ││
│  │ □  Innovation Audio     James Wilson     (831) 555-0369  Manuf. Prospect││
│  │ □  Jefferson Clinic     Maria Garcia     (707) 555-0471  Clinic Active ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  [← Previous]  Page 1 of 14  [Next →]                     25 ▼ per page    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.3 Customer Detail View (360 View)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌──────┐                                              🔔 │ 👤 Arlo v │    │
│  │ EDI  │  Dashboard   Customers   Equipment   Orders   Invoices   Calendar│
│  └──────┘              ────────                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ← Back to Customers                                                        │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  ┌─────┐                                                              ││
│  │  │ 🏢  │   Acme Audiology                                [Edit] [⋮]  ││
│  │  │     │   Clinic · Active · Customer since Jan 2019                  ││
│  │  └─────┘                                                              ││
│  │         123 Main Street, San Francisco, CA 94102                      ││
│  │         Tax ID: 94-1234567                                            ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌─────────┬────────────┬────────────┬─────────┬──────────┬───────────┐   │
│  │ Overview│  Contacts  │  Equipment │  Orders │ Invoices │  Activity │   │
│  └─────────┴────────────┴────────────┴─────────┴──────────┴───────────┘   │
│  ══════════                                                                 │
│                                                                             │
│  ┌──────────────────────────────┐  ┌────────────────────────────────────┐  │
│  │  QUICK STATS                 │  │  PRIMARY CONTACT                   │  │
│  ├──────────────────────────────┤  ├────────────────────────────────────┤  │
│  │  Total Orders:        47     │  │  Sarah Johnson                     │  │
│  │  Open Orders:          2     │  │  Office Manager                    │  │
│  │  Equipment Units:     12     │  │  📧 sarah@acmeaudiology.com        │  │
│  │  Revenue (YTD):   $8,450     │  │  📱 (415) 555-0123                 │  │
│  │  Revenue (All):  $42,300     │  │  [Email] [Call]                    │  │
│  │  Avg Order Value:   $900     │  │                                    │  │
│  └──────────────────────────────┘  └────────────────────────────────────┘  │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  RECENT ORDERS                                           [View All →] ││
│  ├────────────────────────────────────────────────────────────────────────┤│
│  │  SO-2026-0342  │ Calibration │ In Progress │ $450    │ Due: Feb 5     ││
│  │  SO-2026-0298  │ Repair      │ Completed   │ $275    │ Jan 15, 2026   ││
│  │  SO-2025-0891  │ Calibration │ Completed   │ $1,350  │ Dec 10, 2025   ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  EQUIPMENT                                               [View All →] ││
│  ├────────────────────────────────────────────────────────────────────────┤│
│  │  GSI AudioStar Pro  │ SN: 2845-A │ Cal Due: Feb 6  │ ⚠️ Due Soon     ││
│  │  Interacoustics AC40│ SN: 9012-B │ Cal Due: Mar 15 │ ✓ Current       ││
│  │  Maico MA 42        │ SN: 5567-C │ Cal Due: Apr 22 │ ✓ Current       ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  [+ New Order]  [+ Add Equipment]  [+ Schedule Visit]                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.4 Service Order Detail

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌──────┐                                              🔔 │ 👤 Arlo v │    │
│  │ EDI  │  Dashboard   Customers   Equipment   Orders   Invoices   Calendar│
│  └──────┘                                       ──────                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ← Back to Orders                                                           │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  Order SO-2026-0342                                                   ││
│  │  ┌───────────────┐                                                    ││
│  │  │ IN PROGRESS   │   Calibration Order                   [Edit] [⋮]  ││
│  │  └───────────────┘                                                    ││
│  │  Created: Feb 1, 2026 │ Received: Feb 2 │ Due: Feb 5 │ Priority: High ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌───────────────────────────────┐  ┌───────────────────────────────────┐  │
│  │  CUSTOMER                     │  │  ASSIGNED                         │  │
│  ├───────────────────────────────┤  ├───────────────────────────────────┤  │
│  │  Acme Audiology               │  │  👤 Mike Thompson                 │  │
│  │  Sarah Johnson                │  │     Calibration Technician        │  │
│  │  (415) 555-0123               │  │     [Reassign]                    │  │
│  │  [View Customer]              │  │                                   │  │
│  └───────────────────────────────┘  └───────────────────────────────────┘  │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  LINE ITEMS                                               [+ Add Item]││
│  ├────────────────────────────────────────────────────────────────────────┤│
│  │  # │ Description                        │ Equip.      │ Qty │ Price   ││
│  │ ───┼────────────────────────────────────┼─────────────┼─────┼─────────││
│  │  1 │ Annual Calibration - Audiometer   │ GSI 2845-A  │  1  │ $350.00 ││
│  │  2 │ Bone Conductor Calibration        │ GSI 2845-A  │  1  │ $75.00  ││
│  │  3 │ Calibration Certificate           │     —       │  1  │ $25.00  ││
│  │ ───┼────────────────────────────────────┼─────────────┼─────┼─────────││
│  │    │                                    │   Subtotal: │     │ $450.00 ││
│  │    │                                    │        Tax: │     │  $0.00  ││
│  │    │                                    │      TOTAL: │     │ $450.00 ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌─────────────────────────────────┐  ┌─────────────────────────────────┐  │
│  │  INTERNAL NOTES                 │  │  STATUS HISTORY                 │  │
│  ├─────────────────────────────────┤  ├─────────────────────────────────┤  │
│  │  Equipment received with minor  │  │  ● In Progress  Feb 3, 9:15am  │  │
│  │  cosmetic damage - documented   │  │    Mike Thompson                │  │
│  │  in photos. Customer aware.     │  │  ○ Pending      Feb 2, 2:30pm  │  │
│  │                                 │  │    System                       │  │
│  │  [Edit Notes]                   │  │  ○ Draft        Feb 1, 4:45pm  │  │
│  │                                 │  │    Arlo                         │  │
│  └─────────────────────────────────┘  └─────────────────────────────────┘  │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  [Mark Pending] [Mark Completed ✓] [Generate Invoice] [Print Work Order]││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.5 Calendar View

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌──────┐                                              🔔 │ 👤 Arlo v │    │
│  │ EDI  │  Dashboard   Customers   Equipment   Orders   Invoices   Calendar│
│  └──────┘                                                           ────────│
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Calendar                                                  [+ New Event]    │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  [← Prev]    February 2026    [Today]    [Next →]      [Month|Week|Day]││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  Filter: [All Staff ▼]  [All Types ▼]  ☑ Calibrations  ☑ Pickups      ││
│  │          ☑ Deliveries  ☑ Site Visits  ☑ Meetings                      ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌──────┬─────────┬─────────┬─────────┬─────────┬─────────┬──────────────┐│
│  │      │   Mon   │   Tue   │   Wed   │   Thu   │   Fri   │              ││
│  │      │    2    │    3    │    4    │    5    │    6    │              ││
│  ├──────┼─────────┼─────────┼─────────┼─────────┼─────────┤              ││
│  │ 8am  │         │         │         │         │ ┌─────┐ │  TODAY'S     ││
│  │      │         │         │         │         │ │Site │ │  SCHEDULE    ││
│  │ 9am  │         │ ┌─────┐ │ ┌─────┐ │         │ │Cal  │ │  ──────────  ││
│  │      │         │ │Pickup│ │ │Dlvry│ │         │ │UCSF │ │              ││
│  │10am  │ ┌─────┐ │ │Valley│ │ │Bay  │ │ ┌─────┐ │ └─────┘ │  10:00-12:00 ││
│  │      │ │Site │ │ │Hear. │ │ │Audio│ │ │Cal  │ │         │  🔵 Pickup   ││
│  │11am  │ │Cal  │ │ └─────┘ │ └─────┘ │ │Acme │ │         │  Valley      ││
│  │      │ │Stan.│ │         │         │ │Audit│ │         │  Hearing     ││
│  │12pm  │ └─────┘ │         │         │ │     │ │         │              ││
│  │      │         │         │         │ └─────┘ │         │  14:00-16:00 ││
│  │ 1pm  │         │         │ ┌─────┐ │         │ ┌─────┐ │  🟢 Site Cal ││
│  │      │         │ ┌─────┐ │ │Mtg  │ │         │ │Dlvry│ │  UCSF Med    ││
│  │ 2pm  │         │ │Site │ │ │Sales│ │         │ │Gold.│ │  Center      ││
│  │      │         │ │Cal  │ │ │ABC  │ │         │ │Gate │ │              ││
│  │ 3pm  │         │ │City │ │ │Corp │ │         │ │ENT  │ │              ││
│  │      │         │ │Hosp │ │ └─────┘ │         │ └─────┘ │  [View Day]  ││
│  │ 4pm  │         │ └─────┘ │         │         │         │              ││
│  │      │         │         │         │         │         │              ││
│  └──────┴─────────┴─────────┴─────────┴─────────┴─────────┴──────────────┘│
│                                                                             │
│  Legend: 🔵 Pickup/Delivery  🟢 Site Calibration  🟡 Meeting  🟣 In-house   │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.6 Invoice Detail

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  ┌──────┐                                              🔔 │ 👤 Arlo v │    │
│  │ EDI  │  Dashboard   Customers   Equipment   Orders   Invoices   Calendar│
│  └──────┘                                               ────────            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ← Back to Invoices                                                         │
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │                                                                        ││
│  │  ┌────────────────────────────────────────────────────────────────┐   ││
│  │  │                                                                │   ││
│  │  │                    ┌───────────────────┐                       │   ││
│  │  │      EDI           │     INVOICE       │                       │   ││
│  │  │   AUDIOLOGY        └───────────────────┘                       │   ││
│  │  │                                                                │   ││
│  │  │   Invoice #: INV-2026-0095              Status: ┌──────────┐  │   ││
│  │  │   Date: February 4, 2026                        │   SENT   │  │   ││
│  │  │   Due: March 6, 2026                            └──────────┘  │   ││
│  │  │   Terms: Net 30                                               │   ││
│  │  │   PO #: PO-2026-445                                           │   ││
│  │  │                                                                │   ││
│  │  │   ──────────────────────────────────────────────────────────  │   ││
│  │  │                                                                │   ││
│  │  │   BILL TO:                          FROM:                     │   ││
│  │  │   Acme Audiology                    EDI Audiology Services    │   ││
│  │  │   Attn: Sarah Johnson               1234 Technology Drive     │   ││
│  │  │   123 Main Street                   San Jose, CA 95131        │   ││
│  │  │   San Francisco, CA 94102           (408) 555-1234            │   ││
│  │  │                                     accounting@ediaudiology.com││
│  │  │                                                                │   ││
│  │  │   ──────────────────────────────────────────────────────────  │   ││
│  │  │                                                                │   ││
│  │  │   Description                              Qty    Price   Total│   ││
│  │  │   ─────────────────────────────────────────────────────────── │   ││
│  │  │   Annual Calibration - Audiometer           1   $350.00  $350 │   ││
│  │  │   (GSI AudioStar Pro, SN: 2845-A)                             │   ││
│  │  │                                                                │   ││
│  │  │   Bone Conductor Calibration                1    $75.00   $75 │   ││
│  │  │                                                                │   ││
│  │  │   Calibration Certificate                   1    $25.00   $25 │   ││
│  │  │   ─────────────────────────────────────────────────────────── │   ││
│  │  │                                          Subtotal:      $450.00│   ││
│  │  │                                          Tax (0%):        $0.00│   ││
│  │  │                                          ─────────────────────│   ││
│  │  │                                          TOTAL:        $450.00 │   ││
│  │  │                                          Amount Paid:    $0.00 │   ││
│  │  │                                          BALANCE DUE:  $450.00 │   ││
│  │  │                                                                │   ││
│  │  │   ──────────────────────────────────────────────────────────  │   ││
│  │  │   Notes: Thank you for your business!                         │   ││
│  │  │                                                                │   ││
│  │  │   Payment Methods:                                            │   ││
│  │  │   • Check payable to "EDI Audiology Services"                 │   ││
│  │  │   • Credit Card: Pay online at [payment link]                 │   ││
│  │  │   • ACH: Routing 121000358, Account 1234567890                │   ││
│  │  │                                                                │   ││
│  │  └────────────────────────────────────────────────────────────────┘   ││
│  │                                                                        ││
│  │  [📧 Send Invoice] [📄 Download PDF] [💳 Record Payment] [🗑️ Void]    ││
│  │                                                                        ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
│  ┌────────────────────────────────────────────────────────────────────────┐│
│  │  PAYMENT HISTORY                                                      ││
│  ├────────────────────────────────────────────────────────────────────────┤│
│  │  No payments recorded yet.                                            ││
│  └────────────────────────────────────────────────────────────────────────┘│
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Security Considerations

### 5.1 Authentication & Authorization

#### 5.1.1 Authentication Flow

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
│  User    │────▶│   Frontend   │────▶│   Backend    │────▶│ Database │
│ (Login)  │     │  (React App) │     │  (Express)   │     │ (Users)  │
└──────────┘     └──────────────┘     └──────────────┘     └──────────┘
     │                  │                    │                   │
     │   1. Enter       │                    │                   │
     │   credentials    │                    │                   │
     │ ────────────────▶│                    │                   │
     │                  │  2. POST /auth/    │                   │
     │                  │     login          │                   │
     │                  │ ──────────────────▶│                   │
     │                  │                    │  3. Verify        │
     │                  │                    │     credentials   │
     │                  │                    │ ─────────────────▶│
     │                  │                    │                   │
     │                  │                    │◀──────────────────│
     │                  │                    │  4. User data +   │
     │                  │                    │     roles         │
     │                  │                    │                   │
     │                  │  5. JWT token      │                   │
     │                  │     (access +      │                   │
     │                  │     refresh)       │                   │
     │                  │◀──────────────────│                   │
     │   6. Store       │                    │                   │
     │   tokens         │                    │                   │
     │◀────────────────│                    │                   │
     │                  │                    │                   │
```

#### 5.1.2 JWT Token Structure

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "user_uuid",
    "email": "user@example.com",
    "roles": ["technician", "viewer"],
    "permissions": ["orders:read", "orders:write", "customers:read"],
    "iat": 1706832000,
    "exp": 1706835600,
    "iss": "edi-crm"
  }
}
```

#### 5.1.3 Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              ROLES & PERMISSIONS                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ROLE: admin                                                                │
│  ├── customers:*                                                            │
│  ├── equipment:*                                                            │
│  ├── orders:*                                                               │
│  ├── invoices:*                                                             │
│  ├── calendar:*                                                             │
│  ├── reports:*                                                              │
│  ├── users:*                                                                │
│  └── settings:*                                                             │
│                                                                             │
│  ROLE: manager                                                              │
│  ├── customers:read, create, update                                         │
│  ├── equipment:*                                                            │
│  ├── orders:*                                                               │
│  ├── invoices:*                                                             │
│  ├── calendar:*                                                             │
│  ├── reports:read                                                           │
│  └── users:read                                                             │
│                                                                             │
│  ROLE: technician                                                           │
│  ├── customers:read                                                         │
│  ├── equipment:read, update                                                 │
│  ├── orders:read, update (assigned only)                                    │
│  ├── invoices:read                                                          │
│  └── calendar:read, update (own events)                                     │
│                                                                             │
│  ROLE: billing                                                              │
│  ├── customers:read                                                         │
│  ├── orders:read                                                            │
│  ├── invoices:*                                                             │
│  └── reports:read (financial only)                                          │
│                                                                             │
│  ROLE: viewer (read-only)                                                   │
│  ├── customers:read                                                         │
│  ├── equipment:read                                                         │
│  ├── orders:read                                                            │
│  └── calendar:read                                                          │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 Data Encryption

#### 5.2.1 Encryption Strategy

| Layer | Method | Details |
|-------|--------|---------|
| **Transit** | TLS 1.3 | Fly.io handles SSL termination |
| **At Rest (DB)** | AES-256 | Fly Postgres encrypted volumes |
| **At Rest (Files)** | AES-256 | S3 SSE-S3 or SSE-KMS |
| **Application** | AES-256-GCM | PII fields (SSN, if stored) |
| **Passwords** | Argon2id | Industry standard hashing |

#### 5.2.2 Sensitive Data Handling

```javascript
// Example: Field-level encryption for sensitive data
const sensitiveFields = {
  // Encrypted at application layer
  customers: ['tax_id', 'ssn'],
  contacts: ['ssn'],
  payments: ['card_last_four'],
  
  // Hashed, not encrypted
  users: ['password'],
  
  // Masked in logs/exports
  customers: ['phone', 'email'],
  contacts: ['phone', 'email', 'mobile'],
};

// Encryption service
class EncryptionService {
  private key: Buffer; // From FLY_ENCRYPTION_KEY secret
  
  encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', this.key, iv);
    // ... implementation
  }
  
  decrypt(ciphertext: string): string {
    // ... implementation
  }
}
```

### 5.3 HIPAA-Adjacent Practices

While EDI Audiology may not be a covered entity, implementing HIPAA-adjacent practices protects against future requirements and builds customer trust.

#### 5.3.1 Administrative Safeguards

| Control | Implementation |
|---------|----------------|
| Access Management | RBAC with least privilege principle |
| Audit Logging | All data access and modifications logged |
| Security Training | Annual security awareness documentation |
| Incident Response | Documented procedure for data breaches |
| Business Continuity | Automated backups, disaster recovery plan |

#### 5.3.2 Technical Safeguards

| Control | Implementation |
|---------|----------------|
| Access Controls | JWT authentication, session management |
| Audit Controls | Comprehensive audit_log table |
| Integrity Controls | Database constraints, input validation |
| Transmission Security | TLS 1.3 for all connections |
| Automatic Logoff | 30-minute idle session timeout |

#### 5.3.3 Audit Log Schema

```sql
CREATE TABLE audit_log (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  user_id       UUID REFERENCES users(id),
  user_email    VARCHAR(255),
  ip_address    INET,
  user_agent    TEXT,
  action        VARCHAR(50) NOT NULL,  -- CREATE, READ, UPDATE, DELETE, LOGIN, LOGOUT
  resource_type VARCHAR(50) NOT NULL,  -- customers, orders, invoices, etc.
  resource_id   UUID,
  old_values    JSONB,
  new_values    JSONB,
  metadata      JSONB
);

CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX idx_audit_log_user ON audit_log(user_id);
CREATE INDEX idx_audit_log_resource ON audit_log(resource_type, resource_id);
```

### 5.4 Security Checklist

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SECURITY CHECKLIST                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  AUTHENTICATION                                                             │
│  ☑ JWT with RS256 signing (asymmetric keys)                                │
│  ☑ Refresh token rotation                                                  │
│  ☑ Password requirements (12+ chars, complexity)                           │
│  ☑ Account lockout after 5 failed attempts                                 │
│  ☑ Secure password reset flow                                              │
│  ☐ Optional: MFA/2FA support                                               │
│                                                                             │
│  AUTHORIZATION                                                              │
│  ☑ Role-based access control                                               │
│  ☑ Resource-level permissions                                              │
│  ☑ Row-level security for multi-tenant data                                │
│  ☑ API endpoint protection                                                 │
│                                                                             │
│  DATA PROTECTION                                                            │
│  ☑ TLS 1.3 for all connections                                             │
│  ☑ Encrypted database volumes                                              │
│  ☑ Application-level encryption for PII                                    │
│  ☑ Secure secret management (Fly Secrets)                                  │
│  ☑ No sensitive data in logs                                               │
│                                                                             │
│  INPUT VALIDATION                                                           │
│  ☑ Schema validation (Zod)                                                 │
│  ☑ SQL injection prevention (Prisma ORM)                                   │
│  ☑ XSS prevention (React escaping + CSP)                                   │
│  ☑ CSRF protection                                                         │
│  ☑ Rate limiting                                                           │
│                                                                             │
│  MONITORING & RESPONSE                                                      │
│  ☑ Comprehensive audit logging                                             │
│  ☑ Error tracking (Sentry)                                                 │
│  ☑ Security headers (Helmet.js)                                            │
│  ☑ Dependency vulnerability scanning                                       │
│  ☐ Penetration testing (before launch)                                     │
│                                                                             │
│  COMPLIANCE                                                                 │
│  ☑ Privacy policy                                                          │
│  ☑ Data retention policy                                                   │
│  ☑ Incident response plan                                                  │
│  ☑ Regular security reviews                                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. AI Assistant Integration

### 6.1 Integration Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AI ASSISTANT INTEGRATION                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│    ┌────────────────┐                           ┌────────────────┐         │
│    │   OpenClaw     │                           │   CRM Frontend │         │
│    │   AI Agent     │                           │   (React)      │         │
│    └───────┬────────┘                           └───────┬────────┘         │
│            │                                            │                   │
│            │  MCP Protocol                              │  REST API         │
│            │                                            │                   │
│            ▼                                            ▼                   │
│    ┌─────────────────────────────────────────────────────────────┐         │
│    │                   CRM API GATEWAY                           │         │
│    │                                                             │         │
│    │   ┌───────────────────────────────────────────────────┐    │         │
│    │   │              AI TOOLS ENDPOINT                     │    │         │
│    │   │              /api/v1/ai/*                          │    │         │
│    │   │                                                    │    │         │
│    │   │   • Customer lookup                                │    │         │
│    │   │   • Equipment search                               │    │         │
│    │   │   • Order creation/status                          │    │         │
│    │   │   • Invoice generation                             │    │         │
│    │   │   • Schedule queries                               │    │         │
│    │   │   • Report generation                              │    │         │
│    │   └───────────────────────────────────────────────────┘    │         │
│    │                                                             │         │
│    └─────────────────────────────────────────────────────────────┘         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 6.2 MCP Tools Specification

#### 6.2.1 Customer Tools

```typescript
// Tool: crm_customer_search
interface CustomerSearchParams {
  query: string;           // Search term (name, phone, email)
  type?: CustomerType;     // Filter by customer type
  status?: CustomerStatus; // Filter by status
  limit?: number;          // Max results (default: 10)
}

interface CustomerSearchResult {
  customers: Array<{
    id: string;
    company_name: string;
    primary_contact: string;
    phone: string;
    email: string;
    type: string;
    status: string;
    equipment_count: number;
    open_orders: number;
  }>;
  total: number;
}

// Tool: crm_customer_details
interface CustomerDetailsParams {
  customer_id: string;
  include?: Array<'contacts' | 'equipment' | 'orders' | 'invoices'>;
}

// Tool: crm_customer_create
interface CustomerCreateParams {
  company_name: string;
  type: CustomerType;
  primary_contact: {
    first_name: string;
    last_name: string;
    email?: string;
    phone?: string;
  };
  address?: {
    street_1: string;
    city: string;
    state: string;
    postal_code: string;
  };
}
```

#### 6.2.2 Equipment Tools

```typescript
// Tool: crm_equipment_search
interface EquipmentSearchParams {
  query?: string;          // Serial number or model
  customer_id?: string;    // Filter by customer
  due_within_days?: number; // Calibration due within N days
  status?: EquipmentStatus;
}

// Tool: crm_equipment_calibration_due
interface CalibrationDueParams {
  days_ahead: number;      // Look ahead N days
  assigned_to?: string;    // Filter by technician
}

interface CalibrationDueResult {
  equipment: Array<{
    id: string;
    serial_number: string;
    model: string;
    customer_name: string;
    customer_phone: string;
    due_date: string;
    days_until_due: number;
  }>;
}
```

#### 6.2.3 Order Tools

```typescript
// Tool: crm_order_create
interface OrderCreateParams {
  customer_id: string;
  order_type: 'calibration' | 'repair' | 'sale';
  equipment_ids?: string[];
  priority?: 'low' | 'normal' | 'high' | 'urgent';
  promised_date?: string;
  notes?: string;
}

// Tool: crm_order_status
interface OrderStatusParams {
  order_id?: string;       // Get specific order
  status?: OrderStatus;    // Filter by status
  assigned_to?: string;    // Filter by technician
  customer_id?: string;    // Filter by customer
}

// Tool: crm_order_update
interface OrderUpdateParams {
  order_id: string;
  status?: OrderStatus;
  assigned_to?: string;
  notes?: string;
}
```

#### 6.2.4 Calendar Tools

```typescript
// Tool: crm_calendar_query
interface CalendarQueryParams {
  start_date: string;      // ISO date
  end_date: string;        // ISO date
  user_id?: string;        // Filter by user
  event_type?: EventType;  // Filter by type
}

// Tool: crm_calendar_create
interface CalendarCreateParams {
  title: string;
  event_type: EventType;
  start_time: string;      // ISO datetime
  end_time: string;        // ISO datetime
  customer_id?: string;
  order_id?: string;
  assigned_to?: string;
  location?: string;
  notes?: string;
}

// Tool: crm_availability_check
interface AvailabilityCheckParams {
  user_id: string;
  date: string;
  duration_minutes: number;
}
```

#### 6.2.5 Invoice Tools

```typescript
// Tool: crm_invoice_create
interface InvoiceCreateParams {
  order_id: string;        // Create from order
  // OR
  customer_id: string;
  line_items: Array<{
    description: string;
    quantity: number;
    unit_price: number;
  }>;
}

// Tool: crm_invoice_send
interface InvoiceSendParams {
  invoice_id: string;
  recipient_email?: string; // Override default
  message?: string;        // Custom message
}

// Tool: crm_invoice_status
interface InvoiceStatusParams {
  customer_id?: string;
  status?: InvoiceStatus;
  overdue_only?: boolean;
}
```

### 6.3 AI Use Cases

#### 6.3.1 Natural Language Queries

```
User: "Who has equipment due for calibration next week?"

AI Action:
1. Call crm_equipment_calibration_due(days_ahead: 7)
2. Format results conversationally

Response: "You have 8 pieces of equipment due for calibration in the next 7 days:
- Acme Audiology: GSI AudioStar Pro (due Feb 6)
- City Hospital: Interacoustics AC40 (due Feb 7)
- Valley Hearing: 2 units (due Feb 8, Feb 10)
..."
```

#### 6.3.2 Order Creation via Voice/Chat

```
User: "Create a calibration order for Acme Audiology, their audiometer"

AI Action:
1. Call crm_customer_search(query: "Acme Audiology")
2. Get equipment: crm_equipment_search(customer_id: "...", query: "audiometer")
3. Create order: crm_order_create(customer_id, type: "calibration", equipment_ids)
4. Confirm details

Response: "I've created calibration order SO-2026-0343 for Acme Audiology:
- Equipment: GSI AudioStar Pro (SN: 2845-A)
- Standard calibration pricing ($350)
Would you like me to schedule a pickup?"
```

#### 6.3.3 Proactive Notifications

```
AI (via heartbeat):
"Good morning! Quick status update:
- 3 orders are due today (SO-2026-0340, 0341, 0342)
- 2 invoices became overdue yesterday ($2,150 total)
- 5 pieces of equipment have calibration due this week

Want me to send reminders to the overdue customers?"
```

#### 6.3.4 Report Generation

```
User: "Give me a revenue summary for January"

AI Action:
1. Call crm_reports_revenue(start_date: "2026-01-01", end_date: "2026-01-31")
2. Format as summary

Response: "January 2026 Revenue Summary:
- Total Revenue: $28,450
- Calibration Services: $18,200 (64%)
- Repair Services: $6,750 (24%)
- Equipment Sales: $3,500 (12%)

Top customers:
1. Stanford Medical - $4,200
2. City Hospital - $3,800
3. Bay Area Hearing - $2,950
..."
```

### 6.4 AI Integration Points Map

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      AI INTEGRATION TOUCHPOINTS                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  MODULE          CAPABILITY                     TRIGGER TYPE               │
│  ──────────────────────────────────────────────────────────────────────    │
│                                                                             │
│  CUSTOMERS       • Natural language search      Query                      │
│                  • Create customer via chat     Command                    │
│                  • Customer insights/summary    Query                      │
│                                                                             │
│  EQUIPMENT       • Search by description        Query                      │
│                  • Calibration due alerts       Scheduled                  │
│                  • Service history summary      Query                      │
│                                                                             │
│  ORDERS          • Create order via chat        Command                    │
│                  • Status updates               Query / Webhook            │
│                  • Work queue summary           Query                      │
│                  • Priority recommendations     Proactive                  │
│                                                                             │
│  INVOICING       • Generate from order          Command                    │
│                  • Payment status check         Query                      │
│                  • Overdue alerts               Scheduled                  │
│                  • Send invoice via chat        Command                    │
│                                                                             │
│  CALENDAR        • Schedule events via chat     Command                    │
│                  • Availability queries         Query                      │
│                  • Daily/weekly briefing        Scheduled                  │
│                  • Conflict detection           Proactive                  │
│                                                                             │
│  REPORTS         • Generate on demand           Command                    │
│                  • Answer ad-hoc questions      Query                      │
│                  • Trend analysis               Query                      │
│                                                                             │
│  SYSTEM          • Audit log queries            Query                      │
│                  • User activity summary        Query                      │
│                  • Error/issue detection        Proactive                  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. Testing & QA Strategy

### 7.1 Testing Pyramid

```
                          ┌─────────────────┐
                         ╱                   ╲
                        ╱    E2E Tests        ╲        10%
                       ╱     (Playwright)      ╲       Critical user journeys
                      ╱─────────────────────────╲
                     ╱                           ╲
                    ╱    Integration Tests        ╲    20%
                   ╱     (API, Database)           ╲   API endpoints, DB queries
                  ╱─────────────────────────────────╲
                 ╱                                   ╲
                ╱         Unit Tests                  ╲  70%
               ╱    (Components, Services, Utils)      ╲ Business logic, components
              ╱─────────────────────────────────────────╲
```

### 7.2 Unit Testing Strategy

#### 7.2.1 Frontend (React)

```typescript
// Testing stack
- Vitest (test runner)
- React Testing Library (component testing)
- MSW (API mocking)

// Example: CustomerCard component test
import { render, screen } from '@testing-library/react';
import { CustomerCard } from './CustomerCard';

describe('CustomerCard', () => {
  const mockCustomer = {
    id: '123',
    company_name: 'Acme Audiology',
    primary_contact: 'Sarah Johnson',
    phone: '(415) 555-0123',
    status: 'active',
  };

  it('renders customer information', () => {
    render(<CustomerCard customer={mockCustomer} />);
    
    expect(screen.getByText('Acme Audiology')).toBeInTheDocument();
    expect(screen.getByText('Sarah Johnson')).toBeInTheDocument();
    expect(screen.getByText('(415) 555-0123')).toBeInTheDocument();
  });

  it('shows active status badge', () => {
    render(<CustomerCard customer={mockCustomer} />);
    
    expect(screen.getByText('Active')).toHaveClass('badge-success');
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<CustomerCard customer={mockCustomer} onClick={onClick} />);
    
    await userEvent.click(screen.getByRole('article'));
    expect(onClick).toHaveBeenCalledWith('123');
  });
});
```

#### 7.2.2 Backend (Node.js)

```typescript
// Testing stack
- Vitest (test runner)
- Supertest (HTTP assertions)
- Testcontainers (database testing)

// Example: OrderService test
import { describe, it, expect, beforeEach } from 'vitest';
import { OrderService } from './OrderService';
import { prismaMock } from '../test/prisma-mock';

describe('OrderService', () => {
  let service: OrderService;

  beforeEach(() => {
    service = new OrderService(prismaMock);
  });

  describe('createOrder', () => {
    it('generates sequential order number', async () => {
      prismaMock.serviceOrder.findFirst.mockResolvedValue({
        order_number: 'SO-2026-0099',
      });

      const order = await service.createOrder({
        customer_id: 'customer-123',
        order_type: 'calibration',
      });

      expect(order.order_number).toBe('SO-2026-0100');
    });

    it('calculates totals correctly', async () => {
      const order = await service.createOrder({
        customer_id: 'customer-123',
        order_type: 'calibration',
        line_items: [
          { description: 'Calibration', quantity: 1, unit_price: 350 },
          { description: 'Certificate', quantity: 1, unit_price: 25 },
        ],
      });

      expect(order.subtotal).toBe(375);
      expect(order.total_amount).toBe(375);
    });

    it('throws error for invalid customer', async () => {
      prismaMock.customer.findUnique.mockResolvedValue(null);

      await expect(
        service.createOrder({
          customer_id: 'invalid-id',
          order_type: 'calibration',
        })
      ).rejects.toThrow('Customer not found');
    });
  });

  describe('updateOrderStatus', () => {
    it('records status change in history', async () => {
      const order = await service.updateOrderStatus('order-123', 'completed');

      expect(prismaMock.orderStatusHistory.create).toHaveBeenCalledWith({
        data: expect.objectContaining({
          order_id: 'order-123',
          from_status: 'in_progress',
          to_status: 'completed',
        }),
      });
    });

    it('prevents invalid status transitions', async () => {
      await expect(
        service.updateOrderStatus('draft-order', 'shipped')
      ).rejects.toThrow('Invalid status transition');
    });
  });
});
```

### 7.3 Integration Testing

```typescript
// API integration test with real database
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { app } from '../src/app';
import request from 'supertest';

describe('Orders API', () => {
  let container: PostgreSqlContainer;
  let authToken: string;

  beforeAll(async () => {
    // Start PostgreSQL container
    container = await new PostgreSqlContainer().start();
    process.env.DATABASE_URL = container.getConnectionUri();
    
    // Run migrations
    await runMigrations();
    
    // Seed test data
    await seedTestData();
    
    // Get auth token
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'test@example.com', password: 'password' });
    authToken = res.body.token;
  }, 60000);

  afterAll(async () => {
    await container.stop();
  });

  describe('GET /api/v1/orders', () => {
    it('returns paginated orders', async () => {
      const res = await request(app)
        .get('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ limit: 10, offset: 0 });

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(10);
      expect(res.body.pagination.total).toBeGreaterThan(0);
    });

    it('filters by status', async () => {
      const res = await request(app)
        .get('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ status: 'pending' });

      expect(res.status).toBe(200);
      res.body.data.forEach((order: any) => {
        expect(order.status).toBe('pending');
      });
    });
  });

  describe('POST /api/v1/orders', () => {
    it('creates order with line items', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          customer_id: 'test-customer-id',
          order_type: 'calibration',
          line_items: [
            { description: 'Annual Calibration', quantity: 1, unit_price: 350 },
          ],
        });

      expect(res.status).toBe(201);
      expect(res.body.order_number).toMatch(/^SO-\d{4}-\d{4}$/);
      expect(res.body.total_amount).toBe(350);
    });
  });
});
```

### 7.4 End-to-End Testing

```typescript
// Playwright E2E tests
import { test, expect } from '@playwright/test';

test.describe('Order Creation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');
  });

  test('create calibration order from customer page', async ({ page }) => {
    // Navigate to customer
    await page.goto('/customers/acme-audiology');
    await expect(page.getByText('Acme Audiology')).toBeVisible();

    // Click new order button
    await page.click('text=New Order');
    
    // Fill order form
    await page.selectOption('[name="order_type"]', 'calibration');
    await page.click('[data-testid="equipment-selector"]');
    await page.click('text=GSI AudioStar Pro');
    
    // Add line items
    await page.click('text=Add Standard Calibration');
    await expect(page.getByText('$350.00')).toBeVisible();
    
    // Submit
    await page.click('text=Create Order');
    
    // Verify order created
    await expect(page).toHaveURL(/\/orders\/SO-\d{4}-\d{4}/);
    await expect(page.getByText('Order created successfully')).toBeVisible();
    await expect(page.getByText('Draft')).toBeVisible();
  });

  test('complete order and generate invoice', async ({ page }) => {
    await page.goto('/orders/SO-2026-0100');
    
    // Mark as in progress
    await page.click('text=Mark In Progress');
    await expect(page.getByText('In Progress')).toBeVisible();
    
    // Mark as completed
    await page.click('text=Mark Completed');
    await expect(page.getByText('Completed')).toBeVisible();
    
    // Generate invoice
    await page.click('text=Generate Invoice');
    await expect(page).toHaveURL(/\/invoices\/INV-\d{4}-\d{4}/);
    await expect(page.getByText('$350.00')).toBeVisible();
  });
});
```

### 7.5 Test Coverage Requirements

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         COVERAGE REQUIREMENTS                               │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  AREA                    MINIMUM     TARGET      MEASURED BY                │
│  ────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  Overall                   70%        85%        c8 / vitest coverage      │
│  Business Logic            85%        95%        Services, utils           │
│  API Endpoints             80%        90%        Route handlers            │
│  React Components          60%        75%        UI components             │
│  Critical Paths           100%       100%        E2E tests                 │
│                                                                             │
│  ────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  CRITICAL PATHS (100% E2E coverage required):                              │
│  • User login/logout                                                       │
│  • Customer creation and search                                            │
│  • Service order creation                                                  │
│  • Order status transitions                                                │
│  • Invoice generation and sending                                          │
│  • Payment recording                                                       │
│  • Calendar event creation                                                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 7.6 QA Checklist

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            QA CHECKLIST                                     │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PRE-MERGE (CI Required)                                                    │
│  ☐ All unit tests pass                                                     │
│  ☐ All integration tests pass                                              │
│  ☐ Coverage thresholds met                                                 │
│  ☐ TypeScript compilation clean                                            │
│  ☐ ESLint/Prettier pass                                                    │
│  ☐ No high/critical security vulnerabilities                               │
│                                                                             │
│  PRE-RELEASE (Staging)                                                      │
│  ☐ All E2E tests pass on staging                                           │
│  ☐ Manual smoke test of critical flows                                     │
│  ☐ Performance benchmarks within threshold                                 │
│  ☐ Database migrations successful                                          │
│  ☐ No regressions in Sentry                                                │
│                                                                             │
│  RELEASE (Production)                                                       │
│  ☐ Staging sign-off complete                                               │
│  ☐ Database backup verified                                                │
│  ☐ Rollback plan documented                                                │
│  ☐ Monitoring dashboards ready                                             │
│  ☐ On-call engineer notified                                               │
│                                                                             │
│  POST-RELEASE                                                               │
│  ☐ Smoke test on production                                                │
│  ☐ Monitor error rates for 30 minutes                                      │
│  ☐ Verify key metrics in dashboard                                         │
│  ☐ Update release notes                                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 8. Deployment Pipeline

### 8.1 Pipeline Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        DEPLOYMENT PIPELINE                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  │
│  │  Push   │───▶│  Build  │───▶│  Test   │───▶│ Staging │───▶│  Prod   │  │
│  │         │    │         │    │         │    │         │    │         │  │
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘  │
│       │              │              │              │              │        │
│       │              │              │              │              │        │
│       ▼              ▼              ▼              ▼              ▼        │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐  │
│  │  PR     │    │  Lint   │    │  Unit   │    │  Deploy │    │  Deploy │  │
│  │  Check  │    │  Type   │    │  Integ  │    │  to     │    │  to     │  │
│  │         │    │  Check  │    │  E2E    │    │  Staging│    │  Prod   │  │
│  │  ─────  │    │  ─────  │    │  ─────  │    │  ─────  │    │  ─────  │  │
│  │  1 min  │    │  2 min  │    │  8 min  │    │  3 min  │    │  3 min  │  │
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘    └─────────┘  │
│                                                     │              ▲        │
│                                                     │              │        │
│                                                     └──────────────┘        │
│                                                    Auto on main branch      │
│                                                    Manual approval for prod │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.2 GitHub Actions Workflow

```yaml
# .github/workflows/ci-cd.yml

name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  FLY_API_TOKEN: ${{ secrets.FLY_API_TOKEN }}
  NODE_VERSION: '20'

jobs:
  # ============================================
  # BUILD & LINT
  # ============================================
  build:
    name: Build & Lint
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Type check
        run: npm run typecheck
      
      - name: Lint
        run: npm run lint
      
      - name: Build
        run: npm run build
      
      - name: Upload build artifacts
        uses: actions/upload-artifact@v4
        with:
          name: build
          path: |
            packages/frontend/dist
            packages/backend/dist

  # ============================================
  # UNIT & INTEGRATION TESTS
  # ============================================
  test:
    name: Test
    runs-on: ubuntu-latest
    needs: build
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: edi_crm_test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
      redis:
        image: redis:7
        ports:
          - 6379:6379
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run migrations
        run: npm run db:migrate
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/edi_crm_test
      
      - name: Run unit tests
        run: npm run test:unit -- --coverage
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/edi_crm_test
          REDIS_URL: redis://localhost:6379
      
      - name: Run integration tests
        run: npm run test:integration
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/edi_crm_test
          REDIS_URL: redis://localhost:6379
      
      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          files: ./coverage/lcov.info
          fail_ci_if_error: true

  # ============================================
  # E2E TESTS
  # ============================================
  e2e:
    name: E2E Tests
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright
        run: npx playwright install --with-deps
      
      - name: Download build artifacts
        uses: actions/download-artifact@v4
        with:
          name: build
      
      - name: Start services (docker-compose)
        run: docker-compose -f docker-compose.test.yml up -d
      
      - name: Wait for services
        run: npm run wait-for-services
      
      - name: Run E2E tests
        run: npm run test:e2e
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/

  # ============================================
  # SECURITY SCAN
  # ============================================
  security:
    name: Security Scan
    runs-on: ubuntu-latest
    needs: build
    steps:
      - uses: actions/checkout@v4
      
      - name: Run Snyk to check for vulnerabilities
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
        with:
          args: --severity-threshold=high

  # ============================================
  # DEPLOY TO STAGING
  # ============================================
  deploy-staging:
    name: Deploy to Staging
    runs-on: ubuntu-latest
    needs: [test, e2e, security]
    if: github.ref == 'refs/heads/main'
    environment:
      name: staging
      url: https://edi-crm-staging.fly.dev
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Fly CLI
        uses: superfly/flyctl-actions/setup-flyctl@master
      
      - name: Deploy to Staging
        run: |
          flyctl deploy \
            --config fly.staging.toml \
            --app edi-crm-staging \
            --strategy rolling
      
      - name: Run migrations
        run: |
          flyctl ssh console \
            --app edi-crm-staging \
            --command "npm run db:migrate"
      
      - name: Smoke test
        run: |
          curl -f https://edi-crm-staging.fly.dev/health || exit 1

  # ============================================
  # DEPLOY TO PRODUCTION
  # ============================================
  deploy-production:
    name: Deploy to Production
    runs-on: ubuntu-latest
    needs: deploy-staging
    if: github.ref == 'refs/heads/main'
    environment:
      name: production
      url: https://crm.ediaudiology.com
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Fly CLI
        uses: superfly/flyctl-actions/setup-flyctl@master
      
      - name: Create database backup
        run: |
          flyctl postgres backup create \
            --app edi-crm-db-prod
      
      - name: Deploy to Production
        run: |
          flyctl deploy \
            --config fly.production.toml \
            --app edi-crm-prod \
            --strategy canary
      
      - name: Run migrations
        run: |
          flyctl ssh console \
            --app edi-crm-prod \
            --command "npm run db:migrate"
      
      - name: Health check
        run: |
          for i in {1..10}; do
            curl -f https://crm.ediaudiology.com/health && exit 0
            sleep 5
          done
          exit 1
      
      - name: Notify on success
        if: success()
        run: |
          # Send Slack notification
          curl -X POST ${{ secrets.SLACK_WEBHOOK_URL }} \
            -H 'Content-Type: application/json' \
            -d '{"text": "✅ EDI CRM deployed to production successfully!"}'
      
      - name: Rollback on failure
        if: failure()
        run: |
          flyctl releases rollback --app edi-crm-prod
```

### 8.3 Fly.io Configuration

```toml
# fly.production.toml

app = "edi-crm-prod"
primary_region = "sea"

[build]
  dockerfile = "Dockerfile"

[env]
  NODE_ENV = "production"
  PORT = "8080"

[http_service]
  internal_port = 8080
  force_https = true
  auto_stop_machines = false
  auto_start_machines = true
  min_machines_running = 2

  [http_service.concurrency]
    type = "requests"
    hard_limit = 250
    soft_limit = 200

[[services]]
  protocol = "tcp"
  internal_port = 8080

  [[services.ports]]
    port = 80
    handlers = ["http"]

  [[services.ports]]
    port = 443
    handlers = ["tls", "http"]

  [services.concurrency]
    hard_limit = 250
    soft_limit = 200

  [[services.http_checks]]
    interval = "10s"
    timeout = "5s"
    grace_period = "30s"
    method = "GET"
    path = "/health"

[[vm]]
  cpu_kind = "shared"
  cpus = 1
  memory_mb = 1024

[metrics]
  port = 9091
  path = "/metrics"
```

### 8.4 Database Migration Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      DATABASE MIGRATION STRATEGY                            │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  MIGRATION RULES:                                                           │
│                                                                             │
│  1. Migrations are FORWARD-ONLY                                             │
│     - Never modify existing migration files                                 │
│     - Create new migration to fix issues                                    │
│                                                                             │
│  2. Migrations must be BACKWARD-COMPATIBLE                                  │
│     - Old code must work during migration                                   │
│     - Use expand-contract pattern for breaking changes                      │
│                                                                             │
│  3. Large data migrations are SEPARATE                                      │
│     - Schema changes in one migration                                       │
│     - Data backfill in separate job                                         │
│                                                                             │
│  EXPAND-CONTRACT PATTERN EXAMPLE:                                           │
│                                                                             │
│  Phase 1: EXPAND (Deploy migration)                                         │
│  ├── Add new column (nullable)                                              │
│  ├── Add new table                                                          │
│  └── Keep old column/table                                                  │
│                                                                             │
│  Phase 2: MIGRATE (Background job)                                          │
│  ├── Copy data to new structure                                             │
│  ├── Update application to use new structure                                │
│  └── Deploy new code                                                        │
│                                                                             │
│  Phase 3: CONTRACT (Cleanup migration)                                      │
│  ├── Remove old column/table                                                │
│  ├── Add NOT NULL constraints                                               │
│  └── Deploy cleanup                                                         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.5 Rollback Procedures

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ROLLBACK PROCEDURES                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  LEVEL 1: APPLICATION ROLLBACK (< 5 min)                                    │
│  ────────────────────────────────────────                                   │
│  Trigger: High error rate, broken functionality                             │
│                                                                             │
│  Steps:                                                                     │
│  1. flyctl releases list --app edi-crm-prod                                │
│  2. flyctl releases rollback --app edi-crm-prod                            │
│  3. Verify health checks pass                                               │
│  4. Monitor error rates                                                     │
│                                                                             │
│  ────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  LEVEL 2: DATABASE ROLLBACK (< 30 min)                                      │
│  ─────────────────────────────────────                                      │
│  Trigger: Migration caused data corruption                                  │
│                                                                             │
│  Steps:                                                                     │
│  1. Roll back application first (Level 1)                                   │
│  2. Check if migration is reversible                                        │
│     - If yes: Run down migration                                            │
│     - If no: Restore from backup                                            │
│  3. flyctl postgres backup restore [backup-id] --app edi-crm-db-prod       │
│  4. Verify data integrity                                                   │
│                                                                             │
│  ────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  LEVEL 3: FULL RESTORE (< 2 hours)                                          │
│  ─────────────────────────────────                                          │
│  Trigger: Catastrophic failure, security incident                           │
│                                                                             │
│  Steps:                                                                     │
│  1. Enable maintenance mode                                                 │
│  2. Restore database from point-in-time backup                              │
│  3. Restore application to known-good version                               │
│  4. Verify all integrations                                                 │
│  5. Gradually re-enable traffic                                             │
│  6. Post-incident review                                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 8.6 Monitoring & Alerts

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        MONITORING DASHBOARD                                 │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  KEY METRICS (Grafana/Fly Metrics)                                          │
│                                                                             │
│  AVAILABILITY                    PERFORMANCE                                │
│  ┌────────────────────────┐     ┌────────────────────────┐                 │
│  │ Uptime: 99.95%         │     │ P50 Latency: 45ms      │                 │
│  │ Error Rate: 0.02%      │     │ P95 Latency: 180ms     │                 │
│  │ Health Checks: ✓       │     │ P99 Latency: 450ms     │                 │
│  └────────────────────────┘     └────────────────────────┘                 │
│                                                                             │
│  RESOURCES                       BUSINESS                                   │
│  ┌────────────────────────┐     ┌────────────────────────┐                 │
│  │ CPU: 35%               │     │ Active Users: 12       │                 │
│  │ Memory: 680MB / 1GB    │     │ Orders Today: 8        │                 │
│  │ DB Connections: 15/100 │     │ API Calls/min: 450     │                 │
│  └────────────────────────┘     └────────────────────────┘                 │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ALERT THRESHOLDS                                                           │
│                                                                             │
│  CRITICAL (PagerDuty)                                                       │
│  • Error rate > 5% for 5 minutes                                            │
│  • P95 latency > 2 seconds for 5 minutes                                    │
│  • Health check failures > 3 consecutive                                    │
│  • Database connection failures                                             │
│  • CPU > 90% for 10 minutes                                                 │
│                                                                             │
│  WARNING (Slack)                                                            │
│  • Error rate > 1% for 5 minutes                                            │
│  • P95 latency > 500ms for 10 minutes                                       │
│  • Memory > 80% for 10 minutes                                              │
│  • Disk usage > 80%                                                         │
│  • SSL certificate expiring < 30 days                                       │
│                                                                             │
│  INFO (Dashboard only)                                                      │
│  • Deployment completed                                                     │
│  • Scaling events                                                           │
│  • Background job completions                                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Appendices

### 9.1 Project Timeline

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         PROJECT TIMELINE                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  PHASE 1: FOUNDATION (Weeks 1-4)                                            │
│  ├── Week 1-2: Project setup, auth, user management                         │
│  ├── Week 3: Customer module (CRUD, search)                                 │
│  └── Week 4: Equipment module (CRUD, calibration tracking)                  │
│                                                                             │
│  PHASE 2: CORE WORKFLOWS (Weeks 5-8)                                        │
│  ├── Week 5-6: Service orders module                                        │
│  ├── Week 7: Invoicing module                                               │
│  └── Week 8: Integration testing, bug fixes                                 │
│                                                                             │
│  PHASE 3: SCHEDULING & POLISH (Weeks 9-12)                                  │
│  ├── Week 9-10: Calendar/scheduling module                                  │
│  ├── Week 11: Dashboard, reports                                            │
│  └── Week 12: AI integration, polish                                        │
│                                                                             │
│  PHASE 4: LAUNCH (Weeks 13-14)                                              │
│  ├── Week 13: UAT, data migration, training                                 │
│  └── Week 14: Production launch, monitoring                                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 9.2 Cost Estimates (Monthly)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      MONTHLY INFRASTRUCTURE COSTS                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  FLY.IO                                                                     │
│  ├── App instances (3x shared-cpu-1x, 1GB)          $15.63/ea    $46.89   │
│  ├── PostgreSQL (primary 4GB + replica 2GB)                      $75.00   │
│  ├── Redis (256MB)                                               $10.00   │
│  └── Bandwidth (estimated 50GB)                                   $5.00   │
│                                                         Subtotal: $136.89  │
│                                                                             │
│  EXTERNAL SERVICES                                                          │
│  ├── Stripe (2.9% + $0.30 per transaction)         Variable      ~$50.00  │
│  ├── SendGrid (Pro, 50k emails)                                  $19.95   │
│  ├── Sentry (Team, 50k events)                                   $26.00   │
│  ├── AWS S3 (10GB storage, minimal transfer)                      $5.00   │
│  └── Domain + SSL (annual, amortized)                             $2.00   │
│                                                         Subtotal: $102.95  │
│                                                                             │
│  ═══════════════════════════════════════════════════════════════════════   │
│  ESTIMATED MONTHLY TOTAL:                                       ~$240/mo   │
│  ═══════════════════════════════════════════════════════════════════════   │
│                                                                             │
│  Notes:                                                                     │
│  • Costs scale with usage; estimates for ~5 concurrent users               │
│  • Fly.io offers free tier for development/staging                         │
│  • Stripe fees are pass-through on customer invoices                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 9.3 Glossary

| Term | Definition |
|------|------------|
| **Audiometer** | Device used to measure hearing acuity |
| **Calibration** | Process of adjusting equipment to meet manufacturer specifications |
| **Tympanometer** | Device that measures middle ear function |
| **OAE** | Otoacoustic Emissions - test for inner ear function |
| **ABR** | Auditory Brainstem Response - hearing test using electrodes |
| **Service Order** | Work request for calibration, repair, or sales |
| **Certificate** | Document certifying equipment meets calibration standards |

### 9.4 References

- [Fly.io Documentation](https://fly.io/docs/)
- [Prisma ORM](https://www.prisma.io/docs/)
- [React Documentation](https://react.dev/)
- [TanStack Query](https://tanstack.com/query/)
- [Playwright Testing](https://playwright.dev/)
- [HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/)

---

## Document History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Feb 4, 2026 | OpenClaw | Initial draft |

---

*This document is a living specification. Updates will be tracked in version control.*
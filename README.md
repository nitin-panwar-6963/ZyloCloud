# ☁️ ZyloCloud

<p align="center">
  <img src="https://img.shields.io/badge/Cloud-AWS-orange?style=for-the-badge&logo=amazonaws" />
  <img src="https://img.shields.io/badge/Infrastructure-Terraform-7B42BC?style=for-the-badge&logo=terraform" />
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi" />
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/Container-Docker-2496ED?style=for-the-badge&logo=docker" />
</p>

<h3 align="center">Compress. Store. Access. Anywhere.</h3>

<p align="center">
A secure, serverless cloud file compression platform powered by AWS S3, AWS Lambda, Supabase and FastAPI.
</p>

---

## 🚀 Overview

**ZyloCloud** is a cloud-based file compression platform that allows users to securely upload, store, compress and manage files.

Users upload files directly to a private AWS S3 bucket using presigned URLs. An AWS Lambda function automatically detects new uploads, compresses files using GZIP and stores the optimized versions in a second private S3 bucket.

A responsive dashboard provides real-time storage statistics, compression savings, file management and analytics.

### ✨ Key Highlights

- Secure authentication with Supabase Auth.
- Direct browser-to-S3 uploads using presigned URLs.
- Event-driven automatic GZIP compression with AWS Lambda.
- Separate private buckets for original and compressed files.
- Storage optimization and compression analytics.
- Secure, time-limited download URLs.
- Infrastructure provisioning using Terraform.
- Containerized deployment using Docker Compose and Caddy.

---

## 🏗️ System Architecture

<p align="center">
  <strong>Event-Driven Serverless File Compression Architecture</strong>
</p>

```mermaid
flowchart TB
    U["👤 User / Browser"]

    subgraph APP["Application Layer"]
        FE["React + Vite Dashboard"]
        API["FastAPI Backend"]
        AUTH["Supabase Auth"]
    end

    subgraph AWS["AWS Cloud Infrastructure"]
        RAW[("Private S3<br/>Raw Bucket")]
        LAMBDA["AWS Lambda<br/>Python 3.12 + GZIP"]
        COMP[("Private S3<br/>Compressed Bucket")]
    end

    DB[("Supabase PostgreSQL<br/>Files · Analytics · History")]

    U --> FE
    FE --> AUTH
    FE -->|"POST /api/upload"| API
    API -->|"Create file record"| DB
    API -->|"Presigned PUT URL"| FE
    FE -->|"Direct upload"| RAW
    RAW -->|"ObjectCreated Event"| LAMBDA
    LAMBDA -->|"Compressed object"| COMP
    LAMBDA -->|"Update status, sizes & history"| DB
    FE -->|"Authenticated download request"| API
    API -->|"Ownership verification"| DB
    API -->|"Presigned GET URL"| FE
    FE -->|"Download"| RAW
    FE -->|"Download compressed file"| COMP

    style U fill:#172554,stroke:#60a5fa,color:#fff
    style FE fill:#172554,stroke:#38bdf8,color:#fff
    style API fill:#123b45,stroke:#2dd4bf,color:#fff
    style AUTH fill:#312e81,stroke:#a78bfa,color:#fff
    style RAW fill:#49300c,stroke:#f59e0b,color:#fff
    style LAMBDA fill:#312e81,stroke:#a78bfa,color:#fff
    style COMP fill:#49300c,stroke:#f59e0b,color:#fff
    style DB fill:#123b32,stroke:#34d399,color:#fff
```

### Architecture Flow

| Step | Component | Operation |
|---|---|---|
| 01 | Browser | Requests upload URL |
| 02 | FastAPI | Validates request and creates Supabase record |
| 03 | AWS S3 | Receives original file directly |
| 04 | S3 Event | Triggers AWS Lambda |
| 05 | AWS Lambda | GZIP compresses uploaded file |
| 06 | Compressed S3 | Stores optimized file |
| 07 | Supabase | Updates compression metadata and history |
| 08 | FastAPI | Verifies ownership and generates download URL |

**Deployment architecture:** Caddy acts as the reverse proxy. `/api/*` routes to FastAPI, while all other requests are served by the frontend. Application containers are not directly exposed to the internet.

---

## ⚡ Features

<table>
<tr>
<td width="50%" valign="top">

### 🔐 Authentication
- Supabase email/password authentication.
- Google OAuth integration.
- Email verification.
- Forgot and reset password.
- Protected application routes.
- JWT verification in FastAPI.

### 📊 Dashboard
- Total storage used.
- Total storage saved.
- Compressed file statistics.
- Storage optimization charts.
- Recent uploaded files.
- Drag-and-drop uploads.

### 📤 File Upload
- Multiple file uploads.
- Live upload progress.
- Client and server validation.
- 50 MB maximum file size.
- Direct S3 uploads using presigned URLs.

</td>
<td width="50%" valign="top">

### ⚙️ Automatic Compression
- S3 ObjectCreated event triggers.
- AWS Lambda GZIP compression.
- Separate compressed storage.
- Duplicate event handling.
- Idempotent processing.
- Compression history tracking.

### 🗂️ File Management
- Search and filtering.
- File sorting.
- File details modal.
- Download original files.
- Download compressed files.
- Delete files from both buckets.

### 📈 Analytics & Settings
- Original vs compressed comparison.
- Storage savings percentage.
- File type distribution.
- Upload activity.
- Compression history.
- Profile and theme settings.

</td>
</tr>
</table>

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| UI & Charts | Lucide React, Recharts |
| Backend | Python, FastAPI, Boto3 |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL, RLS |
| Object Storage | AWS S3 |
| Compression | AWS Lambda, Python 3.12, GZIP |
| Infrastructure as Code | Terraform |
| Configuration Management | Ansible (optional) |
| Containerization | Docker, Docker Compose |
| Reverse Proxy | Caddy |
| CI | GitHub Actions, ESLint |

---

## 📂 Project Structure

```text
zylocloud/
│
├── backend/
│   ├── main.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── supabase/
│   │   └── schema.sql
│   ├── Dockerfile
│   ├── nginx.conf
│   └── eslint.config.js
│
├── lambda/
│   └── handler.py
│
├── infra/
│   ├── terraform/
│   └── ansible/
│
├── .github/
│   └── workflows/
│       └── lint-frontend.yml
│
├── Caddyfile
├── docker-compose.yml
└── README.md
```

---

## 🔄 File Compression Workflow

### 1. Upload Process

- User selects one or multiple files.
- Frontend sends an upload request to FastAPI.
- Backend validates the file and creates a database record.
- FastAPI generates a presigned S3 PUT URL.
- Browser uploads the file directly to the raw S3 bucket.

### 2. Automatic Compression

- S3 detects a new object.
- An ObjectCreated event triggers AWS Lambda.
- Lambda downloads the original object.
- File is compressed using Python GZIP.
- Compressed file is uploaded to the second private S3 bucket.
- Supabase is updated with file size, compression ratio and status.

### 3. Secure Download

- User requests a file download.
- FastAPI validates the Supabase JWT.
- Backend verifies file ownership.
- A short-lived presigned GET URL is generated.
- User downloads the original or compressed file.

---

## 🔒 Security Implementation

| Security Layer | Implementation |
|---|---|
| Authentication | Supabase Auth |
| API Authorization | JWT verification |
| Database Security | Supabase Row Level Security |
| File Ownership | Backend ownership checks |
| S3 Access | Private buckets |
| Upload Security | Presigned PUT URLs |
| Download Security | Presigned GET URLs |
| URL Expiration | 5 minutes |
| Secrets Management | Environment variables |
| HTTPS | Caddy automatic TLS |

**Security considerations:**
- Never expose the Supabase secret key in frontend code.
- Never commit `.env`, `terraform.tfvars` or Terraform state files.
- Both S3 buckets remain private.
- Downloads require authentication and ownership verification.

---

## 🚀 Installation & Deployment

### Prerequisites

- Docker and Docker Compose
- AWS account
- Supabase project
- Terraform
- Git

### 1. Clone Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd zylocloud
```

### 2. Configure Supabase

1. Create a Supabase project.
2. Open the SQL Editor.
3. Execute `frontend/supabase/schema.sql`.
4. Configure the Site URL and Redirect URLs.
5. Enable Google OAuth if required.
6. Obtain the Project URL and API keys.

### 3. Provision AWS Infrastructure

Navigate to Terraform:

```bash
cd infra/terraform
```

Configure environment variables:

```bash
cp .env.example .env
cp terraform.tfvars.example terraform.tfvars
```

Configure the required Supabase and AWS values in the environment files.

```bash
set -a
source .env
set +a

terraform init
terraform validate
terraform plan
terraform apply
```

Retrieve the infrastructure outputs:

```bash
terraform output raw_bucket
terraform output compressed_bucket
terraform output app_access_key_id
terraform output -raw app_secret_access_key
```

### 4. Configure Backend

Create `backend/.env`:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_secret_key

AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

RAW_BUCKET=your_raw_bucket
COMPRESSED_BUCKET=your_compressed_bucket

MAX_FILE_MB=50
CORS_ORIGIN=http://localhost:200
```

### 5. Configure Frontend

Create `frontend/.env`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

**Note:** Frontend environment variables are baked into the production build. Rebuild the frontend after changing them.

### 6. Run Application

From the project root:

```bash
docker compose up -d --build
```

Open:

```text
http://localhost:200
```

---

## 🌐 Production Deployment

To deploy ZyloCloud on an AWS EC2 instance or another Linux server:

1. Configure your domain or DuckDNS hostname in `Caddyfile`.
2. Configure Docker Compose to expose Caddy ports 80 and 443.
3. Allow inbound HTTP and HTTPS traffic in your firewall.
4. Configure the production URL in Supabase Redirect URLs.
5. Update `CORS_ORIGIN` and S3 CORS allowed origins.
6. Deploy the application.

```bash
docker compose up -d --build
```

Caddy automatically provisions and renews HTTPS certificates for supported public domains.

---

## 🔌 API Documentation

All endpoints except the health check require:

```http
Authorization: Bearer <SUPABASE_JWT>
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Validate and create upload record, return presigned URL |
| GET | `/api/files` | Retrieve user's files |
| GET | `/api/files/{id}` | Get file details |
| DELETE | `/api/files/{id}` | Delete file from storage and database |
| GET | `/api/files/{id}/download` | Download compressed file |
| GET | `/api/files/{id}/download-original` | Download original file |
| GET | `/api/analytics` | Retrieve storage and compression analytics |
| GET | `/api/compression/history` | Retrieve compression history |
| GET | `/api/health` | Application health check |

### File Processing Status

```text
uploading
    |
    v
processing
    |
    v
compressed

    OR

   failed
```

---

## 🧪 Development Mode

### Backend

```bash
cd backend

pip install -r requirements.txt

uvicorn main:app --reload
```

Backend:

```text
http://localhost:8000
```

### Frontend

```bash
cd frontend

npm install
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Configure:

```env
CORS_ORIGIN=http://localhost:5173
```

Add the development URL to Supabase Redirect URLs and the S3 CORS configuration.

---

## 🧹 Code Quality & CI

Frontend linting:

```bash
cd frontend
npm run lint
```

GitHub Actions automatically runs the frontend ESLint check on pushes and pull requests targeting `main` when frontend files are changed.

Workflow:

```text
GitHub Push / Pull Request
          |
          v
     GitHub Actions
          |
          v
      Install Dependencies
          |
          v
       Run ESLint
          |
          v
      Validation Result
```

---

## 🛠️ Troubleshooting

| Issue | Solution |
|---|---|
| Signup returns 500 | Re-run the latest schema and inspect Supabase Auth logs |
| 403 on profiles | Verify database grants and RLS policies |
| `otp_expired` | Request a new verification email |
| Upload CORS error | Add the exact frontend URL to S3 CORS |
| File stuck uploading | Check S3 trigger, Lambda logs and environment variables |
| Google redirect mismatch | Verify the exact Supabase callback URL |
| Port already allocated | Stop the conflicting process or change port mapping |

---

## 🔮 Future Improvements

- Infrastructure monitoring and alerting.
- Automated backup and recovery.
- Advanced compression algorithms.
- Multi-region storage support.
- Enhanced upload and download analytics.
- Automated infrastructure deployment pipeline.

---

<p align="center">
  <strong>☁️ ZyloCloud</strong>
  <br/>
  Compress. Store. Access. Anywhere.
  <br/><br/>
  Built with React, FastAPI, Supabase and AWS.
</p>

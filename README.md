<div align="center">

# ☁️ ZyloCloud

### Compress. Store. Access. Anywhere.

A secure cloud file compression platform powered by **AWS S3, AWS Lambda, FastAPI, React and Supabase**.

<p>
  <img src="https://img.shields.io/badge/Cloud-AWS-orange?style=for-the-badge&logo=amazonaws" alt="AWS">
  <img src="https://img.shields.io/badge/Frontend-React-61DAFB?style=for-the-badge&logo=react" alt="React">
  <img src="https://img.shields.io/badge/Backend-FastAPI-009688?style=for-the-badge&logo=fastapi" alt="FastAPI">
  <img src="https://img.shields.io/badge/Infrastructure-Terraform-7B42BC?style=for-the-badge&logo=terraform" alt="Terraform">
  <img src="https://img.shields.io/badge/Automation-Ansible-EE0000?style=for-the-badge&logo=ansible" alt="Ansible">
  <img src="https://img.shields.io/badge/Containers-Docker-2496ED?style=for-the-badge&logo=docker" alt="Docker">
</p>

[Repository](https://github.com/nitin-panwar-6963/ZyloCloud) · [Report a Bug](https://github.com/nitin-panwar-6963/ZyloCloud/issues)

</div>

---

## 🚀 Overview

ZyloCloud is a cloud-based file compression platform that lets users securely upload, store, compress and manage files.

Files are uploaded directly from the browser to a **private AWS S3 bucket** using presigned URLs. An **S3 ObjectCreated event** triggers an AWS Lambda function, which compresses the uploaded file using GZIP and stores the result in a second private S3 bucket.

A responsive dashboard displays storage usage, compression savings, file activity and compression history.

### Highlights

- Supabase authentication with email/password and Google OAuth.
- JWT-protected FastAPI endpoints.
- Direct browser-to-S3 uploads using presigned PUT URLs.
- Event-driven GZIP compression with AWS Lambda.
- Separate private buckets for original and compressed files.
- Compression analytics and file history.
- Ownership-checked downloads using short-lived presigned URLs.
- AWS infrastructure provisioned using Terraform.
- Server configuration automation using Ansible.
- Docker Compose deployment behind Caddy.

---

## 🏗️ System Architecture

The diagram below shows the main upload, compression, metadata and download paths.

```mermaid
flowchart TB
    USER["User / Browser"]

    subgraph APP["Application Layer"]
        FE["React + Vite Dashboard"]
        AUTH["Supabase Auth"]
        API["FastAPI Backend"]
    end

    subgraph AWS["AWS Storage & Compute"]
        RAW[("Private S3<br/>Raw Bucket")]
        LAMBDA["AWS Lambda<br/>Python 3.12 · GZIP"]
        COMP[("Private S3<br/>Compressed Bucket")]
    end

    DB[("Supabase PostgreSQL<br/>Files · Analytics · History")]

    USER --> FE
    FE <--> AUTH
    FE -->|"POST /api/upload"| API
    API -->|"Create upload record"| DB
    API -->|"Presigned PUT URL"| FE
    FE -->|"Direct file upload"| RAW
    RAW -->|"ObjectCreated event"| LAMBDA
    LAMBDA -->|"GZIP output"| COMP
    LAMBDA -->|"Update status, sizes & history"| DB

    FE -->|"Download request + JWT"| API
    API -->|"Verify owner"| DB
    API -->|"Presigned GET URL"| FE
    FE -->|"Download original / compressed object"| RAW
    FE --> COMP

    style USER fill:#172554,stroke:#60a5fa,color:#fff
    style FE fill:#172554,stroke:#38bdf8,color:#fff
    style AUTH fill:#312e81,stroke:#a78bfa,color:#fff
    style API fill:#123b45,stroke:#2dd4bf,color:#fff
    style RAW fill:#49300c,stroke:#f59e0b,color:#fff
    style LAMBDA fill:#312e81,stroke:#a78bfa,color:#fff
    style COMP fill:#49300c,stroke:#f59e0b,color:#fff
    style DB fill:#123b32,stroke:#34d399,color:#fff
```

### Request lifecycle

| Step | Component | Responsibility |
|---|---|---|
| 01 | Browser | Requests an upload URL |
| 02 | FastAPI | Validates the request and creates a file record |
| 03 | FastAPI | Returns a presigned S3 PUT URL |
| 04 | Browser → S3 | Uploads the file directly to the raw bucket |
| 05 | S3 | Emits an ObjectCreated event |
| 06 | Lambda | Compresses the object using GZIP |
| 07 | Compressed S3 | Stores the compressed object |
| 08 | Lambda → Supabase | Updates status, sizes, ratio and history |
| 09 | FastAPI | Verifies ownership and creates a download URL |

**Reverse proxy:** Caddy routes `/api/*` requests to FastAPI and all other requests to the frontend. The frontend and backend containers are exposed internally through Docker Compose; Caddy is the public entry point.

---

## ✨ Features

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🔐 Authentication</h3>
      <ul>
        <li>Email/password authentication</li>
        <li>Google OAuth</li>
        <li>Email verification</li>
        <li>Forgot/reset password</li>
        <li>Protected routes</li>
        <li>JWT verification in FastAPI</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>📊 Dashboard & Analytics</h3>
      <ul>
        <li>Storage used and saved</li>
        <li>Compressed file statistics</li>
        <li>Original vs compressed chart</li>
        <li>File type distribution</li>
        <li>Upload activity and history</li>
        <li>Recent files overview</li>
      </ul>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>📤 Upload & Compression</h3>
      <ul>
        <li>Multiple file uploads</li>
        <li>Drag-and-drop interface</li>
        <li>Live upload progress</li>
        <li>Client and server validation</li>
        <li>50 MB maximum file size</li>
        <li>Automatic Lambda GZIP compression</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <h3>🗂️ File Management</h3>
      <ul>
        <li>Search, filter and sort</li>
        <li>File details modal</li>
        <li>Download original files</li>
        <li>Download compressed files</li>
        <li>Delete objects and database records</li>
        <li>Compression status tracking</li>
      </ul>
    </td>
  </tr>
</table>

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Charts & Icons | Recharts, Lucide React |
| Backend | Python, FastAPI, Boto3 |
| Authentication | Supabase Auth |
| Database | Supabase PostgreSQL, Row Level Security |
| Object Storage | AWS S3 |
| Serverless Compute | AWS Lambda, Python 3.12 |
| Compression | GZIP |
| Infrastructure as Code | Terraform |
| Configuration Management | Ansible |
| Containers | Docker, Docker Compose |
| Reverse Proxy & HTTPS | Caddy |
| Python Linting | Ruff |

---

## 📂 Project Structure

```text
ZyloCloud/
│
├── .github/
│   └── workflows/          # GitHub Actions workflows
│
├── ansible/                # EC2 server configuration and automation
│
├── backend/                # FastAPI application
│   ├── main.py
│   ├── Dockerfile
│   └── requirements.txt
│
├── frontend/               # React + Vite application
│   ├── src/
│   ├── public/
│   ├── supabase/            # Database schema and policies
│   ├── Dockerfile
│   └── nginx.conf
│
├── lambda/                 # AWS Lambda compression handler
│   └── handler.py
│
├── terraform/              # AWS infrastructure as code
│
├── .gitignore
├── Caddyfile
├── docker-compose.yml
├── ruff.toml
└── README.md
```

---

## ⚙️ How Compression Works

### 1. Upload

1. The user selects one or more files.
2. The frontend sends an upload request to FastAPI.
3. FastAPI validates the file and creates a database record with `uploading` status.
4. FastAPI generates a presigned S3 PUT URL.
5. The browser uploads the file directly to the raw S3 bucket.

### 2. Automatic compression

1. S3 emits an `ObjectCreated` event.
2. The event invokes the Lambda function.
3. Lambda reads the original object and compresses it using GZIP.
4. Lambda writes the compressed object to the compressed S3 bucket.
5. Lambda updates Supabase with file sizes, compression ratio and processing status.
6. Duplicate event handling keeps processing idempotent.

### 3. Secure download

1. The frontend requests a download from FastAPI with the user's JWT.
2. FastAPI validates the JWT and checks file ownership.
3. FastAPI generates a short-lived presigned GET URL.
4. The browser downloads the requested original or compressed object.

### File status

```text
uploading  →  processing  →  compressed
                  |
                  └──────→ failed
```

---

## 🔒 Security

| Security Layer | Implementation |
|---|---|
| User Authentication | Supabase Auth |
| API Authorization | Supabase JWT verification |
| Database Access | Supabase Row Level Security |
| File Ownership | Backend ownership checks |
| Object Storage | Private S3 buckets |
| Upload Access | Presigned PUT URLs |
| Download Access | Presigned GET URLs |
| URL Expiration | 5 minutes |
| HTTPS | Caddy automatic TLS |
| Secrets | Environment variables; never expose backend secrets in frontend |

**Important:** Never commit `.env`, `terraform.tfvars`, credentials or Terraform state files. Keep the Supabase secret key on the backend and Lambda side only.

---

## 🚀 Setup & Deployment

### Prerequisites

- Git
- Docker and Docker Compose
- AWS account
- Supabase project
- Terraform CLI
- Ansible (for server configuration)

### 1. Clone the repository

```bash
git clone https://github.com/nitin-panwar-6963/ZyloCloud.git
cd ZyloCloud
```

### 2. Configure Supabase

1. Create a Supabase project.
2. Open the SQL Editor.
3. Run the schema file at `frontend/supabase/schema.sql`.
4. Configure the Site URL and Redirect URLs.
5. Enable Google OAuth if required.
6. Obtain the Project URL, publishable key and secret key.

### 3. Provision AWS infrastructure with Terraform

The Terraform configuration is in the root-level `terraform/` directory.

```bash
cd terraform
```

If the repository contains the example files, copy them:

```bash
cp .env.example .env
cp terraform.tfvars.example terraform.tfvars
```

Set the required Terraform variables and Supabase Lambda environment values using the variable names defined by the Terraform configuration.

If using a shell environment file:

```bash
set -a
source .env
set +a
```

Initialize and review the infrastructure plan:

```bash
terraform init
terraform validate
terraform plan
terraform apply
```

After deployment, use the actual Terraform output names defined in the configuration to retrieve the raw bucket, compressed bucket and application credentials.

> Keep `terraform.tfvars`, `.env` and Terraform state files private. Do not commit generated credentials or state.

### 4. Configure the backend

Create `backend/.env`:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_KEY=your_supabase_secret_key

AWS_REGION=your_aws_region
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

RAW_BUCKET=your_raw_bucket
COMPRESSED_BUCKET=your_compressed_bucket

MAX_FILE_MB=50
CORS_ORIGIN=http://localhost:200
```

Use the exact variable names expected by the backend and Lambda configuration. Never put the Supabase secret key or AWS secret credentials in frontend variables.

### 5. Configure the frontend

Create `frontend/.env`:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_key
```

Vite variables are included at build time. Rebuild the frontend after changing them.

### 6. Start with Docker Compose

Return to the repository root:

```bash
cd ..
docker compose up -d --build
```

Open:

```text
http://localhost:200
```

---

## 🌐 Server Deployment with Ansible

The repository includes a root-level `ansible/` directory for server configuration.

The deployment process is:

1. Provision the target server and configure SSH access.
2. Update the Ansible inventory and variables for the target host.
3. Configure required application environment files securely on the server.
4. Run the appropriate Ansible playbook from the `ansible/` directory.
5. Deploy or restart the Docker Compose application.

Run the playbook using the inventory and playbook filenames present in the repository:

```bash
cd ansible
ansible-playbook -i <inventory-file> <playbook-file>
```

For production, configure the public domain in `Caddyfile`, expose ports 80 and 443 through the firewall, and update Supabase Redirect URLs, backend `CORS_ORIGIN` and S3 CORS allowed origins to match the HTTPS domain.

---

## 🔌 API Reference

All endpoints except `/api/health` require:

```http
Authorization: Bearer <SUPABASE_JWT>
```

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Validate upload and return presigned PUT URL |
| GET | `/api/files` | List the authenticated user's files |
| GET | `/api/files/{id}` | Retrieve file details |
| DELETE | `/api/files/{id}` | Delete file objects and database record |
| GET | `/api/files/{id}/download` | Get compressed file download URL |
| GET | `/api/files/{id}/download-original` | Get original file download URL |
| GET | `/api/analytics` | Retrieve storage and compression analytics |
| GET | `/api/compression/history` | Retrieve compression history |
| GET | `/api/health` | Health check; no authentication required |

---

## 🧹 Code Quality

Python linting is configured through the root-level `ruff.toml`.

Run Ruff from the repository root:

```bash
ruff check backend/
```

Frontend linting:

```bash
cd frontend
npm install
npm run lint
```

GitHub Actions workflow automation can be found under `.github/workflows/`. Check the files in that directory for the currently configured triggers and checks.

---

## 🩺 Troubleshooting

| Problem | What to check |
|---|---|
| Signup returns 500 | Latest Supabase schema, Auth logs and email configuration |
| 403 on profiles | Database grants and RLS policies |
| `otp_expired` | Request a fresh verification email |
| Upload CORS error | Exact application origin in raw S3 bucket CORS |
| File remains `uploading` | S3 event notification, Lambda logs and Lambda environment variables |
| Google redirect mismatch | Exact Supabase OAuth callback URL |
| Port already allocated | Stop the conflicting process or change the host port mapping |
| Lambda cannot update Supabase | Supabase URL, service key and network/configuration settings |

---

## 🔮 Possible Improvements

- Infrastructure monitoring and alerting.
- Automated backups and recovery.
- Additional compression formats.
- Multi-region storage.
- More detailed operational metrics.
- Expanded automated CI/CD and deployment validation.

---

<div align="center">

### ☁️ ZyloCloud

**Compress. Store. Access. Anywhere.**

Built with React, FastAPI, Supabase and AWS.

</div>

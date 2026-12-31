ZyloCloud

Cloud file compression platform. Sign in, upload files straight to a private S3 bucket, and an AWS Lambda automatically GZIP-compresses each one into a second private bucket. Track storage used, storage saved and compression history from a clean dashboard.

Compress. Store. Access. Anywhere.

Features
Auth: Supabase Auth with email/password (email verification), Google OAuth, forgot/reset password, protected routes, JWT verification in FastAPI.
Welcome popup: shown once after the first login (onboarding_completed flag in Supabase).
Dashboard: storage used / saved / compressed stats, storage optimization chart, recent files, drag-and-drop upload.
Upload: multiple files, live progress bars, client and server validation (type + max 50 MB), direct browser to S3 upload via presigned URL.
Automatic compression: S3 ObjectCreated event triggers Lambda, which GZIPs the file, stores it in the compressed bucket and updates Supabase. Duplicate events are handled safely (idempotent).
My Files: search, status filter, sorting, details modal, download original or compressed, delete (removes from both buckets and the database).
Secure downloads: short-lived presigned URLs after auth and ownership checks. Both buckets stay private.
Analytics: original vs compressed chart, savings percentage, file type distribution, upload activity, compression history.
Settings: edit profile, email verification status, theme (Clean Light / Soft Pastel Tint), logout.
Responsive: sidebar on desktop, bottom tab bar on mobile.
Tech stack
Layer	Tech
Frontend	React 18, Vite, Tailwind CSS, Recharts, Lucide React
Backend	Python FastAPI, Boto3
Auth and DB	Supabase Auth, Supabase PostgreSQL (RLS)
Storage	AWS S3 (raw bucket + compressed bucket)
Compression	AWS Lambda (Python 3.12, GZIP)
Deployment	Docker Compose, Caddy (reverse proxy and automatic HTTPS)
Infra as code	Terraform (S3, Lambda, trigger, IAM; optional EC2/VPC), Ansible (optional)
CI	GitHub Actions (frontend ESLint)
How it works
Browser --(1) POST /api/upload--> FastAPI --creates row (status: uploading)--> Supabase
Browser <--(2) presigned PUT URL-- FastAPI
Browser --(3) PUT file---------> S3 raw bucket
S3 raw bucket --(4) ObjectCreated--> Lambda --GZIP--> S3 compressed bucket
Lambda --(5) status, sizes, ratio, history--> Supabase
Browser --(6) download--> FastAPI checks owner --> presigned GET URL --> S3

Caddy sits in front: /api/* goes to FastAPI, everything else to the frontend. The backend and frontend containers are not exposed to the internet directly.

Project structure
zylocloud/
├── backend/              FastAPI app (main.py), Dockerfile, requirements.txt
├── frontend/             React + Vite app, Dockerfile, nginx.conf, ESLint config
│   └── supabase/         schema.sql (tables, RLS, grants, signup trigger)
├── lambda/               handler.py (GZIP compression)
├── infra/                Terraform and Ansible
├── .github/workflows/    lint-frontend.yml
├── Caddyfile
└── docker-compose.yml
Setup
1. Supabase
Create a project.
Run frontend/supabase/schema.sql in SQL Editor (safe to re-run).
Authentication, URL Configuration: set the Site URL and add every URL you open the app from to Redirect URLs.
Optional, Google login: create an OAuth client (type Web application) in Google Cloud, add https://<project-ref>.supabase.co/auth/v1/callback as the redirect URI, then paste the Client ID and Secret in Authentication, Sign In / Providers, Google and enable it.
Note the Project URL, the publishable key and the secret key (API Keys page).
2. AWS (S3 buckets + Lambda)

Create everything with Terraform:

bash
cd infra/terraform
cp .env.example .env                           # TF_VAR_supabase_url, TF_VAR_supabase_service_key (used by the Lambda)
cp terraform.tfvars.example terraform.tfvars   # aws_region, allowed_origins (your app URL, for S3 CORS)
set -a; source .env; set +a
terraform init
terraform apply

Then read the values you need for backend/.env:

bash
terraform output raw_bucket
terraform output compressed_bucket
terraform output app_access_key_id
terraform output -raw app_secret_access_key

Without Terraform: create two private buckets, add a CORS rule on the raw bucket (PUT/GET/HEAD from your app URL), deploy lambda/handler.py (Python 3.12, handler handler.handler, timeout 300 s) with env vars SUPABASE_URL, SUPABASE_SERVICE_KEY, COMPRESSED_BUCKET, and add an ObjectCreated trigger on the raw bucket.

3. Environment files

backend/.env

Variable	Description
SUPABASE_URL	Supabase Project URL
SUPABASE_SERVICE_KEY	Supabase secret key (backend only, never in the frontend)
AWS_REGION	Region of the buckets
AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY	Credentials of the backend IAM user
RAW_BUCKET, COMPRESSED_BUCKET	Bucket names
MAX_FILE_MB	Max upload size (default 50)
CORS_ORIGIN	URL the app is opened from, e.g. http://localhost:200

frontend/.env

Variable	Description
VITE_SUPABASE_URL	Supabase Project URL
VITE_SUPABASE_ANON_KEY	Supabase publishable key

These are baked in at build time, so rebuild the frontend after changing them.

4. Run with Docker
bash
docker compose up -d --build

Open http://localhost:200 (Caddyfile and compose ports are set to 200).

5. Deploy on a server with a domain

Edit the first line of Caddyfile to your domain (a <ip>.nip.io or DuckDNS name works), for example:

zylocloud.duckdns.org {

and set the compose ports for Caddy to 80:80 and 443:443. Open ports 80 and 443 in your firewall, then run docker compose up -d --build. Caddy gets the HTTPS certificate automatically. Use the same https:// URL in CORS_ORIGIN, Supabase Redirect URLs and the S3 CORS (allowed_origins in Terraform).

Run without Docker (development)
bash
# backend
cd backend && pip install -r requirements.txt && uvicorn main:app --reload      # http://localhost:8000
# frontend (Vite proxies /api to port 8000)
cd frontend && npm install && npm run dev                                       # http://localhost:5173

For this, set CORS_ORIGIN=http://localhost:5173 and add that URL to Supabase Redirect URLs and the S3 CORS.

API

All routes except health require Authorization: Bearer <Supabase JWT>.

Method	Route	Description
POST	/api/upload	Validate, create the file record, return a presigned S3 PUT URL
GET	/api/files	List the user's files
GET	/api/files/{id}	File details
DELETE	/api/files/{id}	Delete from both buckets and the database
GET	/api/files/{id}/download	Presigned URL for the compressed file (only after compression)
GET	/api/files/{id}/download-original	Presigned URL for the original file
GET	/api/analytics	Totals, savings, monthly data, file types, upload activity
GET	/api/compression/history	Compression log
GET	/api/health	Health check (no auth)

File status: uploading then processing then compressed (or failed).

Linting
bash
cd frontend && npm run lint

The same check runs in GitHub Actions (.github/workflows/lint-frontend.yml) on pushes and PRs to main that touch frontend/**.

Troubleshooting
Problem	Fix
Signup returns 500	Run the latest schema.sql; check Supabase Auth logs and the SMTP / email rate limit
403 on profiles in the browser	schema.sql includes the required grants; re-run it
otp_expired after clicking the email link	The link is old or already used. Use the Resend verification email button
Upload fails with a CORS error	Add your exact app URL to the raw bucket CORS (allowed_origins)
File stays uploading	Lambda did not run: check the S3 trigger and Lambda logs in CloudWatch, and its Supabase env vars
Google redirect_uri_mismatch	The Google redirect URI must exactly match the callback URL shown in Supabase
port is already allocated	Another process uses that port; stop it or change the compose port mapping
Security notes
Never commit .env, terraform.tfvars or *.tfstate (they contain secret keys).
The Supabase secret key only belongs in backend/.env and the Lambda environment.
Both S3 buckets are private; downloads use presigned URLs that expire in 5 minutes.
Row Level Security limits direct database reads to the owner's own rows.

resource "local_file" "backend_env" {
  filename             = "${var.env_dir}/backend.env"
  file_permission      = "0600"
  directory_permission = "0755"
  content              = <<-EOT
    SUPABASE_URL=${var.supabase_url}
    SUPABASE_SERVICE_KEY=${var.supabase_service_key}
    AWS_REGION=${var.aws_region}
    AWS_ACCESS_KEY_ID=${aws_iam_access_key.app.id}
    AWS_SECRET_ACCESS_KEY=${aws_iam_access_key.app.secret}
    RAW_BUCKET=${aws_s3_bucket.raw.id}
    COMPRESSED_BUCKET=${aws_s3_bucket.compressed.id}
    MAX_FILE_MB=${var.max_file_mb}
    CORS_ORIGIN=${var.allowed_origins[0]}
  EOT
}

resource "local_file" "frontend_env" {
  filename             = "${var.env_dir}/frontend.env"
  file_permission      = "0600"
  directory_permission = "0755"
  content              = <<-EOT
    VITE_SUPABASE_URL=${var.supabase_url}
    VITE_SUPABASE_ANON_KEY=${var.supabase_publishable_key}
  EOT
}

# create s3 bucket and mange there permission

resource "aws_s3_bucket" "raw" {
  bucket        = local.raw_bucket
  force_destroy = true
  tags          = local.tags
}

resource "aws_s3_bucket" "compressed" {
  bucket        = local.compressed_bucket
  force_destroy = true
  tags          = local.tags
}

locals {
  buckets = {
    raw        = aws_s3_bucket.raw.id
    compressed = aws_s3_bucket.compressed.id
  }
}

resource "aws_s3_bucket_public_access_block" "this" {
  for_each                = local.buckets
  bucket                  = each.value
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "this" {
  for_each = local.buckets
  bucket   = each.value
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

# Browser uploads straight to the raw bucket via presigned PUT URLs
resource "aws_s3_bucket_cors_configuration" "raw" {
  bucket = aws_s3_bucket.raw.id
  cors_rule {
    allowed_methods = ["PUT", "GET", "HEAD"]
    allowed_origins = var.allowed_origins
    allowed_headers = ["*"]
    expose_headers  = ["ETag"]
    max_age_seconds = 3000
  }
}


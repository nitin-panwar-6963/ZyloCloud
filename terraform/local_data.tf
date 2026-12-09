data "aws_caller_identity" "current" {}

resource "random_id" "suffix" {
  byte_length = 4
}

locals {
  raw_bucket        = "${var.project_name}-raw-${random_id.suffix.hex}"
  compressed_bucket = "${var.project_name}-compressed-${random_id.suffix.hex}"
  tags              = { Project = var.project_name }
}


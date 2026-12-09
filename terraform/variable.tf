variable "zylocloud_vpc" {
  type        = string
  description = "Name tag for the VPC Terraform creates"
}

variable "vpc_subnet" {
  type        = string
  description = "Name tag for the subnet Terraform creates"
}

variable "zylocloud_ssh" {
  type        = string
  description = "SSH key pair name for the EC2 instance"
}

variable "zylocloud_sg" {
  type        = string
  description = "Name of the security group (must NOT start with sg-)"
}

variable "zylocloud_vm" {
  type        = string
  description = "Name of the EC2 instance"


}

variable "zylocloud_ami" {
  type        = string
  default     = ""
  description = "AMI ID. Leave empty to auto-use the latest Ubuntu 24.04 in the region"
}

variable "zylocloud_instance_type" {
  type        = string
  description = "Instance type for EC2"
}

variable "project_name" {
  type    = string
  default = "zylocloud"
}

variable "aws_region" {
  type    = string
  default = "ap-south-1"
}

# Supabase values are only needed by the Lambda. Set them via TF_VAR_* env vars (see .env.example)
variable "supabase_url" {
  type = string
}

variable "supabase_service_key" {
  type      = string
  sensitive = true
}

# Every URL the app is opened from. FIRST one is used as CORS_ORIGIN in backend.env, so put your real URL first
variable "allowed_origins" {
  type    = list(string)
  default = ["http://localhost:200"]
}

variable "lambda_memory_mb" {
  type    = number
  default = 1024
}


variable "supabase_publishable_key" {
  type = string
}

variable "max_file_mb" {
  type    = number
  default = 50
}

variable "env_dir" {
  type    = string
  default = "/etc/zylocloud"
}



variable "ssh_allowed_cidr" {
  type        = string
  default     = "0.0.0.0/0"
  description = "CIDR allowed to SSH (use your own IP, e.g. 1.2.3.4/32)"
}

variable "ssh_public_key_path" {
  type    = string
  default = "~/.ssh/id_ed25519.pub"
}

resource "aws_key_pair" "my_pair" {
  key_name   = var.zylocloud_ssh
  public_key = file(pathexpand(var.ssh_public_key_path))

  tags = {
    Description = "This key pair is created by Terraform"
  }
}

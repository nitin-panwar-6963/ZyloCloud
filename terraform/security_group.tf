resource "aws_security_group" "zylocloud_sg" {
  name        = var.zylocloud_sg
  description = "Security group for ZyloCloud EC2 instance"
  vpc_id      = aws_vpc.my_vpc.id

  # SSH
  ingress {
    protocol    = "tcp"
    cidr_blocks = [var.ssh_allowed_cidr]
    from_port   = 22
    to_port     = 22
    description = "Allow SSH login"
  }

  # HTTP
  ingress {
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    from_port   = 80
    to_port     = 80
    description = "Allow HTTP traffic"
  }

  # HTTPS
  ingress {
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
    from_port   = 443
    to_port     = 443
    description = "Allow HTTPS traffic"
  }

  # Outbound
  egress {
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
    from_port   = 0
    to_port     = 0
    description = "Allow all outbound traffic"
  }

  tags = {
    Name = var.zylocloud_sg
  }
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }
}

resource "aws_instance" "my_ec2" {
  ami           = var.zylocloud_ami != "" ? var.zylocloud_ami : data.aws_ami.ubuntu.id
  instance_type = var.zylocloud_instance_type

  key_name               = aws_key_pair.my_pair.key_name
  subnet_id              = aws_subnet.my_subnet.id
  vpc_security_group_ids = [aws_security_group.zylocloud_sg.id]


  metadata_options {
    http_tokens = "required"
  }

  root_block_device {
    volume_size           = 20
    volume_type           = "gp3"
    encrypted             = true
    delete_on_termination = true
  }

  tags = {
    Name = var.zylocloud_vm
  }

  depends_on = [aws_internet_gateway.my_gateway]
}

# Fixed public IP (does not change on stop/start)
resource "aws_eip" "my_eip" {
  instance   = aws_instance.my_ec2.id
  domain     = "vpc"
  depends_on = [aws_internet_gateway.my_gateway]
}

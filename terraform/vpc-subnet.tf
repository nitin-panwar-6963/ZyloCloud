# create a vpc 

resource "aws_vpc" "my_vpc" {
    cidr_block           = "10.0.0.0/16"
    enable_dns_hostnames = true
    enable_dns_support   = true

    tags = {
        Name = "${var.zylocloud_vpc}"
        Description = "this vpc is automated create dby terraform "
    }
 }

# create a subnet 

resource "aws_subnet" "my_subnet" {
    vpc_id                  = aws_vpc.my_vpc.id
    cidr_block              = "10.0.1.0/24"
    availability_zone       = "${var.aws_region}a"
    map_public_ip_on_launch = true
    
    tags = {
        Name = "${var.vpc_subnet}"
        Description = "subnet for vpc"
        
    }
 }


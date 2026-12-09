 # internet gateway

 resource "aws_internet_gateway" "my_gateway" {
    vpc_id = aws_vpc.my_vpc.id

    tags = {
        Description = "this is created by terrafomr"
    }
 }

 # route table for subnet

 resource "aws_route_table" "my_route" {
    vpc_id = aws_vpc.my_vpc.id
    route {
        cidr_block = "0.0.0.0/0"
        gateway_id = aws_internet_gateway.my_gateway.id
      }

 }

 # route assocation for the system

 resource "aws_route_table_association" "my_as" {
    subnet_id = aws_subnet.my_subnet.id
    route_table_id = aws_route_table.my_route.id
 }


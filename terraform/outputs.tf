output "raw_bucket" {
  value = aws_s3_bucket.raw.id
}

output "compressed_bucket" {
  value = aws_s3_bucket.compressed.id
}

output "lambda_function" {
  value = aws_lambda_function.compress.function_name
}

output "server_public_ip" {
  value = aws_eip.my_eip.public_ip
}

output "nip_io_domain" {
  value = "${aws_eip.my_eip.public_ip}.nip.io"
}

output "ssh_command" {
  value = "ssh -i ~/.ssh/id_ed25519 ubuntu@${aws_eip.my_eip.public_ip}"
}

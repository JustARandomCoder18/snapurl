output "instance_id" {
  description = "EC2 Instance ID"
  value       = aws_instance.snapurl_server.id
}

output "public_ip" {
  description = "Static public IP (Elastic IP) of the server"
  value       = aws_eip.snapurl_eip.public_ip
}

output "ssh_command" {
  description = "SSH command to connect to your server"
  value       = "ssh -i ~/.ssh/${var.key_pair_name}.pem ubuntu@${aws_eip.snapurl_eip.public_ip}"
}

output "app_url" {
  description = "Application URL"
  value       = "http://${aws_eip.snapurl_eip.public_ip}:3000"
}

output "s3_bucket_name" {
  description = "S3 bucket name for static assets"
  value       = aws_s3_bucket.snapurl_assets.bucket
}

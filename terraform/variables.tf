variable "aws_region" {
  description = "AWS region to deploy in"
  type        = string
  default     = "ap-south-1" # Mumbai — closest to Gwalior
}

variable "app_name" {
  description = "Application name — used for naming all resources"
  type        = string
  default     = "snapurl"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "production"
}

variable "instance_type" {
  description = "EC2 instance type"
  type        = string
  default     = "t3.micro" # Free tier eligible
}

variable "key_pair_name" {
  description = "Name of your existing EC2 key pair for SSH access"
  type        = string
  # Set this in terraform.tfvars — never hardcode
}

variable "ssh_allowed_cidr" {
  description = "Your IP address in CIDR format for SSH access e.g. 203.0.113.5/32"
  type        = string
  default     = "0.0.0.0/0" # Restrict this to your IP in production!
}

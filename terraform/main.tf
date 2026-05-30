# ── Provider ──────────────────────────────────────────────────────
terraform {
  required_version = ">= 1.3.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # Remote state — store tfstate in S3 so it's safe and shared
  # Uncomment after creating the S3 bucket manually first
  # backend "s3" {
  #   bucket         = "snapurl-terraform-state"
  #   key            = "snapurl/terraform.tfstate"
  #   region         = "ap-south-1"
  #   dynamodb_table = "snapurl-tf-lock"
  #   encrypt        = true
  # }
}

provider "aws" {
  region = var.aws_region
}

# ── Data Sources ───────────────────────────────────────────────────
# Get latest Ubuntu 22.04 LTS AMI automatically
data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"] # Canonical (Ubuntu)

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# ── Security Group ─────────────────────────────────────────────────
resource "aws_security_group" "snapurl_sg" {
  name        = "${var.app_name}-sg"
  description = "Security group for SnapURL application"

  # SSH — restrict to your IP in production
  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.ssh_allowed_cidr]
  }

  # HTTP
  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # HTTPS
  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # App port (for direct access / health checks)
  ingress {
    description = "App Port"
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  # Jenkins
  ingress {
    description = "Jenkins"
    from_port   = 8080
    to_port     = 8080
    protocol    = "tcp"
    cidr_blocks = [var.ssh_allowed_cidr]
  }

  # All outbound traffic
  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name        = "${var.app_name}-sg"
    Project     = var.app_name
    Environment = var.environment
  }
}

# ── EC2 Instance ───────────────────────────────────────────────────
resource "aws_instance" "snapurl_server" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = var.instance_type
  key_name               = var.key_pair_name
  vpc_security_group_ids = [aws_security_group.snapurl_sg.id]

  # Root volume — 20GB is enough for app + Docker + MongoDB
  root_block_device {
    volume_type           = "gp3"
    volume_size           = 20
    delete_on_termination = true
    encrypted             = true
  }

  # User data — runs on first boot to set up the server
  user_data = base64encode(templatefile("${path.module}/scripts/setup.sh", {
    app_name = var.app_name
  }))

  tags = {
    Name        = "${var.app_name}-server"
    Project     = var.app_name
    Environment = var.environment
  }
}

# ── Elastic IP ─────────────────────────────────────────────────────
# Gives a static public IP that survives instance restarts
resource "aws_eip" "snapurl_eip" {
  instance = aws_instance.snapurl_server.id
  domain   = "vpc"

  tags = {
    Name    = "${var.app_name}-eip"
    Project = var.app_name
  }
}

# ── S3 Bucket (for static assets / backups) ────────────────────────
resource "aws_s3_bucket" "snapurl_assets" {
  bucket        = "${var.app_name}-assets-${var.environment}"
  force_destroy = true

  tags = {
    Name        = "${var.app_name}-assets"
    Project     = var.app_name
    Environment = var.environment
  }
}

resource "aws_s3_bucket_versioning" "snapurl_assets_versioning" {
  bucket = aws_s3_bucket.snapurl_assets.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "snapurl_assets_enc" {
  bucket = aws_s3_bucket.snapurl_assets.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

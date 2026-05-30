#!/bin/bash
# EC2 User Data Script — runs once on first boot
# Installs: Docker, Docker Compose, Node.js, Nginx, PM2

set -e
APP_NAME="${app_name}"

echo "=============================="
echo " SnapURL Server Setup Starting"
echo "=============================="

# Update system
apt-get update -y
apt-get upgrade -y

# Install essentials
apt-get install -y curl wget git unzip nginx certbot python3-certbot-nginx

# ── Install Docker ─────────────────────────────────────────────────
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
usermod -aG docker ubuntu
systemctl enable docker
systemctl start docker

# ── Install Docker Compose ─────────────────────────────────────────
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
  -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# ── Install Node.js 18 ─────────────────────────────────────────────
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt-get install -y nodejs

# ── Install PM2 ────────────────────────────────────────────────────
npm install -g pm2
pm2 startup systemd -u ubuntu --hp /home/ubuntu

# ── Configure Nginx ────────────────────────────────────────────────
systemctl enable nginx
systemctl start nginx

# ── Create app directory ───────────────────────────────────────────
mkdir -p /home/ubuntu/$APP_NAME/logs
chown -R ubuntu:ubuntu /home/ubuntu/$APP_NAME

# ── Install Java for Jenkins (optional) ───────────────────────────
apt-get install -y openjdk-17-jdk

echo "=============================="
echo " Setup Complete!"
echo " Next: Deploy your app"
echo "=============================="

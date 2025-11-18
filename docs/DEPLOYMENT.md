# Deployment Guide

This guide covers deploying the WhatsApp Template Bot to various platforms and environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Deployment](#local-deployment)
3. [VPS Deployment (Ubuntu/Debian)](#vps-deployment-ubuntudebian)
4. [Docker Deployment](#docker-deployment)
5. [Docker Compose](#docker-compose)
6. [Cloud Platforms](#cloud-platforms)
7. [Process Management](#process-management)
8. [Reverse Proxy Setup](#reverse-proxy-setup)
9. [SSL/HTTPS Configuration](#sslhttps-configuration)
10. [Monitoring and Logging](#monitoring-and-logging)
11. [Backup and Recovery](#backup-and-recovery)
12. [Security Best Practices](#security-best-practices)

---

## Prerequisites

### System Requirements

- **OS**: Linux (Ubuntu 20.04+), macOS, or Windows with WSL2
- **Node.js**: v16.x or higher
- **RAM**: Minimum 1GB, Recommended 2GB+
- **Storage**: Minimum 2GB free space
- **Network**: Stable internet connection

### Required Software

```bash
# Node.js (using nvm)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 16
nvm use 16

# Git
sudo apt-get install git

# Build tools (for native dependencies)
sudo apt-get install build-essential
```

---

## Local Deployment

### Development Mode

```bash
# Clone repository
git clone https://github.com/Enochthedev/Whatsapp-template-bot.git
cd Whatsapp-template-bot

# Install dependencies
npm install

# Configure environment
cp .env.example .env
nano .env  # Edit configuration

# Run in development mode
npm run dev
```

### Production Build

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

---

## VPS Deployment (Ubuntu/Debian)

### Step 1: Server Setup

```bash
# Update system
sudo apt-get update
sudo apt-get upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install build tools
sudo apt-get install -y build-essential git

# Install Chrome dependencies (for Puppeteer)
sudo apt-get install -y \
  ca-certificates \
  fonts-liberation \
  libappindicator3-1 \
  libasound2 \
  libatk-bridge2.0-0 \
  libatk1.0-0 \
  libc6 \
  libcairo2 \
  libcups2 \
  libdbus-1-3 \
  libexpat1 \
  libfontconfig1 \
  libgbm1 \
  libgcc1 \
  libglib2.0-0 \
  libgtk-3-0 \
  libnspr4 \
  libnss3 \
  libpango-1.0-0 \
  libpangocairo-1.0-0 \
  libstdc++6 \
  libx11-6 \
  libx11-xcb1 \
  libxcb1 \
  libxcomposite1 \
  libxcursor1 \
  libxdamage1 \
  libxext6 \
  libxfixes3 \
  libxi6 \
  libxrandr2 \
  libxrender1 \
  libxss1 \
  libxtst6 \
  lsb-release \
  wget \
  xdg-utils
```

### Step 2: Create User and Deploy

```bash
# Create dedicated user
sudo adduser whatsappbot
sudo usermod -aG sudo whatsappbot
su - whatsappbot

# Clone and setup
cd ~
git clone https://github.com/Enochthedev/Whatsapp-template-bot.git
cd Whatsapp-template-bot

# Install dependencies
npm install --production

# Configure environment
cp .env.example .env
nano .env

# Build
npm run build
```

### Step 3: Create Systemd Service

Create service file:

```bash
sudo nano /etc/systemd/system/whatsappbot.service
```

Add content:

```ini
[Unit]
Description=WhatsApp Template Bot
After=network.target

[Service]
Type=simple
User=whatsappbot
WorkingDirectory=/home/whatsappbot/Whatsapp-template-bot
ExecStart=/usr/bin/node /home/whatsappbot/Whatsapp-template-bot/dist/index.js
Restart=on-failure
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=whatsappbot
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Start service:

```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable service
sudo systemctl enable whatsappbot

# Start service
sudo systemctl start whatsappbot

# Check status
sudo systemctl status whatsappbot

# View logs
sudo journalctl -u whatsappbot -f
```

---

## Docker Deployment

### Dockerfile

Create `Dockerfile` in project root:

```dockerfile
# Use Node.js LTS
FROM node:18-bullseye

# Install Chrome dependencies
RUN apt-get update && apt-get install -y \
    wget \
    gnupg \
    ca-certificates \
    fonts-liberation \
    libappindicator3-1 \
    libasound2 \
    libatk-bridge2.0-0 \
    libatk1.0-0 \
    libc6 \
    libcairo2 \
    libcups2 \
    libdbus-1-3 \
    libexpat1 \
    libfontconfig1 \
    libgbm1 \
    libgcc1 \
    libglib2.0-0 \
    libgtk-3-0 \
    libnspr4 \
    libnss3 \
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    libstdc++6 \
    libx11-6 \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxext6 \
    libxfixes3 \
    libxi6 \
    libxrandr2 \
    libxrender1 \
    libxss1 \
    libxtst6 \
    lsb-release \
    xdg-utils \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY src ./src

# Build TypeScript
RUN npm run build

# Create directories for persistent data
RUN mkdir -p /app/.wwebjs_auth /app/logs /app/templates

# Expose port (if webhook is used)
EXPOSE 3000

# Start bot
CMD ["node", "dist/index.js"]
```

### Build and Run

```bash
# Build image
docker build -t whatsapp-bot .

# Run container
docker run -d \
  --name whatsapp-bot \
  --restart unless-stopped \
  -v $(pwd)/.wwebjs_auth:/app/.wwebjs_auth \
  -v $(pwd)/logs:/app/logs \
  -v $(pwd)/templates:/app/templates \
  -v $(pwd)/.env:/app/.env \
  whatsapp-bot

# View logs
docker logs -f whatsapp-bot

# View QR code (first time)
docker logs whatsapp-bot

# Stop container
docker stop whatsapp-bot

# Remove container
docker rm whatsapp-bot
```

---

## Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  bot:
    build: .
    container_name: whatsapp-bot
    restart: unless-stopped
    volumes:
      - ./data/auth:/app/.wwebjs_auth
      - ./data/logs:/app/logs
      - ./templates:/app/templates
      - ./.env:/app/.env
    environment:
      - NODE_ENV=production
    ports:
      - "3000:3000"  # If webhook server is used
    networks:
      - bot-network

  # Optional: MongoDB
  mongodb:
    image: mongo:6
    container_name: whatsapp-mongodb
    restart: unless-stopped
    volumes:
      - mongodb_data:/data/db
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=changeme
    ports:
      - "27017:27017"
    networks:
      - bot-network

  # Optional: Redis for caching
  redis:
    image: redis:7-alpine
    container_name: whatsapp-redis
    restart: unless-stopped
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    networks:
      - bot-network

networks:
  bot-network:
    driver: bridge

volumes:
  mongodb_data:
  redis_data:
```

Usage:

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f bot

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build
```

---

## Cloud Platforms

### AWS EC2

```bash
# Launch Ubuntu 22.04 EC2 instance (t2.small or larger)
# Configure security group to allow SSH (22)

# Connect via SSH
ssh -i your-key.pem ubuntu@your-instance-ip

# Follow VPS deployment steps above
```

### DigitalOcean Droplet

```bash
# Create Ubuntu 22.04 Droplet ($12/month or higher)
# Add SSH key

# Connect
ssh root@your-droplet-ip

# Follow VPS deployment steps above
```

### Google Cloud Platform

```bash
# Create Compute Engine VM (e2-small or larger)
# Ubuntu 22.04 LTS

# Connect via gcloud
gcloud compute ssh your-instance-name

# Follow VPS deployment steps above
```

### Heroku

Create `Procfile`:

```
worker: node dist/index.js
```

Create `.buildpacks`:

```
https://github.com/heroku/heroku-buildpack-google-chrome
https://github.com/heroku/heroku-buildpack-nodejs
```

Deploy:

```bash
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Add buildpacks
heroku buildpacks:add heroku/nodejs
heroku buildpacks:add https://github.com/jontewks/puppeteer-heroku-buildpack

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set BOT_NAME="My Bot"
# ... other env vars

# Deploy
git push heroku main

# View logs
heroku logs --tail

# Scale worker
heroku ps:scale worker=1
```

---

## Process Management

### Using PM2

```bash
# Install PM2 globally
npm install -g pm2

# Start bot
pm2 start dist/index.js --name whatsapp-bot

# Save PM2 configuration
pm2 save

# Setup auto-start on reboot
pm2 startup

# Useful commands
pm2 list              # List all processes
pm2 logs whatsapp-bot # View logs
pm2 restart whatsapp-bot  # Restart
pm2 stop whatsapp-bot     # Stop
pm2 delete whatsapp-bot   # Remove
pm2 monit             # Monitor resources
```

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'whatsapp-bot',
    script: './dist/index.js',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production'
    },
    error_file: './logs/pm2-error.log',
    out_file: './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true
  }]
};
```

Usage:

```bash
pm2 start ecosystem.config.js
pm2 save
```

---

## Reverse Proxy Setup

### Nginx

Install:

```bash
sudo apt-get install nginx
```

Create config:

```bash
sudo nano /etc/nginx/sites-available/whatsapp-bot
```

Add:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable:

```bash
sudo ln -s /etc/nginx/sites-available/whatsapp-bot /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

---

## SSL/HTTPS Configuration

### Using Certbot (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Obtain certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo certbot renew --dry-run
```

---

## Monitoring and Logging

### Monitoring with PM2 Plus

```bash
# Link to PM2 Plus (formerly Keymetrics)
pm2 link your-secret-key your-public-key

# Monitor at https://app.pm2.io
```

### Custom Health Check Script

Create `scripts/health-check.sh`:

```bash
#!/bin/bash

HEALTH_ENDPOINT="http://localhost:3000/health"
TELEGRAM_BOT_TOKEN="your-telegram-token"
TELEGRAM_CHAT_ID="your-chat-id"

response=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_ENDPOINT)

if [ $response -ne 200 ]; then
    message="⚠️ WhatsApp Bot health check failed! Status: $response"
    curl -s -X POST "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/sendMessage" \
        -d "chat_id=$TELEGRAM_CHAT_ID" \
        -d "text=$message"
fi
```

Add to crontab:

```bash
# Run every 5 minutes
*/5 * * * * /path/to/scripts/health-check.sh
```

---

## Backup and Recovery

### Backup Script

Create `scripts/backup.sh`:

```bash
#!/bin/bash

BACKUP_DIR="/backup/whatsapp-bot"
DATE=$(date +%Y%m%d_%H%M%S)
APP_DIR="/home/whatsappbot/Whatsapp-template-bot"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup session data
tar -czf $BACKUP_DIR/session_$DATE.tar.gz $APP_DIR/.wwebjs_auth

# Backup templates
tar -czf $BACKUP_DIR/templates_$DATE.tar.gz $APP_DIR/templates

# Backup logs
tar -czf $BACKUP_DIR/logs_$DATE.tar.gz $APP_DIR/logs

# Remove backups older than 7 days
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete

echo "Backup completed: $DATE"
```

Schedule daily backups:

```bash
# Add to crontab
0 2 * * * /path/to/scripts/backup.sh
```

### Restore

```bash
# Restore session
tar -xzf session_20250101_020000.tar.gz -C /home/whatsappbot/Whatsapp-template-bot/

# Restart bot
sudo systemctl restart whatsappbot
```

---

## Security Best Practices

### 1. Firewall Configuration

```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP/HTTPS (if webhook is used)
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Check status
sudo ufw status
```

### 2. Environment Variables

```bash
# Never commit .env file
echo ".env" >> .gitignore

# Use strong, random values
SESSION_NAME=$(openssl rand -hex 16)
```

### 3. File Permissions

```bash
# Restrict .env file
chmod 600 .env

# Restrict session data
chmod 700 .wwebjs_auth
```

### 4. Regular Updates

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Update Node.js dependencies
npm audit
npm update

# Rebuild
npm run build
sudo systemctl restart whatsappbot
```

### 5. Rate Limiting

Implement rate limiting in your bot code (see Developer Guide).

---

## Troubleshooting

### Bot Won't Start

```bash
# Check logs
sudo journalctl -u whatsappbot -n 50

# Check if port is in use
sudo netstat -tulpn | grep 3000

# Check permissions
ls -la /home/whatsappbot/Whatsapp-template-bot
```

### QR Code Issues

```bash
# Delete session and restart
rm -rf .wwebjs_auth .wwebjs_cache
sudo systemctl restart whatsappbot

# View QR code
sudo journalctl -u whatsappbot -f
```

### Memory Issues

```bash
# Increase swap
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# Make permanent
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## Performance Optimization

### 1. Node.js Optimization

```javascript
// Add to index.ts
process.env.NODE_OPTIONS = '--max-old-space-size=2048';
```

### 2. Puppeteer Optimization

```typescript
// In whatsappClient.ts
puppeteer: {
  headless: true,
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--disable-accelerated-2d-canvas',
    '--disable-gpu',
    '--window-size=1920x1080',
    '--single-process',
    '--no-zygote'
  ]
}
```

---

## Monitoring Dashboard

Consider deploying a monitoring dashboard:

- **Grafana + Prometheus**: System metrics
- **PM2 Plus**: Application monitoring
- **ELK Stack**: Log aggregation and analysis
- **Uptime Robot**: External uptime monitoring

---

## Next Steps

1. Choose deployment platform
2. Follow setup steps
3. Configure monitoring
4. Set up backups
5. Implement security measures
6. Test thoroughly
7. Go live!

For more information, see:
- [Developer Guide](./DEVELOPER_GUIDE.md)
- [Architecture](./ARCHITECTURE.md)
- [Integrations](./INTEGRATIONS.md)

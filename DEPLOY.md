# TekTariq PM - Deployment Guide

---

## Option 1: Azure VM (Recommended for full control)

### Prerequisites
- Ubuntu 22.04+ VM with public IP (at least 2GB RAM, 2 vCPUs)
- SSH access
- Ports 80, 443, 3000, 4000, 5432 open in NSG

### 1. Initial Setup
```bash
ssh azureuser@<vm-ip>

# Install Docker & Compose
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER
newgrp docker

# Install Docker Compose
sudo apt-get install -y docker-compose-plugin
```

### 2. Clone & Deploy
```bash
git clone https://github.com/Moscow04/TekTariq-PM.git
cd TekTariq-PM

# Set secrets
echo "JWT_SECRET=$(openssl rand -hex 32)" >> .env
echo "DB_PASSWORD=$(openssl rand -hex 16)" >> .env

# Start everything
docker compose up -d --build

# Run database migrations & seed
docker compose exec api npx prisma db push
docker compose exec api npx tsx packages/db/src/seed.ts
```

### 3. Set up Nginx reverse proxy
```bash
sudo tee /etc/nginx/sites-available/tektariq > /dev/null << 'EOF'
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

sudo ln -s /etc/nginx/sites-available/tektariq /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl restart nginx

# Add SSL
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### 4. Useful commands
```bash
# View logs
docker compose logs -f api web

# Rebuild after changes
docker compose up -d --build api web

# Stop everything
docker compose down

# Backup database
docker compose exec db pg_dump -U tektariq tektariq_pm > backup.sql
```

---

## Option 2: Azure App Service (PaaS)

### Prerequisites
- Azure CLI installed
- Azure subscription

### Deploy
```bash
# Create resources
az group create --name tektariq-rg --location eastus

# PostgreSQL database (Basic tier ~$25/mo)
az postgres flexible-server create \
  --resource-group tektariq-rg \
  --name tektariq-db \
  --admin-user tektariq \
  --admin-password <your-password> \
  --sku-name Standard_B1ms \
  --tier Burstable \
  --public-access 0.0.0.0

# App Service (API)
az appservice plan create \
  --resource-group tektariq-rg \
  --name tektariq-plan \
  --sku B1 --is-linux

az webapp create \
  --resource-group tektariq-rg \
  --name tektariq-api \
  --plan tektariq-plan \
  --runtime "NODE:20-lts"

# Configure API
az webapp config appsettings set \
  --resource-group tektariq-rg \
  --name tektariq-api \
  --settings \
    DATABASE_URL="postgresql://tektariq:<password>@tektariq-db.postgres.database.azure.com:5432/tektariq_pm?sslmode=require" \
    JWT_SECRET="$(openssl rand -hex 32)" \
    FRONTEND_URL="https://tektariq-web.azurewebsites.net" \
    PORT=4000

# Deploy API
cd apps/api
zip -r deploy.zip . -x "node_modules/*" "dist/*"
az webapp deploy --resource-group tektariq-rg --name tektariq-api --src-path deploy.zip --type zip

# Static Web App (Frontend)
az staticwebapp create \
  --resource-group tektariq-rg \
  --name tektariq-web \
  --source https://github.com/Moscow04/TekTariq-PM \
  --location eastus \
  --branch main \
  --app-location "apps/web" \
  --output-location ".next"

# Or deploy frontend separately via Vercel for better performance
```

### Clean up
```bash
az group delete --name tektariq-rg --yes
```

---

## Local Development

```bash
# Start PostgreSQL & Redis
docker compose up -d db redis

# Install & build
pnpm install
pnpm db:generate
pnpm db:push
pnpm db:seed

# Start dev servers
pnpm dev
# API: http://localhost:4000
# Web: http://localhost:3000
```

## Default Login (after seed)

| Email | Password | Role |
|-------|----------|------|
| admin@tektariq.com | admin123 | SUPER_ADMIN |
| ceo@tektariq.com | admin123 | CEO |

## Architecture

```
tektariq-pm/
├── apps/
│   ├── web/          # Next.js frontend (port 3000)
│   ├── api/          # NestJS backend (port 4000)
│   └── worker/       # BullMQ background workers
├── packages/
│   ├── shared/       # Zod schemas, types, enums
│   ├── db/           # Prisma schema & client
│   ├── policy/       # CASL RBAC/ABAC rules
│   ├── config/       # Shared config presets
│   └── ui/           # Shared UI components
└── docker-compose.yml
```

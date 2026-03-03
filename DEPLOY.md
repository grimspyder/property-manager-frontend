# Property Manager Frontend - Deployment Guide

## Overview

This document covers the deployment setup for the Property Manager Frontend (React + Vite + TypeScript).

**Architecture:**
- Frontend: Vite preview server on port 3021
- Backend: Express on port 3000
- Reverse Proxy: Nginx on port 80

---

## Prerequisites

```bash
# Install dependencies
cd ~/.openclaw/workspace/property-manager-frontend
npm install
```

---

## Development

```bash
# Start dev server
npm run dev

# Run type checking
npm run typecheck

# Lint code
npm run lint
```

---

## Production Build

```bash
# Build for production
npm run build:prod

# Preview production build locally
npm run preview
```

---

## PM2 Deployment

### Start the frontend:
```bash
cd ~/.openclaw/workspace/property-manager-frontend
npm run pm2:start
```

### Manage:
```bash
# View logs
npm run pm2:logs

# Restart
npm run pm2:restart

# Stop
npm run pm2:stop
```

### Production deploy (build + restart):
```bash
npm run deploy
```

---

## Nginx Setup

### Install nginx:
```bash
sudo apt update
sudo apt install nginx
```

### Copy config:
```bash
sudo cp ~/.openclaw/workspace/property-manager-frontend/nginx.conf /etc/nginx/sites-available/property-manager
sudo ln -s /etc/nginx/sites-available/property-manager /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### Or include in main nginx.conf:
```bash
# Add to /etc/nginx/nginx.conf in http block:
include /home/grimspyder/.openclaw/workspace/property-manager-frontend/nginx.conf;
```

---

## PM2 Startup (Auto-restart on reboot)

```bash
# Save current PM2 state
pm2 save

# Generate startup script
pm2 startup
# Follow instructions to set up init script
```

---

## Directory Structure

```
property-manager-frontend/
├── dist/                    # Production build output
├── src/                     # Source code
│   ├── components/
│   ├── pages/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── ecosystem.config.js      # PM2 config
├── nginx.conf              # Nginx reverse proxy config
├── package.json            # Dependencies & scripts
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript config
├── .env.production         # Production env template
└── DEPLOY.md               # This file
```

---

## Troubleshooting

### Check PM2 status:
```bash
pm2 status
pm2 logs property-manager-frontend
```

### Check nginx:
```bash
sudo nginx -t
sudo systemctl status nginx
```

### Verify ports:
```bash
ss -ltnp | grep -E "3021|3000|80"
```

### Common issues:

1. **Port already in use:**
   ```bash
   # Find what's using the port
   lsof -i :3021
   # Kill if needed
   kill <PID>
   ```

2. **Build errors:**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **PM2 not starting:**
   ```bash
   # Check logs
   pm2 logs --err
   # Or manually run to see errors
   cd ~/.openclaw/workspace/property-manager-frontend
   npm run preview
   ```

---

## Quick Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build:prod` | Production build |
| `npm run preview` | Preview production build |
| `npm run deploy` | Build + PM2 restart |
| `pm2 status` | Check PM2 processes |
| `pm2 logs` | View PM2 logs |

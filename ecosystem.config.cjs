module.exports = {
  apps: [{
    name: 'property-manager-frontend',
    script: 'npm',
    args: 'run preview',
    interpreter: 'none',
    cwd: '/home/grimspyder/.openclaw/workspace/property-manager-frontend',
    instances: 2,
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '300M',
    env: {
      NODE_ENV: 'development',
      PORT: 3021
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3021
    },
    error_file: '/home/grimspyder/.pm2/logs/property-manager-frontend-error.log',
    out_file: '/home/grimspyder/.pm2/logs/property-manager-frontend-out.log',
    log_file: '/home/grimspyder/.pm2/logs/property-manager-frontend-combined.log',
    time: true,
    max_restarts: 10,
    min_uptime: '10s',
    listen_timeout: 8000,
    kill_timeout: 5000
  }]
};

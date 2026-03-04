module.exports = {
  apps: [{
    name: 'pm-frontend',
    script: 'npm',
    args: 'run dev -- --host',
    interpreter: 'none',
    cwd: '/home/grimspyder/property-manager-frontend',
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '300M',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production'
    },
    error_file: '/home/grimspyder/.pm2/logs/pm-frontend-error.log',
    out_file: '/home/grimspyder/.pm2/logs/pm-frontend-out.log',
    log_file: '/home/grimspyder/.pm2/logs/pm-frontend-combined.log',
    time: true,
    max_restarts: 10,
    min_uptime: '10s',
    listen_timeout: 8000,
    kill_timeout: 5000
  }]
};

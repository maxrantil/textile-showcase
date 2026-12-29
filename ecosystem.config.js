// ABOUTME: PM2 ecosystem configuration for production deployment on Vultr VPS
// Memory limits sized for the 2 GB VPS; error handling and logging

module.exports = {
  apps: [
    {
      name: 'idaromme-website',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -H 127.0.0.1', // loopback only: nginx proxies to 127.0.0.1:3001
      cwd: '/var/www/idaromme.dk',
      instances: 1, // Single instance - VPS has limited memory
      exec_mode: 'cluster', // Lets `pm2 reload` start the new process before stopping the old (Issue #565)

      // Environment variables
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        WARM_IMAGE_CACHE: 'true', // Make image sizes before visitors ask (src/instrumentation.ts)
        // NEXT_PUBLIC_* vars should be in .env.production.local on VPS
      },

      // Memory management (VPS has 2 GB total; nginx, PM2 and the OS need the rest)
      max_memory_restart: '800M', // Restart if resident memory exceeds 800MB
      node_args: '--max-old-space-size=1024', // Node heap limit: 1024MB

      // Auto-restart configuration
      autorestart: true,
      max_restarts: 10, // Max restarts in min_uptime window
      min_uptime: '10s', // Minimum uptime before restart count resets
      restart_delay: 4000, // Wait 4s before restart after crash

      // Logging: PM2's default paths (~/.pm2/logs/idaromme-website-*.log of the deploy user)
      // rotated by vps-infra's logrotate (/etc/logrotate.d/pm2-deploy); keep these paths
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,

      // Process management
      kill_timeout: 5000, // Wait 5s for graceful shutdown
      listen_timeout: 10000, // Wait 10s for app to be ready
      shutdown_with_message: false,

      // Health monitoring
      watch: false, // Don't watch files in production
      ignore_watch: ['node_modules', '.next', 'logs'],

      // Environment-specific settings
      env_production: {
        NODE_ENV: 'production',
      },
    },
  ],
}

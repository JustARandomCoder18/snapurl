// PM2 Ecosystem Config
// Usage:
//   Start:   pm2 start ecosystem.config.js
//   Reload:  pm2 reload snapurl
//   Stop:    pm2 stop snapurl
//   Logs:    pm2 logs snapurl
//   Monitor: pm2 monit

module.exports = {
  apps: [
    {
      name: 'snapurl',
      script: 'src/app.js',

      // ── Cluster mode — uses all available CPU cores ──────────────
      instances: 'max',       // or set a number like 2
      exec_mode: 'cluster',

      // ── Auto restart settings ────────────────────────────────────
      watch: false,           // don't watch files in production
      autorestart: true,
      restart_delay: 3000,    // wait 3s before restarting
      max_restarts: 10,       // stop restarting after 10 crashes

      // ── Memory limit — restart if app exceeds 500MB ──────────────
      max_memory_restart: '500M',

      // ── Environment variables ────────────────────────────────────
      env: {
        NODE_ENV: 'development',
        PORT: 3000,
        //MONGO_URI: 'mongodb://localhost:27017/urlshortener',
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3000,
        // MONGO_URI is read from system environment in production
        // Set it with: export MONGO_URI=<your-uri>
        // Or pass via: pm2 start ecosystem.config.js --env production
      },

      // ── Logging ──────────────────────────────────────────────────
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      error_file: './logs/pm2-error.log',
      out_file:   './logs/pm2-out.log',
      merge_logs: true,
    },
  ],
};

module.exports = {
  apps: [
    {
      name: "bot-telegram",
      script: "server/dist/index.js",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: "3001",
        TZ: "America/Argentina/Buenos_Aires",
      },
    },
  ],
};

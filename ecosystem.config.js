const path = require("path")

module.exports = {
  apps: [
    {
      name: "api-service",
      cwd: path.resolve(__dirname, "apps/api"), // Resolves to /home/deploy/finance-tracker/apps/api
      script: "./dist/index.js",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "400M",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
}

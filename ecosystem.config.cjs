module.exports = {
  apps: [
    {
      name: 'Sekolah Trading Leaderboard',
      port: '3001',
      exec_mode: 'fork',
      instances: '1',
      interpreter: 'bun',
      script: './.output/server/index.mjs',
      env: {
        "PORT": "3001",
        "HOST": "69.62.72.236"
      }
    }
  ]
}
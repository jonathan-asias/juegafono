import { spawnSync, spawn } from 'node:child_process'

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', shell: process.platform === 'win32' })
  if (r.status !== 0) process.exit(r.status ?? 1)
}

// 1) Build
run('npm', ['run', 'build'])

// 2) Preview server
const child = spawn(
  'npx',
  ['vite', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'],
  { stdio: 'inherit', shell: process.platform === 'win32' },
)

const shutdown = () => {
  child.kill('SIGTERM')
}
process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

child.on('exit', (code) => process.exit(code ?? 0))


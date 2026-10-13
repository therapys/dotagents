// Own the terminal after the worker exits: follow-up text must never reach a shell.
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'

const dir = process.argv[2]
const config = JSON.parse(fs.readFileSync(path.join(dir, 'launch.json'), 'utf8'))
const state = (data) => {
  const file = path.join(dir, 'state.json')
  fs.writeFileSync(`${file}.tmp`, JSON.stringify({ ...data, updatedAt: new Date().toISOString() }), { mode: 0o600 })
  fs.renameSync(`${file}.tmp`, file)
}
const env = { ...process.env }
// Claude rejects nested launches with this inherited marker. This is a separate TTY.
delete env.CLAUDECODE
const child = spawn(config.agent, config.args, { cwd: config.cwd, env, stdio: 'inherit' })
process.on('SIGINT', () => {}) // Terminal delivers Ctrl-C to the child too.
for (const signal of ['SIGTERM', 'SIGHUP']) process.on(signal, () => {
  child.kill(signal)
  setTimeout(() => { child.kill('SIGKILL'); process.exit(0) }, 1500)
})
child.on('spawn', () => state({ status: 'running', pid: child.pid }))
let finished = false
function finish(data) {
  if (finished) return
  finished = true
  state(data)
  console.log('\n[Worker exited. Pane retained for inspection; close it with agent_close.]')
  process.stdin.resume()
  setInterval(() => {}, 60_000)
}
child.on('error', (error) => finish({ status: 'failed', error: error.message }))
child.on('exit', (code, signal) => finish({ status: 'exited', code, signal }))

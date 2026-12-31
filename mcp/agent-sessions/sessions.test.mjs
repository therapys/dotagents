import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { Sessions, quote, validateMessage } from './sessions.mjs'
const exec = promisify(execFile)

test('shell quoting and terminal input validation', () => {
  assert.equal(quote("a'b"), "'a'\\''b'")
  assert.equal(validateMessage('hello\nworld\t!'), 'hello\nworld\t!')
  for (const input of ['', '\x1b[31m', '\0', 'x'.repeat(32001)]) assert.throws(() => validateMessage(input))
})

test('requires an explicit orchestrator tmux pane', async () => {
  await assert.rejects(new Sessions({ env: {} }).window(), /inside tmux/)
})

test('isolated tmux lifecycle with mock coding agent (no model calls)', async (t) => {
  try { await exec('tmux', ['-V']) } catch { t.skip('tmux not installed'); return }
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'agent-sessions-'))
  const socket = path.join(dir, 'tmux.sock')
  const bin = path.join(dir, 'bin')
  await fs.mkdir(bin)
  await fs.writeFile(path.join(bin, 'pi'), `#!${process.execPath}\nconst fs = require('node:fs');\nconst readline = require('node:readline');\nconst prompt = process.argv.at(-1);\nconst report = prompt.match(/write a concise report to (.*result.md),/)[1];\nfs.writeFileSync(report, 'mock result');\nconsole.log('MOCK READY');\nreadline.createInterface({input:process.stdin}).on('line', line => { console.log('RECEIVED:'+line); if(line === 'exit') process.exit(0) });\n`, { mode: 0o700 })
  const env = { ...process.env, PATH: `${bin}:${process.env.PATH}` }
  delete env.TMUX
  delete env.TMUX_PANE
  const tm = async (...args) => (await exec('tmux', ['-S', socket, ...args], { env })).stdout.trimEnd()
  t.after(async () => { await tm('kill-server').catch(() => {}); await fs.rm(dir, { recursive: true, force: true }) })
  await tm('new-session', '-d', '-s', 'test', '-x', '160', '-y', '50', 'sleep 120')
  const pane = await tm('display-message', '-p', '-t', 'test', '#{pane_id}')
  const s = new Sessions({ env: { ...env, TMUX: `${socket},1,0`, TMUX_PANE: pane }, tmux: tm, root: path.join(dir, 'state') })
  const r = await s.launch({ agent: 'pi', cwd: dir, message: "Test quote ' and $HOME; do not run shell commands" })
  const wait = async (predicate) => {
    for (let i = 0; i < 50; i++) {
      const info = await s.inspect(r.id)
      if (predicate(info)) return info
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    assert.fail(JSON.stringify(await s.inspect(r.id)))
  }
  assert.equal((await wait((i) => i.output.includes('MOCK READY'))).report, 'mock result')
  assert.equal((await s.list()).length, 1)
  await s.send(r.id, 'follow-up')
  await wait((i) => i.output.includes('RECEIVED:follow-up'))
  // A new MCP connection can recover the same session.
  const reconnect = new Sessions({ env: s.env, tmux: tm, root: s.root })
  assert.equal((await reconnect.list())[0].id, r.id)
  await s.send(r.id, 'exit')
  await wait((i) => i.status === 'exited')
  await assert.rejects(s.send(r.id, 'touch /tmp/should-not-exist'), /not running/)
  await tm('set-option', '-p', '-t', r.pane, '@dotagents_session', 'foreign')
  await assert.rejects(s.control(r.id, 'close'), /no longer belongs/)
  await tm('set-option', '-p', '-t', r.pane, '@dotagents_session', r.id)
  await s.control(r.id, 'close')
  assert.equal((await s.inspect(r.id)).paneAlive, false)
  await assert.rejects(s.launch({ agent: 'shell', cwd: dir, message: 'bad' }), /pi or claude/)
})

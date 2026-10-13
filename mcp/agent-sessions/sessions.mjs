import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const exec = promisify(execFile)
export const quote = (s) => `'${String(s).replaceAll("'", "'\\''")}'`
export function validateMessage(message) {
  if (typeof message !== 'string' || !message.trim() || message.length > 32000) throw new Error('message must contain 1–32000 characters')
  if (/[\x00-\x08\x0b-\x1f\x7f]/.test(message)) throw new Error('Terminal control characters are not allowed (tabs and newlines are OK)')
  return message
}

export class Sessions {
  constructor({ env = process.env, tmux, root } = {}) {
    this.env = env
    this.tmux = tmux || (async (...args) => (await exec('tmux', args, { env, maxBuffer: 1024 * 1024 })).stdout.trimEnd())
    this.root = root || path.join(os.homedir(), '.local', 'state', 'dotagents', 'agent-sessions')
    this.runner = fileURLToPath(new URL('./runner.mjs', import.meta.url))
    this.queues = new Map()
  }
  async window() {
    if (!this.env.TMUX || !this.env.TMUX_PANE) throw new Error('Start the orchestrator inside tmux; TMUX and TMUX_PANE must reach this MCP server')
    return this.tmux('display-message', '-p', '-t', this.env.TMUX_PANE, '#{window_id}')
  }
  async record(id) {
    if (!/^[0-9a-f-]{36}$/.test(id || '')) throw new Error('Invalid session id')
    const record = JSON.parse(await fs.readFile(path.join(this.root, id, 'session.json'), 'utf8'))
    if (record.window !== await this.window()) throw new Error('Session belongs to another tmux window')
    return record
  }
  async owned(record) {
    const token = await this.tmux('show-options', '-p', '-v', '-t', record.pane, '@dotagents_session')
    if (token !== record.id) throw new Error('Pane no longer belongs to this session')
  }
  async lock(id, fn) {
    const prior = this.queues.get(id) || Promise.resolve()
    const next = prior.catch(() => {}).then(fn)
    this.queues.set(id, next)
    try { return await next } finally { if (this.queues.get(id) === next) this.queues.delete(id) }
  }
  async launch({ agent, cwd, message, model }) {
    if (!['pi', 'claude'].includes(agent)) throw new Error('agent must be pi or claude')
    validateMessage(message)
    if (!path.isAbsolute(cwd || '') || !(await fs.stat(cwd)).isDirectory()) throw new Error('cwd must be an absolute directory')
    if (model !== undefined && (typeof model !== 'string' || !model || model.startsWith('-'))) throw new Error('Invalid model')
    const window = await this.window()
    const id = randomUUID(), dir = path.join(this.root, id)
    await fs.mkdir(dir, { recursive: true, mode: 0o700 })
    const resultPath = path.join(dir, 'result.md')
    const prompt = `${message}\n\nDelegated session ${id}. Work in ${cwd}. Do not launch other agents unless explicitly requested. When finished or blocked, write a concise report to ${resultPath}, including status, changes, verification and blockers. This report is advisory; do not claim unperformed verification.`
    const args = agent === 'pi' ? ['--session', path.join(dir, 'pi.jsonl')] : ['--session-id', id]
    if (model) args.push('--model', model)
    args.push('--', prompt)
    await fs.writeFile(path.join(dir, 'launch.json'), JSON.stringify({ agent, args, cwd }), { mode: 0o600 })
    const command = [process.execPath, this.runner, dir].map(quote).join(' ')
    let pane
    try {
      pane = (await this.tmux('split-window', '-d', '-h', '-P', '-F', '#{pane_id}', '-t', this.env.TMUX_PANE, '-c', cwd, command)).trim()
      await this.tmux('set-option', '-p', '-t', pane, '@dotagents_session', id)
      const record = { id, agent, cwd, window, pane, resultPath, createdAt: new Date().toISOString() }
      await fs.writeFile(path.join(dir, 'session.json'), JSON.stringify(record), { mode: 0o600 })
      return record
    } catch (error) {
      if (pane) await this.tmux('kill-pane', '-t', pane).catch(() => {})
      await fs.rm(dir, { recursive: true, force: true })
      throw error
    }
  }
  async inspect(id, lines = 120) {
    const record = await this.record(id)
    let state = { status: 'starting' }, output = '', paneAlive = false
    try { state = JSON.parse(await fs.readFile(path.join(this.root, id, 'state.json'), 'utf8')) } catch {}
    try {
      await this.owned(record)
      output = await this.tmux('capture-pane', '-p', '-t', record.pane, '-S', `-${Math.min(500, Math.max(1, lines))}`)
      paneAlive = true
    } catch {}
    let report = null
    try { report = (await fs.readFile(record.resultPath, 'utf8')).slice(-20000) } catch {}
    return { ...record, ...state, paneAlive, output: output.slice(-24000), report, note: 'Report is worker-authored, not proof of completion. Check output for approval prompts; running does not mean busy.' }
  }
  async list() {
    const window = await this.window()
    const entries = await fs.readdir(this.root).catch(() => [])
    const records = await Promise.all(entries.map(async (id) => {
      try { const r = JSON.parse(await fs.readFile(path.join(this.root, id, 'session.json'), 'utf8')); return r.window === window ? await this.inspect(id, 1) : null } catch { return null }
    }))
    return records.filter(Boolean).map(({ output, report, ...r }) => ({ ...r, hasReport: report !== null }))
  }
  async send(id, message) {
    validateMessage(message)
    return this.lock(id, async () => {
      const r = await this.record(id)
      await this.owned(r)
      const state = JSON.parse(await fs.readFile(path.join(this.root, id, 'state.json'), 'utf8'))
      if (state.status !== 'running') throw new Error('Agent is not running')
      const buffer = `dotagents-${randomUUID()}`
      const file = path.join(this.root, id, `${buffer}.txt`)
      await fs.writeFile(file, message, { mode: 0o600 })
      try {
        await this.tmux('load-buffer', '-b', buffer, file)
        await this.tmux('paste-buffer', '-p', '-d', '-b', buffer, '-t', r.pane)
        await this.tmux('send-keys', '-t', r.pane, 'Enter')
      } finally {
        await this.tmux('delete-buffer', '-b', buffer).catch(() => {})
        await fs.rm(file, { force: true })
      }
      return { id, sent: true, note: 'Sent to terminal input, not acknowledged by agent. Inspect to verify; do not send while an approval dialog is open. Existing report may describe an earlier turn.' }
    })
  }
  async control(id, action) {
    return this.lock(id, async () => {
      const r = await this.record(id)
      await this.owned(r)
      if (action === 'interrupt') await this.tmux('send-keys', '-t', r.pane, 'C-c')
      else if (action === 'close') await this.tmux('kill-pane', '-t', r.pane)
      else throw new Error('Invalid control action')
      return { id, action }
    })
  }
}

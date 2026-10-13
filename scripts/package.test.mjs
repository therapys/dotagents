import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
test('npm package excludes gitignored private files and installed dependencies', () => {
  const packed = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 })
  assert.equal(packed.status, 0, packed.stderr)
  const files = JSON.parse(packed.stdout)[0].files.map((file) => file.path)
  assert.ok(files.includes('mcp/agent-sessions/server.mjs'))
  assert.ok(files.includes('skills/frontend/SKILL.md'))
  assert.equal(files.filter((file) => file.split('/').includes('node_modules')).length, 0)
  const ignored = spawnSync('git', ['check-ignore', '--stdin'], { cwd, input: `${files.join('\n')}\n`, encoding: 'utf8' })
  assert.equal(ignored.status, 1, `Gitignored files in npm package:\n${ignored.stdout}\n${ignored.stderr}`)
})

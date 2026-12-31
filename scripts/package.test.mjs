import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
test('npm package excludes gitignored private files and installed dependencies', () => {
  const packed = spawnSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd, encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 })
  assert.equal(packed.status, 0, packed.stderr)
  const files = JSON.parse(packed.stdout)[0].files.map((file) => file.path)
  assert.ok(files.includes('mcp/agent-sessions/server.mjs'))
  assert.ok(files.includes('skills/design/frontend/SKILL.md'))
  assert.ok(files.includes('bin/skills.mjs'))
  assert.ok(!files.some(file => file.startsWith('.linked-skills/')))
  assert.equal(files.filter((file) => file.split('/').includes('node_modules')).length, 0)
  const ignored = spawnSync('git', ['check-ignore', '--stdin'], { cwd, input: `${files.join('\n')}\n`, encoding: 'utf8' })
  assert.equal(ignored.status, 1, `Gitignored files in npm package:\n${ignored.stdout}\n${ignored.stderr}`)
})

test('private, synced and legacy local fixtures do not enter the package', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dotagents-pack-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  fs.mkdirSync(path.join(dir, 'skills'))
  for (const file of ['package.json', '.gitignore', 'skills/.npmignore']) {
    fs.copyFileSync(path.join(cwd, file), path.join(dir, file))
  }
  execFileSync('git', ['init', '-q'], { cwd: dir })
  const ignored = ['private/local', 'synced/account/vendor', '.trash/old']
  for (const name of [...ignored, 'flat-local', 'design/public']) {
    const skill = path.join(dir, 'skills', name)
    fs.mkdirSync(skill, { recursive: true })
    fs.writeFileSync(path.join(skill, 'SKILL.md'), 'fixture')
    if (ignored.includes(name)) execFileSync('git', ['check-ignore', '-q', `skills/${name}/SKILL.md`], { cwd: dir })
  }
  const packed = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: dir })
  const skills = JSON.parse(packed)[0].files.map(file => file.path).filter(file => file.startsWith('skills/'))
  assert.deepEqual(skills, ['skills/design/public/SKILL.md'])
})

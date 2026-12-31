import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { buckets } from '../bin/skills.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const cli = path.join(root, 'bin/dotagents.mjs')

// Real CLI, disposable home, no network or dependency installation.
function fixture(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'dotagents-'))
  t.after(() => fs.rmSync(home, { recursive: true, force: true }))
  const repo = path.join(home, 'checkout')
  const claude = path.join(home, '.claude/skills')
  const pi = path.join(home, '.pi/agent/skills')
  for (const live of [claude, pi]) fs.mkdirSync(path.dirname(live), { recursive: true })
  const env = { ...process.env, HOME: home, GIT_CONFIG_GLOBAL: os.devNull }
  const run = (cmd, args, cwd = home) => execFileSync(cmd, args, { cwd, env, stdio: 'pipe', encoding: 'utf8' })
  const git = (cwd, ...args) => run('git', args, cwd)
  const agent = (...args) => run(process.execPath, [cli, ...args, '--dir', repo, '--skip-npm'])
  const skill = (dir, sub) => {
    const target = path.join(dir, 'skills', sub)
    fs.mkdirSync(target, { recursive: true })
    fs.writeFileSync(path.join(target, 'SKILL.md'), sub)
  }
  return { home, repo, claude, pi, git, agent, skill }
}

test('fresh install exposes flat names, honors opt-ins and restores backups', t => {
  const { home, repo, claude, pi, git, agent, skill } = fixture(t)
  git(home, 'init', '-q', repo)
  fs.mkdirSync(claude)
  fs.writeFileSync(path.join(claude, 'original'), 'kept')
  fs.symlinkSync('external', pi)
  for (const sub of ['engineering/fix', 'engineering/tdd', 'design/frontend', 'productivity/teach',
    'design/frontend/references/inner', 'private/local', 'synced/account/vendor', 'misc/rare',
    'in-progress/beta', 'deprecated/retired']) skill(repo, sub)
  agent('install')
  for (const dir of [claude, pi]) {
    assert.deepEqual(fs.readdirSync(dir).sort(), ['fix', 'frontend', 'local', 'synced', 'tdd', 'teach'])
    assert.equal(fs.readFileSync(`${dir}/synced/account/vendor/SKILL.md`, 'utf8'), 'synced/account/vendor')
    assert.equal(fs.readFileSync(`${dir}/fix/../tdd/SKILL.md`, 'utf8'), 'engineering/tdd')
    assert.equal(fs.readFileSync(`${dir}/frontend/references/inner/SKILL.md`, 'utf8'), 'design/frontend/references/inner')
  }
  agent('install', '--with-misc', '--with-in-progress')
  agent('install')
  assert.ok(fs.existsSync(`${pi}/rare/SKILL.md`) && fs.existsSync(`${claude}/beta/SKILL.md`))
  assert.ok(!fs.existsSync(`${pi}/retired`))
  agent('uninstall')
  assert.equal(fs.readFileSync(`${claude}/original`, 'utf8'), 'kept')
  assert.equal(fs.readlinkSync(pi), 'external')
})

test('fast-forward migrates only managed links, retaining optional and local skills', t => {
  const { home, repo, claude, pi, git, agent, skill } = fixture(t)
  const origin = path.join(home, 'origin')
  git(home, 'init', '-q', origin)
  function snapshot() {
    git(origin, 'add', 'skills')
    git(origin, '-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', 'commit', '-qm', 'test: snapshot skills')
  }
  skill(origin, 'rare')
  snapshot()
  git(home, 'clone', '-q', origin, repo)
  fs.symlinkSync(path.join(repo, 'skills'), claude)
  fs.mkdirSync(`${claude}.pre-dotagents`)
  fs.mkdirSync(pi)
  skill(repo, 'local-flat')
  skill(home, 'external')
  fs.symlinkSync(`${home}/skills/external`, `${repo}/skills/local-link`)
  skill(repo, 'synced/account/vendor')
  fs.mkdirSync(`${origin}/skills/misc`)
  fs.renameSync(`${origin}/skills/rare`, `${origin}/skills/misc/rare`)
  skill(origin, 'engineering/new')
  snapshot()
  agent('update')
  assert.ok(fs.lstatSync(pi).isDirectory())
  assert.equal(fs.readFileSync(`${claude}/rare/SKILL.md`, 'utf8'), 'rare')
  assert.ok(fs.existsSync(`${claude}/new/SKILL.md`))
  assert.ok(fs.existsSync(`${claude}/local-flat/SKILL.md`))
  assert.equal(fs.readFileSync(`${claude}/local-link/SKILL.md`, 'utf8'), 'external')
  assert.ok(fs.existsSync(`${claude}/synced/account/vendor/SKILL.md`))
  fs.mkdirSync(`${origin}/skills/deprecated`)
  fs.renameSync(`${origin}/skills/engineering/new`, `${origin}/skills/deprecated/new`)
  snapshot()
  agent('update')
  assert.ok(!fs.readdirSync(claude).includes('new'))
  assert.ok(fs.existsSync(`${claude}/rare/SKILL.md`))
  agent('uninstall')
  assert.ok(fs.lstatSync(claude).isDirectory())
  assert.ok(fs.existsSync(`${repo}/skills/local-flat/SKILL.md`))
})

test('collisions fail without overwriting existing skills or foreign links', t => {
  const { home, repo, git, agent, skill, pi } = fixture(t)
  git(home, 'init', '-q', repo)
  skill(repo, 'engineering/same')
  agent('install')
  skill(repo, 'private/same')
  assert.throws(() => agent('install'), /Duplicate skill same/)
  assert.equal(fs.readFileSync(`${pi}/same/SKILL.md`, 'utf8'), 'engineering/same')
  fs.renameSync(`${repo}/skills/private/same`, `${repo}/skills/private/other`)
  fs.symlinkSync('external', `${pi}/other`)
  assert.throws(() => agent('install'), /Refusing to overwrite/)
  assert.equal(fs.readlinkSync(`${pi}/other`), 'external')
})

test('single-agent pilot is opt-in and resolves its supporting files in both flat views', t => {
  const { home, repo, claude, pi, git, agent } = fixture(t)
  git(home, 'init', '-q', repo)
  const explicit = ['grill-with-docs', 'to-spec', 'to-tickets', 'implement']
  const pilot = [...explicit, 'domain-modeling']
  const sources = [...pilot.map(name => `in-progress/${name}`), 'productivity/grilling', 'engineering/tdd', 'engineering/interrogate']
  for (const source of sources) {
    fs.cpSync(path.join(root, 'skills', source), path.join(repo, 'skills', source), { recursive: true })
  }
  agent('install')
  for (const name of pilot) assert.ok(!fs.existsSync(path.join(pi, name)))
  agent('install', '--with-in-progress')
  for (const live of [claude, pi]) {
    for (const source of sources) {
      const name = path.basename(source)
      const file = fs.realpathSync(path.join(live, name, 'SKILL.md'))
      const text = fs.readFileSync(file, 'utf8')
      const frontmatter = text.split('---')[1]
      assert.equal(/^disable-model-invocation: true$/m.test(frontmatter), explicit.includes(name), name)
      // Links inside the Markdown templates resolve in the target project instead.
      const instructions = text.replace(/```[\s\S]*?```/g, '')
      for (const [, ref] of instructions.matchAll(/\]\(((?:\.\.\/|\.\/)?[\w./-]+\.md)\)/g)) {
        assert.ok(fs.existsSync(path.resolve(path.dirname(file), ref)), `${source}: ${ref}`)
      }
    }
    assert.ok(fs.existsSync(path.join(live, 'to-tickets/scripts/check-tickets.mjs')))
  }
})

test('all public skill links in indexes and sibling instructions resolve', () => {
  const indexes = ['README.md', ...buckets.map(bucket => `skills/${bucket}/README.md`)]
  for (const index of [...indexes, 'skills/engineering/fix/SKILL.md', 'skills/productivity/grill-me/SKILL.md']) {
    const file = path.join(root, index)
    const links = fs.readFileSync(file, 'utf8').matchAll(/[(`]([.\w/-]+\/SKILL\.md)[)`]/g)
    for (const [, target] of links) assert.ok(fs.existsSync(path.resolve(path.dirname(file), target)), `${index}: ${target}`)
  }
})

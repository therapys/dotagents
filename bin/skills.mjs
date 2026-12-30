import fs from 'node:fs'
import path from 'node:path'

export const promoted = ['engineering', 'design', 'productivity']
const optional = ['misc', 'in-progress']
export const buckets = [...promoted, ...optional, 'deprecated']
export const liveSkills = '.linked-skills'

// Stop at the skill directory. Bundled references may have SKILL.md files too.
function folders(dir, includeLinks = false) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => !e.name.startsWith('.') && e.name !== 'node_modules')
    .filter(e => e.isDirectory() || (includeLinks && e.isSymbolicLink()))
    .map(e => e.name).sort()
}

export function inventory(repo, { local = false } = {}) {
  const root = path.join(repo, 'skills')
  const entries = []
  const groups = local ? [...buckets, 'private'] : buckets
  for (const bucket of groups) {
    for (const name of folders(path.join(root, bucket), bucket === 'private')) {
      entries.push({ bucket, name, dir: path.join(root, bucket, name) })
    }
  }
  // Before buckets, untracked and ignored personal skills lived next to public ones.
  // Keep them usable in place; never move them or traverse synced account data.
  if (local) {
    for (const name of folders(root, true)) {
      if (groups.includes(name) || name === 'synced') continue
      const dir = path.join(root, name)
      if (fs.existsSync(path.join(dir, 'SKILL.md'))) entries.push({ bucket: '', name, dir })
    }
  }
  return entries
}

export function checkNames(entries) {
  const names = new Map()
  for (const { name, dir } of entries) {
    const key = name.toLowerCase()
    if (key === 'synced') throw new Error('The skill name synced is reserved for account data')
    if (names.has(key)) throw new Error(`Duplicate skill ${name}: ${names.get(key)} and ${dir}`)
    names.set(key, dir)
  }
}

// Both tools link to one flat view. Only our own relative symlinks are replaceable.
export function syncSkills(repo, { legacy, flags }) {
  const root = path.join(repo, 'skills')
  const view = path.join(repo, liveSkills)
  if (!fs.statSync(root).isDirectory()) throw new Error(`Missing skills directory: ${root}`)
  const entries = inventory(repo, { local: true })
  checkNames(entries)
  fs.mkdirSync(view, { recursive: true })
  if (!fs.lstatSync(view).isDirectory()) throw new Error(`Expected a real directory at ${view}`)

  const enabled = new Set([...promoted, 'private', ''])
  for (const bucket of optional) {
    const marker = path.join(view, `.with-${bucket}`)
    if (flags.includes(`--with-${bucket}`) || fs.existsSync(marker) || (legacy && bucket === 'misc')) {
      enabled.add(bucket)
    }
  }
  const desired = new Map([['synced', '../skills/synced']])
  for (const { bucket, name, dir } of entries) {
    if (!enabled.has(bucket)) continue
    if (!fs.existsSync(path.join(dir, 'SKILL.md'))) throw new Error(`Missing SKILL.md in ${dir}`)
    desired.set(name, path.relative(view, dir))
  }

  const stale = []
  for (const entry of fs.readdirSync(view, { withFileTypes: true })) {
    const file = path.join(view, entry.name)
    const target = entry.isSymbolicLink() && fs.readlinkSync(file)
    if (target === desired.get(entry.name)) {
      desired.delete(entry.name)
      continue
    }
    const managed = target === `../skills/${entry.name}` ||
      [...buckets, 'private'].some(b => target === `../skills/${b}/${entry.name}`)
    if (managed) stale.push(file)
    else if (desired.has(entry.name)) throw new Error(`Refusing to overwrite ${file}`)
  }

  fs.mkdirSync(path.join(root, 'synced'), { recursive: true })
  for (const file of stale) fs.unlinkSync(file)
  for (const [name, target] of desired) fs.symlinkSync(target, path.join(view, name))
  for (const bucket of optional) {
    const marker = path.join(view, `.with-${bucket}`)
    if (enabled.has(bucket) && !fs.existsSync(marker)) fs.writeFileSync(marker, '', { flag: 'wx' })
  }
}

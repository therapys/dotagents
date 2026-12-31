#!/usr/bin/env node
// Check the local Markdown contract. Never execute commands in a spec or ticket.
import fs from 'node:fs'
import path from 'node:path'

function requireThat(condition, message) {
  if (!condition) throw new Error(message)
}

function read(file) {
  requireThat(fs.lstatSync(file).isFile(), `Expected a regular file: ${file}`)
  return fs.readFileSync(file, 'utf8').split(/\r?\n/).map(line => line.trim())
}

function parseTicket(file, id, criteria) {
  const lines = read(file)
  const check = (condition, message) => requireThat(condition, `${id}: ${message}`)
  function field(key) {
    const matches = lines.filter(line => line.startsWith(`${key}:`))
    const value = matches[0]?.slice(key.length + 1).trim()
    check(matches.length === 1 && value, `expected one nonempty ${key}: line`)
    return value
  }
  check(lines[0].startsWith(`# ${id}: `), 'title must match filename ID')
  const status = field('Status')
  check(['open', 'done'].includes(status), 'expected open or done')
  field('Verify')
  const boxes = lines.filter(line => /^- \[[ xX]\] .+/.test(line))
  check(boxes.length, 'missing acceptance checklist')
  if (status === 'done') {
    field('Evidence')
    check(!boxes.some(line => line.startsWith('- [ ]')), 'unchecked acceptance criteria')
  }
  const covers = field('Covers').split(/,\s*/)
  for (const ac of covers) check(criteria.has(ac), `unknown criterion ${ac}`)
  const raw = field('Blocked by')
  const blockers = raw === 'none' ? [] : raw.split(/,\s*/)
  check(new Set(blockers).size === blockers.length, 'duplicate blocker')
  // Every edge must point backwards, so self-dependencies and cycles are impossible.
  for (const other of blockers) check(/^\d{2}$/.test(other) && other < id, `blocker ${other} must precede ${id}`)
  return { status, covers, blockers }
}

function checkPlan(input) {
  const target = path.resolve(input)
  const single = !fs.lstatSync(target).isDirectory()
  const issues = single ? path.dirname(target) : path.join(target, 'issues')
  requireThat(path.basename(issues) === 'issues' && fs.lstatSync(issues).isDirectory(), 'Expected a real issues/ directory')
  const spec = read(path.join(path.dirname(issues), 'spec.md'))
  const criteria = new Set()
  for (const line of spec.filter(line => /^- AC\d/.test(line))) {
    const ac = line.match(/^- (AC[1-9]\d*): .+/)?.[1]
    requireThat(ac && !criteria.has(ac), `Malformed or duplicate criterion: ${line}`)
    criteria.add(ac)
  }
  requireThat(criteria.size, 'No acceptance criteria in spec.md')

  const files = new Map()
  for (const name of fs.readdirSync(issues).sort()) {
    if (!name.endsWith('.md')) continue
    const id = name.match(/^(\d{2})-[a-z0-9]+(?:-[a-z0-9]+)*\.md$/)?.[1]
    requireThat(id && id !== '00', `Invalid ticket filename: ${name}`)
    requireThat(!files.has(id), `Duplicate ticket ${id}`)
    files.set(id, path.join(issues, name))
  }
  const tickets = new Map()
  function load(id) {
    requireThat(files.has(id), `Missing ticket ${id}`)
    if (tickets.has(id)) return tickets.get(id)
    const ticket = parseTicket(files.get(id), id, criteria)
    ticket.waiting = ticket.blockers.filter(other => load(other).status !== 'done')
    requireThat(ticket.status !== 'done' || !ticket.waiting.length, `${id}: done with unfinished blockers`)
    tickets.set(id, ticket)
    return ticket
  }
  if (single) {
    const id = path.basename(target).slice(0, 2)
    requireThat(files.get(id) === target, `Not a ticket: ${input}`)
    const ticket = load(id)
    requireThat(ticket.status === 'open', `${id}: already done`)
    requireThat(!ticket.waiting.length, `${id}: blocked by ${ticket.waiting.join(', ')}`)
    return `${id}: ready`
  }
  const uncovered = new Set(criteria)
  const report = []
  for (const id of files.keys()) {
    const { covers, status, waiting } = load(id)
    for (const ac of covers) uncovered.delete(ac)
    report.push(`${id}: ${status === 'done' ? 'done' : waiting.length ? `blocked by ${waiting.join(', ')}` : 'ready'}`)
  }
  requireThat(!uncovered.size, `Uncovered criteria: ${[...uncovered].join(', ')}`)
  return report.join('\n')
}

try {
  requireThat(process.argv.length === 3, 'Usage: node check-tickets.mjs <feature-directory | issues/NN-slug.md>')
  console.log(checkPlan(process.argv[2]))
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}

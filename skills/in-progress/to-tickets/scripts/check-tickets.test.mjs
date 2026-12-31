import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const checker = fileURLToPath(new URL('./check-tickets.mjs', import.meta.url))

function plan(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'local plan-'))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  fs.mkdirSync(path.join(dir, 'issues'))
  fs.writeFileSync(path.join(dir, 'spec.md'), '# Waiting jobs\n- AC1: Show waiting jobs.\n- AC2: Filter by project.\n')
  function ticket(id, covers, blockers = 'none', status = 'open', evidence = '') {
    const file = path.join(dir, 'issues', `${id}-filter.md`)
    fs.writeFileSync(file, `# ${id}: Filter\nStatus: ${status}\nBlocked by: ${blockers}\nCovers: ${covers}\nVerify: Check the result.\n- [${status === 'done' ? 'x' : ' '}] Check output\n${evidence}\n`)
    return file
  }
  function check(target = dir) {
    const result = spawnSync(process.execPath, [checker, target], { encoding: 'utf8' })
    if (result.status !== 0) throw new Error(result.stderr.trim())
    return result.stdout.trim()
  }
  return { dir, ticket, check }
}

test('a single ready ticket works with only its parent spec, even before full coverage', t => {
  const { ticket, check } = plan(t)
  const first = ticket('01', 'AC1')
  assert.equal(check(first), '01: ready')
  assert.throws(() => check(), /Uncovered criteria: AC2/)
  const next = ticket('02', 'AC2', '01')
  assert.equal(check(), '01: ready\n02: blocked by 01')
  assert.throws(() => check(next), /blocked by 01/)
  ticket('01', 'AC1', 'none', 'done')
  assert.throws(() => check(next), /Evidence/)
  ticket('01', 'AC1', 'none', 'done', 'Evidence: jobs test passed')
  assert.equal(check(next), '02: ready')
  assert.throws(() => check(first), /already done/)
})

test('reject missing, duplicate, self and forward dependencies, including cycles', t => {
  const { ticket, check } = plan(t)
  ticket('02', 'AC2', '01')
  assert.throws(() => check(), /Missing ticket 01/)
  ticket('01', 'AC1', '02')
  assert.throws(() => check(), /must precede/)
  ticket('01', 'AC1', '01')
  assert.throws(() => check(), /must precede/)
  ticket('01', 'AC1')
  ticket('02', 'AC2', '01, 01')
  assert.throws(() => check(), /duplicate blocker/)
})

test('reject closure with unfinished prerequisites or unchecked acceptance items', t => {
  const { ticket, check } = plan(t)
  const first = ticket('01', 'AC1')
  ticket('02', 'AC2', '01', 'done', 'Evidence: test')
  const next = ticket('03', 'AC2', '02')
  assert.throws(() => check(next), /unfinished blockers/)
  ticket('01', 'AC1', 'none', 'done', 'Evidence: test')
  fs.appendFileSync(first, '- [ ] Manual check\n')
  assert.throws(() => check(), /unchecked/)
})

test('refuse duplicate IDs, unknown criteria and ambiguous fields', t => {
  const { dir, ticket, check } = plan(t)
  const first = ticket('01', 'AC1, AC3')
  assert.throws(() => check(), /unknown criterion AC3/)
  ticket('01', 'AC1, AC2')
  assert.equal(check(), '01: ready')
  fs.appendFileSync(first, 'Status: done\n')
  assert.throws(() => check(), /one nonempty Status/)
  fs.copyFileSync(first, path.join(dir, 'issues/01-duplicate.md'))
  assert.throws(() => check(first), /Duplicate ticket 01/)
})

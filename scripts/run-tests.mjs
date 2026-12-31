// Older Node test discovery follows symlinks, running skill tests twice and
// walking synced account data. Only run source tests that aren't ignored.
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', '*.test.mjs'], { encoding: 'utf8' })
const tests = files.split('\0').filter(file => file && existsSync(file)).map(file => `./${file}`).sort()
if (!tests.length) throw new Error('No *.test.mjs files found')
const result = spawnSync(process.execPath, ['--test', ...tests], { stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1

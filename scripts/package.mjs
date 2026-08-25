import { createHash } from 'node:crypto'
import { mkdir, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { spawnSync } from 'node:child_process'

const root = process.cwd()
const manifest = JSON.parse(await readFile(path.join(root, 'dist', 'manifest.json'), 'utf8'))
const releaseDirectory = path.join(root, 'release')
const output = path.join(releaseDirectory, `eclipser-${manifest.version}.zip`)

await mkdir(releaseDirectory, { recursive: true })
await rm(output, { force: true })

const result = spawnSync('/usr/bin/zip', ['-q', '-r', output, '.', '-x', '*.DS_Store'], {
  cwd: path.join(root, 'dist'),
  encoding: 'utf8',
})

if (result.status !== 0) {
  throw new Error(result.stderr || `zip exited with status ${result.status}`)
}

const archiveCheck = spawnSync('/usr/bin/unzip', ['-t', output], { encoding: 'utf8' })
if (archiveCheck.status !== 0) {
  throw new Error(archiveCheck.stderr || `unzip exited with status ${archiveCheck.status}`)
}

const checksum = createHash('sha256').update(await readFile(output)).digest('hex')
console.log(`${output}\nSHA-256: ${checksum}`)

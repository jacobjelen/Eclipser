import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

const root = process.cwd()
const packagePath = path.join(root, 'package.json')
const lockPath = path.join(root, 'package-lock.json')
const manifestPath = path.join(root, 'public', 'manifest.json')

const packageJson = JSON.parse(await readFile(packagePath, 'utf8'))
const lockJson = JSON.parse(await readFile(lockPath, 'utf8'))
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))

function parseVersion(value) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(value))
  if (!match) throw new Error(`Expected a three-part numeric version, received ${value}.`)
  return match.slice(1).map(Number)
}

function nextPatch(value) {
  const [major, minor, patch] = parseVersion(value)
  return `${major}.${minor}.${patch + 1}`
}

const requested = process.argv[2]
if (requested === '--next') {
  console.log(nextPatch(packageJson.version))
  process.exit(0)
}

if (!requested) {
  throw new Error('Pass --next to preview or an explicit target version such as 2.1.1.')
}

parseVersion(requested)
const current = packageJson.version
if (requested !== current && requested !== nextPatch(current)) {
  throw new Error(`Target ${requested} must equal the current version or its next patch (${nextPatch(current)}).`)
}

packageJson.version = requested
lockJson.version = requested
lockJson.packages[''].version = requested
manifest.version = requested

const serialize = (value) => `${JSON.stringify(value, null, 2)}\n`
await Promise.all([
  writeFile(packagePath, serialize(packageJson)),
  writeFile(lockPath, serialize(lockJson)),
  writeFile(manifestPath, serialize(manifest)),
])

console.log(`Eclipser version synchronized at ${requested}.`)

import { access, readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { build as esbuild } from 'esbuild'
import { build as viteBuild } from 'vite'
import { ACTION_ICON_PATHS } from '../src/extension/constants.js'

const root = process.cwd()
const dist = path.join(root, 'dist')

await viteBuild()

for (const name of ['background', 'content']) {
  await esbuild({
    bundle: true,
    entryPoints: [path.join(root, 'src', 'extension', `${name}.js`)],
    format: 'iife',
    legalComments: 'none',
    minify: false,
    outfile: path.join(dist, 'extension', `${name}.js`),
    platform: 'browser',
    sourcemap: false,
    target: ['chrome102'],
  })
}

const manifest = JSON.parse(await readFile(path.join(dist, 'manifest.json'), 'utf8'))
const packageJson = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))

if (manifest.version !== packageJson.version) {
  throw new Error(`Manifest version ${manifest.version} does not match package version ${packageJson.version}.`)
}

const actionIcons = typeof manifest.action.default_icon === 'string'
  ? [manifest.action.default_icon]
  : Object.values(manifest.action.default_icon)

for (const relativePath of [
  manifest.background.service_worker,
  manifest.action.default_popup,
  ...Object.values(manifest.icons),
  ...actionIcons,
  ...Object.values(ACTION_ICON_PATHS.paused),
  ...manifest.content_scripts.flatMap((script) => [...(script.js ?? []), ...(script.css ?? [])]),
]) {
  await access(path.join(dist, relativePath))
}

async function validatePng(relativePath, expectedSize) {
  const bytes = await readFile(path.join(dist, relativePath))
  const signature = bytes.subarray(0, 8).toString('hex')
  const width = bytes.readUInt32BE(16)
  const height = bytes.readUInt32BE(20)
  if (signature !== '89504e470d0a1a0a' || width !== expectedSize || height !== expectedSize) {
    throw new Error(`${relativePath} must be an exact ${expectedSize}x${expectedSize} PNG.`)
  }
}

for (const [size, relativePath] of Object.entries(ACTION_ICON_PATHS.active)) {
  await validatePng(relativePath, Number(size))
}
for (const [size, relativePath] of Object.entries(ACTION_ICON_PATHS.paused)) {
  await validatePng(relativePath, Number(size))
}

async function findFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  return (await Promise.all(entries.map((entry) => {
    const absolute = path.join(directory, entry.name)
    return entry.isDirectory() ? findFiles(absolute) : [absolute]
  }))).flat()
}

const sourceMaps = (await findFiles(dist)).filter((file) => file.endsWith('.map'))
if (sourceMaps.length > 0) throw new Error(`Production package contains source maps: ${sourceMaps.join(', ')}`)

console.log(`Built Eclipser ${manifest.version} in ${dist}`)

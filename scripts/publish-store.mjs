// Upload a release ZIP to the existing Chrome Web Store item and submit it for review.
// Chrome Web Store API v2. Env: CWS_CLIENT_ID, CWS_CLIENT_SECRET, CWS_REFRESH_TOKEN,
// CWS_PUBLISHER_ID, optional CWS_ITEM_ID. Usage: node scripts/publish-store.mjs [zip] [--status-only]
import { readFile } from 'node:fs/promises'

const env = (name, fallback) => {
  const value = process.env[name] ?? fallback
  if (!value) throw new Error(`Missing ${name}`)
  return value
}
const pkg = JSON.parse(await readFile('package.json', 'utf8'))
const zipPath = process.argv.find((arg) => arg.endsWith('.zip')) ?? `release/eclipser-${pkg.version}.zip`
const statusOnly = process.argv.includes('--status-only')
const itemId = env('CWS_ITEM_ID', 'kohioonehhfdggidjcpifjagdcjlkkfb')
const base = `https://chromewebstore.googleapis.com`
const itemPath = `publishers/${env('CWS_PUBLISHER_ID')}/items/${itemId}`

async function accessToken() {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: env('CWS_CLIENT_ID'),
      client_secret: env('CWS_CLIENT_SECRET'),
      refresh_token: env('CWS_REFRESH_TOKEN'),
      grant_type: 'refresh_token',
    }),
  })
  const body = await response.json()
  if (!response.ok) throw new Error(`Token request failed: ${response.status} ${body.error ?? ''}`)
  return body.access_token
}

async function call(token, method, url, body) {
  const response = await fetch(url, { method, headers: { Authorization: `Bearer ${token}` }, body })
  const text = await response.text()
  if (!response.ok) throw new Error(`${method} ${url.replace(base, '')} → ${response.status}: ${text}`)
  return text ? JSON.parse(text) : {}
}

const token = await accessToken()
const status = () => call(token, 'GET', `${base}/v2/${itemPath}:fetchStatus`)

if (statusOnly) {
  console.log(JSON.stringify(await status(), null, 2))
  process.exit(0)
}

const zip = await readFile(zipPath)
console.log(`Uploading ${zipPath} (${zip.length} bytes)`)
let upload = await call(token, 'POST', `${base}/upload/v2/${itemPath}:upload`, zip)
for (let i = 0; upload.uploadState === 'IN_PROGRESS' && i < 30; i++) {
  await new Promise((resolve) => setTimeout(resolve, 5_000))
  upload = await status()
}
console.log('Upload:', JSON.stringify(upload))
if (upload.uploadState && !['SUCCEEDED', 'SUCCESS'].includes(upload.uploadState)) {
  throw new Error(`Upload did not succeed: ${upload.uploadState}`)
}

const published = await call(token, 'POST', `${base}/v2/${itemPath}:publish`)
console.log('Publish:', JSON.stringify(published))
console.log('Status:', JSON.stringify(await status()))

// Fails when a built page links to a missing page, file or heading on this site.
import { existsSync, globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const origin = 'https://www.priyanshujha.com'
const pages = globSync('dist/**/*.html')
const broken = []

for (const page of pages) {
  const html = readFileSync(page, 'utf8')
  const base = new URL(page.replace(/^dist/, '').replace(/index\.html$/, ''), origin)
  for (const [, name, value] of html.matchAll(/(href|src|content)="([^"]+)"/g)) {
    const internal = value.startsWith(origin) || (name !== 'content' && /^[/#]/.test(value))
    if (!internal) continue
    const url = new URL(value.replaceAll('&amp;', '&'), base)
    const file = join('dist', url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname)
    if (!existsSync(file)) broken.push(`${page}: ${value}`)
    else if (url.hash && !readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) {
      broken.push(`${page}: ${value} (no such heading)`)
    }
  }
}

if (!pages.length || broken.length) {
  console.error(broken.join('\n') || 'Run npm run build first.')
  process.exit(1)
}
console.log(`Internal links resolve on ${pages.length} pages.`)

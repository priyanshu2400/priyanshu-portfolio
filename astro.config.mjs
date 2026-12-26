import mdx from '@astrojs/mdx'
import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://www.priyanshujha.com',
  trailingSlash: 'always',
  integrations: [mdx()],
  markdown: { shikiConfig: { theme: 'material-theme-palenight', langAlias: { promql: 'plaintext' } } },
})

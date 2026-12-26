import type { APIContext } from 'astro'
import { getPosts } from '../lib/posts'

export async function GET({ site }: APIContext) {
  const posts = await getPosts()
  const pages = [
    { path: '/' },
    { path: '/work/obx/' },
    { path: '/work/tagmoth/' },
    { path: '/blog/' },
    ...posts.map((post) => ({ path: '/blog/' + post.id + '/', date: post.data.updated ?? post.data.date })),
  ]
  const urls = pages.map(({ path, date }: { path: string; date?: Date }) => {
    const modified = date ? '<lastmod>' + date.toISOString().slice(0, 10) + '</lastmod>' : ''
    return '<url><loc>' + new URL(path, site).href + '</loc>' + modified + '</url>'
  })
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>',
    { headers: { 'Content-Type': 'application/xml' } },
  )
}

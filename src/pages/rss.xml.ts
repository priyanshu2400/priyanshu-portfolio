import rss from '@astrojs/rss'
import type { APIContext } from 'astro'
import { site } from '../config'
import { getPosts } from '../lib/posts'

export async function GET(context: APIContext) {
  const posts = await getPosts()
  return rss({
    title: site.name + ', engineering notes',
    description: 'Notes from building production systems.',
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: '/blog/' + post.id + '/',
    })),
  })
}

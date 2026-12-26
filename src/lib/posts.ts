import { getCollection, type CollectionEntry } from 'astro:content'

export type Post = CollectionEntry<'blog'>

export async function getPosts() {
  const posts = await getCollection('blog')
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
}

export const readingTime = (post: Post) =>
  `${Math.max(1, Math.round((post.body ?? '').split(/\s+/).length / 200))} min read`

export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type { APIContext } from 'astro'
import satori from 'satori'
import sharp from 'sharp'
import { site } from '../../config'
import { getPosts } from '../../lib/posts'
import { city, cityBox, furnish, nightBox, nightObservatory } from '../../lib/city'

const scenes = {
  city: { ground: '#a5dfda', ink: '#17264d', viewBox: cityBox, drawing: city({ links: false }) },
  night: { ground: '#1b2459', ink: '#f3f3ff', viewBox: nightBox, drawing: nightObservatory() },
  shop: { ground: '#d9d0ff', ink: '#2a1a66', ...furnish('shop') },
  books: { ground: '#ffdc73', ink: '#17264d', ...furnish('books') },
}

interface Card { heading: string; line: string; scene: keyof typeof scenes }

export async function getStaticPaths() {
  const posts = await getPosts()
  const cards: Record<string, Card> = {
    home: { heading: site.name, line: site.role, scene: 'city' },
    obx: { heading: 'OBX', line: 'One place to see what a service is doing', scene: 'night' },
    tagmoth: { heading: 'Tagmoth', line: 'A live link for your HTML, CSS and JavaScript', scene: 'shop' },
    ...Object.fromEntries(posts.map((post) => [post.id, { heading: post.data.title, line: site.name, scene: 'books' }])),
  }
  return Object.entries(cards).map(([slug, props]) => ({ params: { slug }, props }))
}

const font = (file: string) => readFile(resolve('src/assets/fonts', file))
const box = (style: Record<string, unknown>, children: unknown) => ({ type: 'div', props: { style: { display: 'flex', ...style }, children } })

export async function GET({ props }: APIContext) {
  const { heading, line, scene } = props as unknown as Card
  const { ground, ink, viewBox, drawing } = scenes[scene]
  const isPost = scene === 'books'
  const art = isPost ? { x: 890, y: 330, size: 260 } : { x: 540, y: 15, size: 640 }

  const words = await satori(
    box({ width: 1200, height: 630, boxSizing: 'border-box', padding: 72, flexDirection: 'column', justifyContent: 'space-between', color: ink, fontFamily: 'Mukta' }, [
      box({ flexDirection: 'column', width: isPost ? 1000 : 520 }, [
        box({ fontFamily: 'Baloo', fontSize: isPost ? 68 : 104, lineHeight: 1, letterSpacing: '-0.02em' }, heading),
        box({ marginTop: 24, fontSize: 40, lineHeight: 1.25 }, line),
      ]),
      box({ fontSize: 32 }, 'priyanshujha.com'),
    ]) as Parameters<typeof satori>[0],
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: 'Baloo', data: await font('baloo-2-800.ttf'), weight: 800 },
        { name: 'Mukta', data: await font('mukta-400.ttf'), weight: 400 },
      ],
    },
  )
  const picture =
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="' + ground + '"/>' +
    '<svg x="' + art.x + '" y="' + art.y + '" width="' + art.size + '" height="' + (isPost ? art.size : 600) + '" viewBox="' + viewBox + '" overflow="visible">' + drawing + '</svg></svg>'

  const png = await sharp(Buffer.from(picture)).composite([{ input: Buffer.from(words) }]).png().toBuffer()
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } })
}

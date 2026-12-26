# priyanshujha.com

My portfolio and engineering notes. It is a static [Astro](https://astro.build) site hosted on Vercel.

## Run it

Use Node.js 22.

~~~sh
npm ci
npm run dev
~~~

"npm run build" checks types and writes the site to "dist". "npm run check:links" then checks every internal link.

## Change it

| What | Where |
| --- | --- |
| Name, role and profile links | [src/config.ts](src/config.ts) |
| Home page and experience | [src/pages/index.astro](src/pages/index.astro) |
| Project pages | [src/pages/work](src/pages/work) |
| The city and other drawings | [src/lib/city.ts](src/lib/city.ts) |
| Cars and the boat | [src/lib/cars.ts](src/lib/cars.ts), [src/lib/boat.ts](src/lib/boat.ts) |
| The river, and where the boat stops | [src/components/Voyage.astro](src/components/Voyage.astro), [src/components/Dock.astro](src/components/Dock.astro) |
| Colors, type and shared styles | [src/styles/global.css](src/styles/global.css) |
| Tools | [src/data/tools.ts](src/data/tools.ts) |
| Resume | [public/resume.pdf](public/resume.pdf) |

To add a post, create a Markdown file in [src/content/blog](src/content/blog) with a title, description, date and tags. The file name becomes its address. The home page, RSS feed, sitemap and preview image update on the next build.

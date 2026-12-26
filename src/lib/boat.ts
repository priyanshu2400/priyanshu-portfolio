// Draws the sailing boat facing any direction, so it can turn as it follows the river.
import { at, ball, cylinder, line, poly, type Point } from './iso.ts'

type Spot = readonly [along: number, across: number, up: number]

// Each slice of the hull, from stern to bow: position, half width at the waterline, half width at the deck, deck height.
const slices = [
  [-1.3, 0.3, 0.42, 0.5], [-0.9, 0.38, 0.5, 0.46], [-0.4, 0.42, 0.54, 0.44], [0.1, 0.4, 0.53, 0.45],
  [0.6, 0.31, 0.46, 0.49], [1.05, 0.17, 0.32, 0.56], [1.4, 0.05, 0.14, 0.64], [1.6, 0, 0, 0.7],
]
// The wind always blows towards the left of the screen.
const wind = [-0.707, 0.707]
const steps = (count: number) => Array.from({ length: count + 1 }, (_, i) => i / count)
const mix = (a: string, b: string, t: number) =>
  '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')

/** Heading is the angle on the ground: 0 points down and to the right, and a half turn points up and to the left. */
export function drawBoat(heading: number) {
  const [cos, sin] = [Math.cos(heading), Math.sin(heading)]
  const place = ([l, w, z]: Spot): Point => [l * cos - w * sin, l * sin + w * cos, z]
  const shape = (spots: Spot[], fill: string) => poly(spots.map(place), fill)
  const rope = (spots: Spot[], color: string, width: number) => line(spots.map(place), color, width)
  const depth = (l: number, w = 0) => l * (cos + sin) + w * (cos - sin)
  // The side of the boat closer to the viewer.
  const near = depth(0, 1) > 0 ? 1 : -1

  // An upright panel with its corners in order around it. It is skipped when it faces away, and is darker towards the right.
  const panel = (spots: Spot[], light: string, dark: string, side = 1) => {
    const points = spots.map((spot) => at(place(spot)))
    const area = points.reduce((sum, [a, b], i) => {
      const [c, d] = points[(i + 1) % points.length]
      return sum + a * d - c * b
    }, 0)
    if (area * side >= 0) return ''
    const [from, to] = [place(spots[0]), place(spots[1])]
    const [x, y] = [(to[1] - from[1]) * -side, (to[0] - from[0]) * side]
    return shape(spots, mix(light, dark, Math.min(1, Math.max(0, 0.5 + (x - y) / Math.hypot(x, y) / 2))))
  }

  // A spot on the hull, where up runs from 0 at the water to 1 at the deck. The bow leans forward.
  const hull = ([l, low, high, top]: number[], up: number, side: number): Spot => [l - (l > 1 ? (1 - up) * (l - 1) * 0.6 : 0), side * (low + (high - low) * up), top * up]
  const band = (from: number, to: number, light: string, dark: string) =>
    panel([hull(slices[0], from, -1), hull(slices[0], from, 1), hull(slices[0], to, 1), hull(slices[0], to, -1)], light, dark) +
    [1, -1].map((side) => slices.slice(1).map((slice, i) => panel([hull(slices[i], from, side), hull(slice, from, side), hull(slice, to, side), hull(slices[i], to, side)], light, dark, side)).join('')).join('')
  const deck = (scale: number, fill: string) => {
    const edge = (side: number) => slices.map(([l, , w, z]): Spot => [l * scale, side * (w * scale - (1 - scale) * 0.3), z])
    return shape([...edge(1), ...edge(-1).reverse()], fill)
  }

  let s = band(0, 0.24, '#17264d', '#0f1a38') + band(0.24, 1, '#ffffff', '#dfe4f3') + band(0.62, 0.8, '#ff6f59', '#e2533f') + deck(1, '#fff') + deck(0.92, '#e8b57f')
  for (const w of [-0.24, -0.08, 0.08, 0.24]) s += rope([[-1.15, w, 0.48], [0.95 - Math.abs(w), w, 0.53]], '#c98f58', 0.9)
  // The cockpit, with a bench on each side and a tiller.
  s += shape([[-1.12, -0.29, 0.48], [-0.28, -0.33, 0.45], [-0.28, 0.33, 0.45], [-1.12, 0.29, 0.48]], '#a5603a')
  for (const k of [1, -1]) s += shape([[-1.12, 0.29 * k, 0.48], [-0.28, 0.33 * k, 0.45], [-0.28, 0.17 * k, 0.4], [-1.12, 0.15 * k, 0.42]], '#f2cb9b')
  s += rope([[-1.3, 0, 0.56], [-0.82, 0.04, 0.68]], '#7a4526', 2.4)

  const rail = (side: number) => {
    const posts = slices.slice(1, 7).map(([l, , w, z]): Spot => [l, side * (w - 0.03), z])
    const raised = posts.map(([l, w, z]): Spot => [l, w, z + 0.2])
    return posts.map((post, i) => rope([post, raised[i]], '#8791b3', 1)).join('') + rope(raised, '#8791b3', 1)
  }
  const [mast, head] = [0.3, 3.95]
  const shroud = (side: number) => rope([[mast, 0.5 * side, 0.46], [mast, 0, head - 0.5]], '#17264d66', 0.9)
  s += rail(-near) + shroud(-near)

  // The cabin, with a door at the back, a window at the front and round windows on both sides.
  const [back, front, top, low, high, wide] = [-0.28, 0.62, 0.5, 0.46, 0.74, 0.29]
  let cabin = panel([[back, -wide, low], [back, wide, low], [back, wide * 0.9, high], [back, -wide * 0.9, high]], '#fffaf0', '#dcd3bd')
  cabin += panel([[back, -0.1, low], [back, 0.1, low], [back, 0.1, high - 0.03], [back, -0.1, high - 0.03]], '#7a4526', '#6b3b1f')
  cabin += panel([[front, wide * 0.7, low], [front, -wide * 0.7, low], [top, -wide * 0.6, high], [top, wide * 0.6, high]], '#fffaf0', '#dcd3bd')
  cabin += panel([[front - 0.03, wide * 0.5, low + 0.08], [front - 0.03, -wide * 0.5, low + 0.08], [top + 0.03, -wide * 0.42, high - 0.05], [top + 0.03, wide * 0.42, high - 0.05]], '#7fb4dc', '#5a8fc0')
  cabin += panel([[back, wide * near, low], [front, wide * 0.7 * near, low + 0.03], [top, wide * 0.6 * near, high], [back, wide * 0.9 * near, high]], '#fffaf0', '#dcd3bd', near)
  for (const l of [-0.12, 0.12, 0.36]) {
    const round = (r: number) => steps(10).slice(1).map((t): Spot => [l + Math.cos(t * 2 * Math.PI) * r, near * wide * (0.94 - (l + 0.28) * 0.33), 0.61 + Math.sin(t * 2 * Math.PI) * r])
    cabin += shape(round(0.105), '#e8b03a') + shape(round(0.07), '#31457a')
  }
  cabin += shape([[back - 0.03, -wide, high], [back - 0.03, wide, high], [top + 0.03, wide * 0.68, high], [top + 0.03, -wide * 0.68, high]], '#5a6be8')
  cabin += shape([[back + 0.08, -0.12, high + 0.02], [back + 0.08, 0.12, high + 0.02], [back + 0.34, 0.12, high + 0.02], [back + 0.34, -0.12, high + 0.02]], '#8b98f5') + rope([[mast, 0, high], [mast, 0, head]], '#8a5a3b', 3.4)

  // The wind pushes the sails out to one side, so they stay visible from the front and the back.
  const [blowL, blowW] = [wind[0] * cos + wind[1] * sin, wind[1] * cos - wind[0] * sin]
  const reach = Math.hypot(-1 + blowL * 0.6, blowW * 0.6)
  const [aft, out] = [(-1 + blowL * 0.6) / reach, (blowW * 0.6) / reach]
  // Sails are cut into panels. Each edge runs from the bottom to the top.
  const sail = (luff: (t: number) => Spot, width: (t: number) => number, lift: number, fills: string[], seam: string) => {
    const leech = (t: number): Spot => {
      const [l, w, z] = luff(t)
      return [l + aft * width(t), w + out * width(t), z + lift]
    }
    return fills.map((fill, i) => {
      const part = steps(4).map((k) => (i + k) / fills.length)
      return shape([...part.map(luff), ...part.map(leech).reverse()], fill) + (i ? rope([luff(part[0]), leech(part[0])], seam, 0.9) : '')
    }).join('')
  }
  const belly = (t: number) => Math.sin(Math.PI * t)
  const jib = sail((t) => [1.54 - 1.2 * t, 0, 0.8 + 2.62 * t], (t) => 1.12 * (1 - t) - 0.1 * belly(t), 0.12, ['#ffffff', '#ffffff', '#f3f0fb', '#ffffff', '#ffffff'], '#c9cfe6') + rope([[1.56, 0, 0.7], [mast, 0, 3.48]], '#17264d99', 1)
  const boom = (length: number, z: number): Spot => [mast + aft * length, out * length, z]
  const main =
    sail((t) => [mast + aft * 0.06, out * 0.06, 1.14 + 2.62 * t], (t) => 1.36 * (1 - t) + 0.06 * t + 0.2 * belly(t), 0, ['#ffcf5c', '#ffcf5c', '#ff6f59', '#ffcf5c', '#ffd977', '#ffd977'], '#d99a2b88') +
    rope([[mast, 0, 1.08], boom(1.5, 1.08)], '#8a5a3b', 3) + rope([boom(1.25, 1.06), [-1.05, 0, 0.5]], '#17264d99', 0.9)
  const sailor = [place([-0.72, 0.16, 0.44]), place([-0.72, 0.16, 0.89])] as const

  // Whatever is farther from the viewer is drawn first.
  s += [
    { d: depth(0.17), drawing: cabin },
    { d: depth(0.95), drawing: jib },
    { d: depth(-0.35), drawing: main },
    { d: depth(-0.72, 0.16), drawing: cylinder(sailor[0][0], sailor[0][1], 0.44, 0.095, 0.32, '#2fa89d', '#2fa89d', '#218379') + ball(sailor[1][0], sailor[1][1], 0.89, 0.105, '#8a5a3b') },
  ].sort((a, b) => a.d - b.d).map(({ drawing }) => drawing).join('')
  s += rope([[-1.26, 0, 0.5], [mast, 0, head - 0.1]], '#17264d66', 0.9) + shroud(near) + rail(near)
  s += poly([[0, 0, 0.02], [wind[0] * 0.42, wind[1] * 0.42, -0.1], [0, 0, -0.2]].map(([x, y, z]): Point => [mast * cos + x, mast * sin + y, head + z]), '#ff6f59')

  const ring = (long: number, wide: number, fill: string) => shape(steps(28).slice(1).map((t): Spot => [Math.cos(t * 2 * Math.PI) * long, Math.sin(t * 2 * Math.PI) * wide, 0]), fill)
  const wake = [1, -1].map((side) => rope(steps(6).map((t): Spot => [-1 - 3.4 * t, side * (0.42 + 0.75 * t ** 0.8), 0]), '#ffffff', 3) + rope(steps(4).map((t): Spot => [-1.5 - 1.9 * t, side * (0.14 + 0.3 * t), 0]), '#ffffff', 2)).join('')
  return { water: ring(1.95, 0.98, '#ffffff38') + ring(1.65, 0.72, '#ffffff66'), hull: s, wake }
}

/** A boat that stays where it is. */
export function boat(x: number, y: number) {
  const [a, b] = at([x, y, -0.8])
  const { water, hull } = drawBoat(Math.PI)
  return '<g class="moored" transform="translate(' + a + ' ' + b + ')">' + water + '<g class="bob">' + hull + '</g></g>'
}

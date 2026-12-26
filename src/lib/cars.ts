// Draws the traffic: a car, a hatchback and a van, each facing any of the four ways a street can run.
import { at, line, n, poly, unit, type Point } from './iso.ts'

export type Heading = 'x' | '-x' | 'y' | '-y'
type Spot = [along: number, up: number]

interface Model {
  half: number
  wheel: number
  /** Outline of the lower body from the side, starting at the bottom of the rear. */
  body: Spot[]
  /** The part with the windows: rear and front at its base, then front and rear at its roof. */
  cabin: [Spot, Spot, Spot, Spot]
  base: number
  roof: number
  windows: [Spot, Spot, Spot, Spot][]
  doors: number[]
}

const models = {
  car: {
    half: 0.31, wheel: 0.41, base: 0.285, roof: 0.235,
    body: [[-0.67, 0.09], [0.67, 0.09], [0.7, 0.14], [0.7, 0.24], [0.62, 0.3], [0.3, 0.33], [-0.5, 0.33], [-0.66, 0.32], [-0.7, 0.26], [-0.7, 0.14]],
    cabin: [[-0.55, 0.33], [0.33, 0.33], [0.08, 0.56], [-0.35, 0.56]],
    windows: [[[-0.44, 0.355], [-0.13, 0.355], [-0.13, 0.53], [-0.32, 0.53]], [[-0.08, 0.355], [0.25, 0.355], [0.06, 0.53], [-0.08, 0.53]]],
    doors: [-0.1, 0.27],
  },
  hatch: {
    half: 0.3, wheel: 0.35, base: 0.28, roof: 0.235,
    body: [[-0.57, 0.09], [0.57, 0.09], [0.6, 0.14], [0.6, 0.25], [0.53, 0.31], [0.3, 0.34], [-0.55, 0.34], [-0.6, 0.29], [-0.6, 0.14]],
    cabin: [[-0.57, 0.34], [0.33, 0.34], [0.1, 0.6], [-0.46, 0.6]],
    windows: [[[-0.47, 0.37], [-0.16, 0.37], [-0.16, 0.565], [-0.41, 0.565]], [[-0.11, 0.37], [0.25, 0.37], [0.07, 0.565], [-0.11, 0.565]]],
    doors: [-0.13, 0.27],
  },
  van: {
    half: 0.33, wheel: 0.5, base: 0.33, roof: 0.3,
    body: [[-0.77, 0.09], [0.77, 0.09], [0.8, 0.14], [0.8, 0.32], [0.74, 0.4], [-0.78, 0.4], [-0.8, 0.36], [-0.8, 0.14]],
    cabin: [[-0.78, 0.4], [0.74, 0.4], [0.5, 0.88], [-0.75, 0.88]],
    windows: [[[0.24, 0.47], [0.61, 0.47], [0.44, 0.8], [0.24, 0.8]]],
    doors: [0.18],
  },
} satisfies Record<string, Model>

export type Vehicle = keyof typeof models
export type Paint = readonly [top: string, left: string, right: string]

const [tyre, glass, shine] = ['#17264d', '#31457a', '#7fb4dc']

export function vehicle(kind: Vehicle, heading: Heading, [top, left, right]: Paint, trim?: 'taxi' | 'stripe') {
  const model: Model = models[kind]
  const { half, body, cabin, base, roof } = model
  const forward = heading[0] === '-' ? -1 : 1
  const acrossX = heading.endsWith('x')
  const [side, end] = acrossX ? [left, right] : [right, left]
  const long = Math.max(...body.map(([l]) => l))
  const point = (l: number, w: number, z: number): Point => (acrossX ? [l * forward, w, z] : [w, l * forward, z])
  const width = (z: number) => base + ((roof - base) * (z - cabin[0][1])) / (cabin[2][1] - cabin[0][1])

  // A strip across the vehicle between two points of its outline, if it faces the viewer.
  const strip = ([l1, z1]: Spot, [l2, z2]: Spot, w1: number, w2: number, fill: string) =>
    forward * (z2 - z1) - (l2 - l1) > 0.03
      ? poly([point(l1, -w1, z1), point(l1, w1, z1), point(l2, w2, z2), point(l2, -w2, z2)], fill + '" stroke="' + fill + '" stroke-width=".5')
      : ''
  // A flat shape on the side of the cabin.
  const onSide = (spots: Spot[], fill: string) => poly(spots.map(([l, z]) => point(l, width(z), z)), fill)
  // A pane set into the sloping front or back of the cabin.
  const pane = (from: Spot, to: Spot, fill: string) => {
    const between = (t: number): Spot => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]
    const [a, b] = [between(0.1), between(0.88)]
    return strip(a, b, width(a[1]) - 0.035, width(b[1]) - 0.035, fill)
  }
  const wheel = (l: number) => {
    const [a, b] = at(point(l, half, 0.135))
    const lean = n(0.866 * unit) * (acrossX ? 1 : -1)
    return '<g transform="matrix(' + lean + ' ' + unit / 2 + ' 0 ' + unit + ' ' + a + ' ' + b + ')"><circle r=".145" fill="' + tyre + '"/><circle r=".07" fill="#dfe4f6"/></g>'
  }
  // Lights and a number plate on the end that faces the viewer.
  const onEnd = (w: number, z: number, wide: number, tall: number, fill: string) =>
    poly([point(long * forward, w, z), point(long * forward, w + wide, z), point(long * forward, w + wide, z + tall), point(long * forward, w, z + tall)], fill)

  const [rear, front, frontRoof, rearRoof] = cabin
  const [a, b] = acrossX ? [long, half] : [half, long]
  let s = poly([[-a, -b], [a, -b], [a + 0.25, -b - 0.09], [a + 0.25, b - 0.09], [a, b], [-a, b]], '#17264d2b')
  s += poly([point(-long + 0.06, -half + 0.05, 0.05), point(long - 0.06, -half + 0.05, 0.05), point(long - 0.06, half - 0.03, 0.05), point(-long + 0.06, half - 0.03, 0.05)], tyre)
  body.forEach((spot, i) => {
    const next = body[(i + 1) % body.length]
    s += strip(spot, next, half, half, Math.abs(next[1] - spot[1]) > Math.abs(next[0] - spot[0]) ? end : top)
  })
  s += poly(body.map(([l, z]) => point(l, half, z)), side)
  if (trim === 'stripe') s += poly([point(-long, half, 0.24), point(long, half, 0.24), point(long, half, 0.31), point(-long, half, 0.31)], '#ff6f59') + onEnd(-half, 0.24, half * 2, 0.07, '#e2533f')
  for (const door of model.doors) s += line([point(door, half, 0.14), point(door, half, cabin[0][1] - 0.04)], '#17264d40', 0.8)
  s += wheel(-model.wheel) + wheel(model.wheel)
  const lights = forward === 1 ? '#fff3bf' : '#c3202f'
  s += onEnd(-half + 0.03, 0.17, 0.13, 0.08, lights) + onEnd(half - 0.16, 0.17, 0.13, 0.08, lights) + onEnd(-0.09, 0.13, 0.18, 0.07, forward === 1 ? tyre : '#fff')

  s += strip(front, frontRoof, base, roof, end) + pane(front, frontRoof, shine) + strip(rearRoof, rear, roof, base, end)
  // The back window is listed from the roof down, so its pane is too.
  s += pane(rearRoof, rear, shine)
  s += strip(frontRoof, rearRoof, roof, roof, top) + onSide(cabin, side)
  for (const window of model.windows) s += onSide(window, glass)
  if (trim === 'taxi') {
    const [l, z] = [(frontRoof[0] + rearRoof[0]) / 2, frontRoof[1]]
    s += poly([point(l - 0.05, 0.1, z), point(l + 0.05, 0.1, z), point(l + 0.05, 0.1, z + 0.09), point(l - 0.05, 0.1, z + 0.09)], acrossX ? '#fff' : '#dfe4f6')
    s += poly([point(l + 0.05 * forward, -0.1, z), point(l + 0.05 * forward, 0.1, z), point(l + 0.05 * forward, 0.1, z + 0.09), point(l + 0.05 * forward, -0.1, z + 0.09)], acrossX ? '#dfe4f6' : '#fff')
    s += poly([point(l - 0.05, -0.1, z + 0.09), point(l + 0.05, -0.1, z + 0.09), point(l + 0.05, 0.1, z + 0.09), point(l - 0.05, 0.1, z + 0.09)], '#fff')
  }
  return s
}

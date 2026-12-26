// Draws the city and its buildings while the site is being built.
import { boat } from './boat.ts'
import { vehicle, type Heading, type Paint, type Vehicle } from './cars.ts'
import { at, ball, box, cylinder, line, n, onLeft, onRight, panes, poly, unit, type Point } from './iso.ts'

const themes = {
  day: {
    wave: '#c9eeea', grass: '#a9d774', lawn: '#8fc45c', soil: '#e6c48e', soil2: '#d1a76d', road: '#c3cbe0', mark: '#ffffff', paving: '#f8eed9',
    wall: '#fffaf0', wall2: '#ecdfc9', tree: '#4fa866', tree2: '#6cc07c', glass: '#8fd3ee', lit: '#ffffff',
  },
  night: {
    wave: '#2b3778', grass: '#2f5f78', lawn: '#274f69', soil: '#3a4482', soil2: '#2d366e', road: '#4c579b', mark: '#7682c4', paving: '#46518f',
    wall: '#c9cdf5', wall2: '#8f97d6', tree: '#23566a', tree2: '#2f6d80', glass: '#ffd873', lit: '#ffe9a8',
  },
}

// Drawings use {name} for colours that change with the time of day.
const paint = (drawing: string, theme: keyof typeof themes) =>
  drawing.replace(/\{(\w+)\}/g, (_, name) => themes[theme][name as keyof (typeof themes)['day']])

const tree = (x: number, y: number, s = 1) =>
  cylinder(x, y, 0, 0.1 * s, 0.7 * s, '#8a5a3b', '#8a5a3b', '#75482c') +
  ball(x, y, 1.25 * s, 0.72 * s, '{tree}') +
  ball(x - 0.18, y + 0.02, 1.5 * s, 0.44 * s, '{tree2}')

const moth = (x: number, y: number, scale: number) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')"><path d="M22 18 16 4m6 14 6-14" stroke="#512abd" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
  '<path d="M21 17 4 6Q0 4 1 10l2 12q1 3 5 3l12-1Z" fill="#7847ff"/><path d="M23 17 40 6q4-2 3 4l-2 12q-1 3-5 3l-12-1Z" fill="#936aff"/>' +
  '<path d="m21 19-14 7 3 9q1 3 4 0l7-8zm2 0 14 7-3 9q-1 3-4 0l-7-8z" fill="#5527cf"/><path d="m22 13 3 6-3 13-3-13Z" fill="#281359"/></g>'

function dome(a: number, b: number, r: number, ry: number) {
  const point = (dx: number, y: number) => n(a + dx) + ' ' + n(y)
  return (
    '<path d="M' + point(-r, b) + 'A' + r + ' ' + r + ' 0 0 1 ' + point(r, b) + 'A' + r + ' ' + ry + ' 0 0 1 ' + point(-r, b) + 'Z" fill="#5a6be8"/>' +
    '<path d="M' + point(0, b - r) + 'A' + r + ' ' + r + ' 0 0 1 ' + point(r, b) + 'A' + r + ' ' + ry + ' 0 0 1 ' + point(0, b + ry) +
    'Q' + point(r * 0.75, b - r * 0.2) + ' ' + point(0, b - r) + 'Z" fill="#4453c9"/>' +
    '<path d="M' + point(-14, b - r + 2) + 'Q' + point(36, b - r * 0.62) + ' ' + point(34, b + ry * 0.62) + 'L' + point(2, b + ry * 0.78) +
    'Q' + point(4, b - r * 0.45) + ' ' + point(-34, b - r + 10) + 'Z" fill="#1d2763"/>' +
    '<g transform="translate(' + point(8, b - r * 0.5) + ') rotate(-38)"><rect x="-8" y="-13" width="78" height="26" rx="5" fill="#ffd873"/><rect x="58" y="-18" width="22" height="36" rx="6" fill="#ff7a5c"/></g>'
  )
}

function observatory() {
  const [a, b] = at([4, 4, 2.45])
  const [r, ry] = [n(1.75 * 1.2247 * unit), n(1.75 * 0.7071 * unit)]
  const windows = [-0.62, -0.2, 0.25, 0.66].map(
    (k) => '<rect x="' + n(a + r * k - 7) + '" y="' + n(b + ry * Math.sqrt(1 - k * k) + 12) + '" width="14" height="24" rx="7" fill="{glass}"/>',
  )
  return (
    box(1, 1, 0, 6, 6, 0.35, '{lawn}', '{soil}', '{soil2}') +
    box(1.7, 1.7, 0.35, 4.6, 4.6, 0.4, '{wall}', '{wall2}', '{wall2}') +
    cylinder(4, 4, 0.75, 1.75, 1.7, '#e9e2ff', '{wall}', '{wall2}') +
    windows.join('') +
    dome(a, b, r, ry)
  )
}

function warehouse() {
  let s = box(11, 1.6, 0, 6.4, 4.8, 2.3, '#ff8f73', '#ff6f59', '#e2533f') + box(11.35, 1.95, 2.3, 5.7, 4.1, 0.18, '#ffb39e', '#ffb39e', '#ffb39e')
  for (let i = 0; i < 9; i++) {
    s += onLeft(6.4, 11.35 + i * 0.66, 0.25, 0.5, 1.75, '#7d2a2b') + panes('left', 11.3 + i * 0.66, 6.4, 0.3, 0.6, 1.65, '{lit}', 1, 6)
    s += onLeft(6.4, 11.42 + i * 0.66, 0.38 + ((i * 4) % 6) * 0.275, 0.36, 0.15, '#7ee0a5')
  }
  s += panes('right', 17.4, 1.9, 1.15, 4.4, 0.85, '{glass}', 5, 1)
  s += onRight(17.4, 3.4, 0, 1.2, 0.95, '#7d2a2b')
  for (const k of [0, 1, 2]) s += cylinder(12.6 + k * 1.7, 4, 2.48, 0.5, 0.3, '#fff', '#ffd9cd', '#f0b9a8')
  return s
}

function shop() {
  const [x, y, w, d, h] = [1.75, 11.4, 4.7, 4.4, 1.5]
  const [right, front, ridge] = [x + w, y + d, y + d / 2]
  let s =
    box(2, 11.6, 0, 4.2, 4, 1.7, '#8a75ec', '#cfc4ff', '#a896f5') +
    poly([[x, y, 1.7], [right, y, 1.7], [right, ridge, 1.7 + h], [x, ridge, 1.7 + h]], '#8a75ec') +
    poly([[right, y, 1.7], [right, front, 1.7], [right, ridge, 1.7 + h]], '#bdaefa') +
    poly([[x, front, 1.7], [right, front, 1.7], [right, ridge, 1.7 + h], [x, ridge, 1.7 + h]], '#6d52dd') +
    onLeft(15.6, 2.5, 0, 0.9, 1.2, '#5a3fcb') +
    onLeft(15.6, 3.8, 0.45, 1.9, 0.85, '{glass}')
  for (let i = 0; i < 6; i++) {
    const from = 3.6 + i * 0.4
    s += poly([[from, 15.6, 1.6], [from + 0.4, 15.6, 1.6], [from + 0.4, 16.3, 1.25], [from, 16.3, 1.25]], i % 2 ? '#fff' : '#ff8fb8')
  }
  const [a, b] = at([4, 13.6, 3.2])
  return s + onRight(6.2, 12.4, 0.45, 0.9, 0.8, '{glass}') + onRight(6.2, 14, 0.45, 0.9, 0.8, '{glass}') + moth(a - 44, b - 78, 2)
}

function office() {
  const floor = (z: number, left: string, right: string) => {
    let s = box(12, 12, z, 4, 4, 1.7, '#fff', left, right)
    for (let i = 0; i < 4; i++) {
      s += onLeft(16, 12.3 + i * 0.93, z + 0.5, 0.62, 0.8, '{glass}') + onRight(16, 12.3 + i * 0.93, z + 0.5, 0.62, 0.8, '{glass}')
    }
    return s
  }
  return (
    floor(0, '#8e4a7f', '#733867') + floor(1.7, '#ffcf5c', '#eeb23c') +
    box(11.8, 11.8, 3.4, 4.4, 4.4, 0.25, '#fff4d8', '#fff', '#efe0ba') + box(12.7, 12.7, 3.65, 1.3, 1.3, 0.6, '#fff', '#e9dcc0', '#d5c49f')
  )
}

const books = () =>
  [['#ff6f59', '#d94f3b'], ['#5a6be8', '#4453c9'], ['#a896f5', '#6d52dd']]
    .map(([cover, side], i) => box(10.5 - 0.06 * i + (i % 2) * 0.12, 16.1, i * 0.42, 1.2, 1.7, 0.36, cover, '#fffaf0', side))
    .join('')

// Light comes from the left, so shadows fall to the right.
const shadow = (x: number, y: number, w: number, d: number, h: number) => {
  const reach = Math.min(h * 0.4, 1.9)
  return poly([[x, y, 0], [x + w, y, 0], [x + w + reach, y - reach * 0.35, 0], [x + w + reach, y + d - reach * 0.35, 0], [x + w, y + d, 0], [x, y + d, 0]], '#17264d1f')
}

const colors = {
  cream: ['#fffaf0', '#fff3df', '#e9d8b9'], sky: ['#cfe8fb', '#a6d3f3', '#7fb5e0'], pink: ['#ffd3dd', '#ffb3c6', '#ee93ab'],
  yellow: ['#ffe9a6', '#ffd563', '#eebb3e'], mint: ['#d3f2dc', '#a9e2bb', '#82c89a'], lilac: ['#e4dcff', '#c4b5fb', '#a493ea'],
  coral: ['#ffc4b1', '#ff9c84', '#ea7b63'], teal: ['#66c9bf', '#2fa89d', '#218379'],
} satisfies Record<string, Paint>

function block(x: number, y: number, w: number, d: number, h: number, color: keyof typeof colors, roof?: 'tank' | 'garden' | 'mast') {
  const [top, left, right] = colors[color]
  const floors = Math.max(2, Math.round(h / 0.75))
  let s = box(x, y, 0, w, d, h, top, left, right)
  s += panes('left', x + 0.15, y + d, 0.55, w - 0.3, h - 0.7, '{glass}', Math.round(w / 0.6), floors) + panes('right', x + w, y + 0.15, 0.55, d - 0.3, h - 0.7, '#6fb7da', Math.round(d / 0.6), floors)
  s += onLeft(y + d, x + w / 2 - 0.3, 0, 0.6, 0.6, '#17264d') + box(x - 0.1, y - 0.1, h, w + 0.2, d + 0.2, 0.14, top, '#fff', right)
  const [a, b] = [x + w / 2, y + d / 2]
  if (roof === 'tank') s += cylinder(a, b, h + 0.14, 0.42, 0.55, '#fff', '#fff3df', '#e0cfae')
  if (roof === 'garden') s += box(x + 0.3, y + 0.3, h + 0.14, w - 0.6, d - 0.6, 0.12, '{grass}', '{lawn}', '{lawn}') + ball(a - 0.3, b, h + 0.55, 0.36, '{tree}') + ball(a + 0.45, b + 0.1, h + 0.5, 0.28, '{tree2}')
  if (roof === 'mast') s += box(a - 0.5, b - 0.5, h + 0.14, 1, 1, 0.45, top, left, right) + line([[a, b, h + 0.6], [a, b, h + 1.9]], '#17264d', 3.5) + ball(a, b, h + 1.95, 0.12, '#ff5b45')
  return s
}

function house(x: number, y: number, color: keyof typeof colors, roof: string, roof2: string) {
  const [w, d, h, up] = [2.3, 2.3, 1.15, 0.95]
  const [, left, right] = colors[color]
  const [x2, y2, ridge] = [x + w + 0.15, y + d + 0.15, y + d / 2]
  return (
    box(x, y, 0, w, d, h, left, left, right) + poly([[x - 0.15, y - 0.15, h - 0.1], [x2, y - 0.15, h - 0.1], [x2, ridge, h + up], [x - 0.15, ridge, h + up]], roof2) + poly([[x + w, y, h], [x + w, y + d, h], [x + w, ridge, h + up]], right) +
    poly([[x - 0.15, y2, h - 0.1], [x2, y2, h - 0.1], [x2, ridge, h + up], [x - 0.15, ridge, h + up]], roof) +
    poly([[x2, y2, h - 0.1], [x2, ridge, h + up], [x2, ridge, h + up - 0.14], [x2, y2, h - 0.24]], roof2) +
    onLeft(y + d, x + 0.3, 0, 0.5, 0.78, '#17264d') + onLeft(y + d, x + 1.2, 0.35, 0.7, 0.5, '{glass}') + onRight(x + w, y + 0.8, 0.35, 0.7, 0.55, '#6fb7da')
  )
}

// The library, with three books on its roof.
function library() {
  const [x, y, w, d, h] = [11.2, 21, 5.4, 4.6, 2]
  const [top, left, right] = colors.teal
  let s = box(x - 0.35, y - 0.35, 0, w + 0.7, d + 1.1, 0.16, '#fffaf0', '#f3e6cb', '#e0cfae') + box(x, y, 0.16, w, d, h, top, left, right)
  s += onLeft(y + d, x + w / 2 - 0.45, 0.16, 0.9, 1.35, '#17264d') + panes('right', x + w, y + 0.2, 0.5, d - 0.4, 1.4, '{glass}', 5, 1)
  for (const k of [0.35, 1.45, 3.65, 4.75]) s += cylinder(x + k, y + d + 0.4, 0.16, 0.16, h - 0.1, '#fff', '#fffaf0', '#e9d8b9')
  s += box(x - 0.2, y - 0.2, h + 0.1, w + 0.4, d + 0.95, 0.24, '#fffaf0', '#fff', '#e9d8b9')
  const stack = [['#ff6f59', '#d94f3b', 0], ['#5a6be8', '#4453c9', 0.3], ['#ffcf5c', '#e8b03a', 0.15]] as const
  return s + stack.map(([cover, side, shift], i) => box(x + 1.2 + shift, y + 0.9 + shift / 2, h + 0.34 + i * 0.5, 2.6 - i * 0.2, 3 - i * 0.25, 0.42, cover, '#fffaf0', side)).join('')
}

const lamp = (x: number, y: number) => line([[x, y, 0], [x, y, 1.05]], '#4a5578', 2.5) + ball(x, y, 1.12, 0.13, '#ffe08a')
const person = (x: number, y: number, color: string) => cylinder(x, y, 0, 0.1, 0.34, color, color, color) + ball(x, y, 0.5, 0.11, '#8a5a3b')

const cloud = (x: number, y: number, scale: number, seconds: number) =>
  '<g transform="translate(' + x + ' ' + y + ') scale(' + scale + ')"><path class="drift" style="animation-duration:' + seconds + 's" d="M-78 22a26 26 0 0 1 2-52 44 44 0 0 1 82-14 34 34 0 0 1 52 24 21 21 0 0 1 4 42z" fill="#fff" opacity=".92"/></g>'

const paints = {
  coral: ['#ff9c84', '#ff6f59', '#e2533f'], blue: ['#8b98f5', '#5a6be8', '#4453c9'], yellow: ['#ffe08a', '#ffcf5c', '#e8b03a'],
  white: ['#ffffff', '#f1f3fb', '#d3d9ec'], teal: ['#66c9bf', '#2fa89d', '#218379'], pink: ['#ffb8d2', '#ff8fb8', '#e56f9c'],
} satisfies Record<string, Paint>

// Everyone keeps left and drives at one speed. The starting points leave a gap at every junction, so nobody crashes.
function traffic() {
  const [length, seconds] = [28, 26]
  const rides: [heading: Heading, lane: number, start: number, kind: Vehicle, paint: keyof typeof paints, trim?: 'taxi' | 'stripe'][] = [
    ['x', 8.5, 12.5, 'van', 'white', 'stripe'], ['-y', 8.5, 3, 'car', 'blue'], ['-y', 8.5, 17, 'hatch', 'pink'],
    ['-x', 9.5, 14.5, 'car', 'yellow', 'taxi'], ['y', 9.5, 1, 'hatch', 'white'],
    ['x', 18.5, 25.5, 'car', 'teal'], ['-y', 18.5, 6, 'car', 'coral'],
    ['-x', 19.5, 17.5, 'hatch', 'coral'], ['y', 19.5, 6.5, 'car', 'yellow', 'taxi'], ['y', 19.5, 20.5, 'hatch', 'blue'],
  ]
  return rides
    .map(([heading, lane, start, kind, paint, trim]) => {
      const [from, to] = heading[0] === '-' ? [length, 0] : [0, length]
      const [a, b] = [from, to].map((spot) => at(heading.endsWith('x') ? [spot, lane] : [lane, spot]).join(' '))
      const timing = 'dur="' + seconds + 's" begin="-' + n((start / length) * seconds) + 's" repeatCount="indefinite"'
      return (
        '<g class="move">' + vehicle(kind, heading, paints[paint], trim) +
        '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;.03;.07;.93;.97;1" ' + timing + '/><animateMotion ' + timing + ' path="M' + a + 'L' + b + '"/></g>'
      )
    })
    .join('')
}

const ground = (size: number) =>
  box(-0.7, -0.7, -0.75, size + 1.4, size + 1.4, 0.35, '{wave}', '{wave}', '{wave}') + box(0, 0, -0.8, size, size, 0.8, '{grass}', '{soil}', '{soil2}')

function waves() {
  const spread = (i: number, k: number, m: number) => (((Math.sin(i * k) * m) % 1) + 1) % 1
  let s = ''
  for (let i = 0; i < 80; i++) {
    const [x, y] = [n(spread(i, 12.9, 43758.5) * 3200 - 1900), n(spread(i, 78.2, 12543.1) * 1150 - 250)]
    // Leave calm water behind the name, the menu and the introduction.
    if (y < -90 || (x < -900 && y < 0) || (x > -1360 && x < -520 && y > 30)) continue
    s += '<path d="M' + x + ' ' + y + 'q9 -7 18 0t18 0" fill="none" stroke="{wave}" stroke-width="5" stroke-linecap="round"/>'
  }
  return s
}

// The city is a square of nine blocks. The one on the left is a harbour.
const shore = (by: number, z: number): Point[] =>
  [[-by, -by, z], [28 + by, -by, z], [28 + by, 28 + by, z], [8 - by, 28 + by, z], [8 - by, 20 + by, z], [-by, 20 + by, z]]

// A wooden pier on posts, running down to the right along x or down to the left along y.
function pier(x: number, y: number, long: number, along: 'x' | 'y', water: number) {
  const [wide, deck] = [0.95, water + 0.56]
  const spot = (l: number, w: number, z: number): Point => (along === 'x' ? [x + l, y + w, z] : [x + w, y + l, z])
  const [w, d] = along === 'x' ? [long, wide] : [wide, long]
  const posts = [0.15, long / 2 - 0.1, long - 0.35]
  const post = (l: number, across: number, from: number) => {
    const [a, b] = spot(l, across, 0)
    return cylinder(a, b, from, 0.08, deck + 0.26 - from, '#b9794a', '#8a5a3b', '#75482c')
  }
  let s = poly([spot(0, 0.1, water), spot(long, 0.1, water), spot(long, wide + 0.1, water), spot(0, wide + 0.1, water)], '#17264d1f')
  s += posts.map((l) => post(l, 0.02, water)).join('') + posts.map((l) => post(l, wide - 0.1, water)).join('')
  s += box(x, y, deck - 0.12, w, d, 0.12, '#e0a06c', '#b86f41', '#a05c33')
  for (let l = 0.3; l < long; l += 0.3) s += line([spot(l, 0.03, deck), spot(l, wide - 0.03, deck)], '#b86f41', 1.2)
  return s + posts.map((l) => post(l, wide - 0.02, deck - 0.12)).join('')
}

// Something waiting on each dock that belongs to the section beside it.
const cargo = {
  parcels: (x: number, y: number, z: number) =>
    box(x, y, z, 0.6, 0.6, 0.5, '#b9a8ff', '#8a75ec', '#6d52dd') + onLeft(y + 0.6, x + 0.24, z, 0.12, 0.5, '#fff') + box(x + 0.1, y + 0.08, z + 0.5, 0.42, 0.42, 0.34, '#ffd0e2', '#ff8fb8', '#e56f9c') + onLeft(y + 0.5, x + 0.26, z + 0.5, 0.1, 0.34, '#fff'),
  telescope(x: number, y: number, z: number) {
    const [a, b] = at([x + 0.35, y + 0.35, z + 0.85])
    const legs = ([[0.05, 0.4], [0.62, 0.62], [0.4, 0.02]] as const).map(([l, w]) => line([[x + l, y + w, z], [x + 0.35, y + 0.35, z + 0.85]], '#c9d0ff', 2.5)).join('')
    return legs + '<g transform="translate(' + a + ' ' + b + ') rotate(-32)"><rect x="-15" y="-5" width="32" height="10" rx="3" fill="#ffd873"/><rect x="13" y="-7" width="10" height="14" rx="3" fill="#ff7a5c"/></g>'
  },
  server(x: number, y: number, z: number) {
    let s = box(x, y, z, 0.65, 0.6, 1.05, '#a34546', '#7d2a2b', '#611c1e')
    for (const k of [0.12, 0.42, 0.72]) s += onLeft(y + 0.6, x + 0.09, z + k, 0.47, 0.2, '#ffe9dc') + onLeft(y + 0.6, x + 0.14, z + k + 0.06, 0.1, 0.09, '#3aa56b')
    return s
  },
  suitcase: (x: number, y: number, z: number) =>
    line([[x + 0.25, y + 0.2, z + 0.55], [x + 0.25, y + 0.2, z + 0.72], [x + 0.6, y + 0.2, z + 0.72], [x + 0.6, y + 0.2, z + 0.55]], '#451b2c', 2.5) +
    box(x, y, z, 0.85, 0.4, 0.58, '#c98a5b', '#a5603a', '#874a29') + onLeft(y + 0.4, x + 0.14, z, 0.09, 0.58, '#ffd873') + onLeft(y + 0.4, x + 0.62, z, 0.09, 0.58, '#ffd873'),
  books: (x: number, y: number, z: number) =>
    ([['#ff6f59', '#d94f3b'], ['#5a6be8', '#4453c9'], ['#a896f5', '#6d52dd']] as const).map(([cover, side], i) => box(x + (i % 2) * 0.07, y, z + i * 0.21, 0.55, 0.7, 0.18, cover, '#fffaf0', side)).join(''),
}
export type Cargo = keyof typeof cargo

/** A dock in the river, drawn around the point where the boat stops. The side is where the river runs. */
export function dock(side: 'left' | 'right', load: Cargo) {
  const lampAt: Point = side === 'right' ? [-1.75, -0.36, 0.56] : [-0.36, -1.75, 0.56]
  const [a, b] = at([lampAt[0], lampAt[1], 1.8])
  return (
    (side === 'right' ? pier(-3.45, -0.5, 2.1, 'x', 0) : pier(-0.5, -3.45, 2.1, 'y', 0)) +
    (side === 'right' ? cargo[load](-3.2, -0.35, 0.56) : cargo[load](-0.4, -3.2, 0.56)) +
    line([lampAt, [lampAt[0], lampAt[1], 1.7]], '#4a5578', 2.5) + '<circle class="glow" cx="' + a + '" cy="' + b + '" r="17" fill="#ffe08a80"/>' + ball(lampAt[0], lampAt[1], 1.8, 0.15, '#ffe08a')
  )
}

function streets() {
  const side = (from: Point, to: Point, fill: string) => poly([from, to, [to[0], to[1], -0.8], [from[0], from[1], -0.8]], fill)
  let s = poly(shore(1.5, -0.8), '#fff4') + poly(shore(0.7, -0.8), '{wave}')
  s += side([0, 20], [8, 20], '{soil}') + side([8, 28], [28, 28], '{soil}') + side([28, 0], [28, 28], '{soil2}') + pier(5.2, 24, 3.1, 'x', -0.8) + poly(shore(0, 0), '{road}')
  for (const road of [9, 19]) {
    let marks = ''
    for (let i = 0.6; i < 28; i += 1.4) {
      if ((i > 7 && i < 10.4) || (i > 17 && i < 20.4)) continue
      marks += line([[road, i], [road, i + 0.6]], '{mark}', 3) + line([[i, road], [i + 0.6, road]], '{mark}', 3)
    }
    s += marks
  }
  // Crossings at the four corners of the middle block.
  for (const x of [9, 19]) for (const y of [9, 19]) {
    for (let k = -0.75; k < 0.9; k += 0.38) {
      s += poly([[x + k, y + 1.1], [x + k + 0.2, y + 1.1], [x + k + 0.2, y + 1.7], [x + k, y + 1.7]], '#fff') + poly([[x + 1.1, y + k], [x + 1.7, y + k], [x + 1.7, y + k + 0.2], [x + 1.1, y + k + 0.2]], '#fff')
    }
  }
  for (const x of [0, 10, 20]) for (const y of [0, 10, 20]) {
    if (x === 0 && y === 20) continue
    s += box(x, y, 0, 8, 8, 0.1, '{paving}', '#e2d5ba', '#d3c4a5')
    if (x !== 10 || y !== 10) s += poly([[x + 0.55, y + 0.55, 0.1], [x + 7.45, y + 0.55, 0.1], [x + 7.45, y + 7.45, 0.1], [x + 0.55, y + 7.45, 0.1]], '{grass}')
  }
  return s
}

interface Place { label: string; href: string; pin: Point }

export const places = {
  obx: { label: 'OBX', href: '#obx', pin: [4, 4, 6.1] },
  ppec: { label: 'PPEC', href: '#ppec', pin: [14.2, 4, 4.1] },
  tagmoth: { label: 'Tagmoth', href: '#tagmoth', pin: [4, 13.6, 6.4] },
  experience: { label: 'Experience', href: '#experience', pin: [14, 14, 5.4] },
  writing: { label: 'Writing', href: '#writing', pin: [13.9, 23.3, 4.8] },
} satisfies Record<string, Place>

const pin = ({ label, href, pin: spot }: Place) => {
  const [a, b] = at(spot)
  const width = label.length * 12 + 36
  return (
    '<a class="pin" href="' + href + '"><path d="M' + (a - 8) + ' ' + (b - 1) + 'h16l-8 12z"/><rect x="' + n(a - width / 2) + '" y="' + (b - 40) +
    '" width="' + width + '" height="40" rx="13"/><text x="' + a + '" y="' + (b - 12) + '">' + label + '</text></a>'
  )
}

// The five places sit inside this frame. The rest of the city runs past its right side.
export const cityBox = '-560 -130 1120 1120'

export function city({ links = true } = {}) {
  // Buildings repeat the links on their labels, so only the labels are in the tab order.
  const place = (drawing: string, { href }: Place) =>
    links ? '<a class="place" href="' + href + '" tabindex="-1" aria-hidden="true">' + drawing + '</a>' : drawing
  const pond = at([24.2, 25.3, 0.1])

  let s = (links ? waves() : '') + streets()
  s += shadow(2.2, 2.2, 3.6, 3.6, 3.6) + shadow(11, 1.6, 6.4, 4.8, 2.5) + shadow(20.9, 0.9, 2.8, 2.8, 7) + shadow(24.6, 1, 2.6, 2.6, 5) + shadow(20.9, 4.7, 2.6, 2.6, 4) + shadow(24.5, 4.6, 2.8, 2.6, 3)
  s += shadow(2, 11.6, 4.2, 4, 3) + shadow(12, 12, 4, 4, 4) + shadow(20.9, 10.9, 2.7, 6.2, 3.2) + shadow(24.7, 10.9, 2.6, 2.6, 2.4)
  s += shadow(11.2, 21, 5.4, 4.6, 3) + shadow(21, 20.9, 2.3, 2.3, 2) + shadow(24.7, 20.9, 2.3, 2.3, 2)
  // A basketball court and a pond.
  s += poly([[24.5, 14.2, 0.1], [27.4, 14.2, 0.1], [27.4, 17.3, 0.1], [24.5, 17.3, 0.1]], '#ff9c84') + line([[24.7, 15.75, 0.1], [27.2, 15.75, 0.1]], '#fff', 3) + line([[24.7, 14.4, 0.1], [27.2, 14.4, 0.1], [27.2, 17.1, 0.1], [24.7, 17.1, 0.1], [24.7, 14.4, 0.1]], '#fff', 3)
  s += '<ellipse cx="' + pond[0] + '" cy="' + pond[1] + '" rx="88" ry="47" fill="#fbf1dc"/><ellipse cx="' + pond[0] + '" cy="' + (pond[1] + 3) + '" rx="76" ry="39" fill="#8fd3ee"/><path d="M' + (pond[0] - 30) + ' ' + pond[1] + 'q9 -7 18 0t18 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
  if (links) s += traffic()

  s += tree(1, 1) + tree(7, 1, 0.8) + place(observatory(), places.obx) + tree(1, 7.1, 0.9) + tree(7.1, 7.1, 0.8)
  s += tree(10.9, 0.9, 0.7) + place(warehouse(), places.ppec) + tree(11.1, 7.2, 0.7) + tree(13.4, 7.3, 0.6) + tree(16.8, 7.2, 0.75) + lamp(15.2, 7.25)
  s += block(20.9, 0.9, 2.8, 2.8, 7, 'sky', 'mast') + block(24.6, 1, 2.6, 2.6, 5, 'cream', 'tank') + block(20.9, 4.7, 2.6, 2.6, 4, 'pink', 'garden') + block(24.5, 4.6, 2.8, 2.6, 3, 'mint', 'tank')

  s += tree(1, 11, 0.9) + tree(7.1, 10.9, 0.8) + place(shop(), places.tagmoth) + tree(1, 17.1, 0.85) + person(3.1, 16.9, '#ff6f59') + person(3.7, 17.2, '#5a6be8') + tree(7.1, 17.2) + lamp(5.4, 17.45)
  s += tree(10.9, 10.9, 0.75) + tree(17.1, 11, 0.8) + place(office(), places.experience) + tree(11, 17.1, 0.75) + person(13, 17, '#ffcf5c') + person(15.1, 17.1, '#2fa89d') + lamp(17.25, 17.4) + tree(17, 16.4, 0.6)
  s += block(20.9, 10.9, 2.7, 6.2, 3.2, 'lilac', 'garden') + block(24.7, 10.9, 2.6, 2.6, 2.4, 'coral', 'tank') + person(25.6, 15.2, '#17264d') + person(26.5, 16.3, '#fff')

  if (links) s += boat(5, 21.7)
  s += tree(10.8, 20.6, 0.6) + place(library(), places.writing) + tree(17.2, 26.9, 0.9) + tree(11, 27.1, 0.8) + person(14.4, 27.2, '#ff8fb8') + lamp(12.6, 27.5)
  s += house(21, 20.9, 'cream', '#ff7a5c', '#d94f3b') + house(24.7, 20.9, 'yellow', '#5a6be8', '#4453c9') + tree(21.2, 24.4, 0.8) + tree(27.1, 24.2, 0.7) + tree(21.2, 27, 0.95) + tree(26.9, 27, 0.85) + person(23, 27.1, '#5a6be8')
  if (links) s += cloud(-640, 40, 0.8, 34) + cloud(560, 70, 1.05, 42) + Object.values(places).map(pin).join('')
  return paint(s, 'day')
}

export const nightBox = '-330 -230 660 560'

export function nightObservatory() {
  let stars = ''
  for (let i = 0; i < 90; i++) {
    const [x, y] = [((i * 197) % 2100) - 1350, ((i * 83) % 420) - 400]
    // Keep the sky clear where the words sit.
    if (x < -300 && y > -210) continue
    stars += '<circle cx="' + x + '" cy="' + y + '" r="' + n(1 + (i % 3) * 0.7) + '" fill="#fff" opacity="' + n(0.4 + (i % 4) * 0.15) + '"/>'
  }
  return paint(
    stars + ground(8) + tree(0.6, 0.7) + tree(0.6, 7.2, 0.9) + tree(7.3, 0.6, 0.85) + observatory() + tree(7.4, 7.4, 0.75),
    'night',
  )
}

// Furniture for the rooms in the Experience house. Each piece stands for the work described beside it.
const furniture = {
  books,
  shop,
  warehouse,
  library,
  observatory: () => ground(8) + tree(0.6, 0.7) + tree(0.6, 7.2, 0.9) + tree(7.3, 0.6, 0.85) + observatory() + tree(7.4, 7.4, 0.75),
  college() {
    const [top, left, right] = colors.cream
    const wing = (x: number, y: number) => box(x, y, 0, 2.6, 2.4, 1.9, top, left, right) + panes('left', x + 0.1, y + 2.4, 0.5, 2.4, 1.2, '{glass}', 4, 2) + panes('right', x + 2.6, y + 0.1, 0.5, 2.2, 1.2, '#6fb7da', 4, 2) + box(x - 0.1, y - 0.1, 1.9, 2.8, 2.6, 0.16, '#ff9c84', '#ff7a5c', '#d94f3b')
    return (
      tree(-0.6, 0.6, 0.9) + wing(0, 0.2) + wing(4.8, 0.2) + box(2.6, 0, 0, 2.2, 2.8, 2.7, top, left, right) + onLeft(2.8, 3.3, 0, 0.8, 1.2, '#17264d') +
      '<circle cx="' + at([3.7, 2.8, 2])[0] + '" cy="' + at([3.7, 2.8, 2])[1] + '" r="12" fill="#17264d"/>' + poly([[2.45, 2.95, 2.7], [4.95, 2.95, 2.7], [4.95, 1.4, 3.7], [2.45, 1.4, 3.7]], '#ff7a5c') +
      poly([[4.95, 2.95, 2.7], [4.95, -0.15, 2.7], [4.95, 1.4, 3.7]], '#d94f3b') + tree(0.6, 4, 0.8) + tree(7, 4.2, 0.95) + person(3.4, 4.4, '#5a6be8') + person(4.1, 4.7, '#ff6f59')
    )
  },
  lighthouse() {
    let s = cylinder(3, 3, -0.7, 4.1, 0.1, '{wave}', '{wave}', '{wave}') + cylinder(3, 3, -0.6, 3.4, 0.5, '#fbf1dc', '#e6c48e', '#d1a76d') + cylinder(2.8, 2.8, -0.1, 2.5, 0.2, '{grass}', '{lawn}', '{lawn}')
    s += tree(1, 2.4, 0.9) + house(3.6, 1.4, 'cream', '#5a6be8', '#4453c9')
    for (let i = 0; i < 5; i++) {
      const [side, shade] = i % 2 ? ['#fff', '#e4e0ee'] : ['#ff6f59', '#d94f3b']
      s += cylinder(2, 4, 0.1 + i * 0.95, 0.95 - i * 0.07, 0.95, side, side, shade)
    }
    const [a, b] = at([2, 4, 5.75])
    s += cylinder(2, 4, 4.85, 0.95, 0.14, '#fff', '#17264d', '#0f1a38') + cylinder(2, 4, 4.99, 0.42, 0.75, '#ffe08a', '#ffe08a', '#ffc94d') + '<path d="M' + (a - 25) + ' ' + b + 'q25 14 50 0l-25 -30z" fill="#17264d"/>'
    return s + tree(4.6, 5, 0.75) + person(3.1, 5.4, '#5a6be8') + pier(5.7, 2.7, 2.2, 'x', -0.6) + boat(9.6, 3.4)
  },
  plot() {
    const sand = poly([[1.4, 1.4, 0.1], [6.6, 1.4, 0.1], [6.6, 6.6, 0.1], [1.4, 6.6, 0.1]], '#e6c48e')
    const cone = (x: number, y: number) => {
      const [a, b] = at([x, y, 0.1])
      return '<path d="M' + (a - 11) + ' ' + b + 'q11 7 22 0l-9 -28h-4z" fill="#ff6f59"/><path d="M' + (a - 7) + ' ' + (b - 11) + 'q7 5 14 0l-2 -7q-5 3 -10 0z" fill="#fff"/>'
    }
    let s = ground(8) + sand + tree(0.6, 0.7) + tree(7.3, 0.6, 0.8) + box(2.6, 2.6, 0.1, 1.1, 1.1, 0.35, '#c3cbe0', '#a5aecb', '#8791b3') + box(2.95, 2.95, 0.4, 0.4, 0.4, 5.6, '#ffd563', '#ffcf5c', '#e8b03a')
    s += box(1.2, 3.02, 5.6, 6, 0.26, 0.26, '#ffe9a6', '#ffcf5c', '#e8b03a') + box(1.2, 2.9, 5.1, 0.7, 0.5, 0.6, '#c3cbe0', '#a5aecb', '#8791b3') + line([[6.4, 3.15, 5.6], [6.4, 3.15, 2.4]], '#17264d', 2.5)
    return s + box(5.8, 2.7, 1.5, 1.2, 0.9, 0.9, '#8b98f5', '#5a6be8', '#4453c9') + cone(1.8, 6) + cone(3.4, 6.1) + cone(6.1, 5.6) + tree(0.6, 7.3, 0.8)
  },
  regions() {
    const tower = (x: number, y: number, left: string, right: string, top: string) => {
      let s = box(x, y, 0, 1.5, 1.5, 2.3, top, left, right)
      for (let i = 0; i < 3; i++) {
        s += onLeft(y + 1.5, x + 0.25, 0.4 + i * 0.6, 1, 0.26, '#fff6ea') + onRight(x + 1.5, y + 0.25, 0.4 + i * 0.6, 1, 0.26, '#fff6ea')
      }
      return s + line([[x + 0.75, y + 0.75, 2.3], [x + 0.75, y + 0.75, 3.1]], '#451b2c', 5) + ball(x + 0.75, y + 0.75, 3.2, 0.2, '#ff5b45')
    }
    const [a, b] = at([0.75, 3.95, 3.2])
    const [c, d] = at([3.95, 0.75, 3.2])
    return (
      '<path d="M' + a + ' ' + b + 'Q' + n((a + c) / 2) + ' ' + (b - 90) + ' ' + c + ' ' + d + '" fill="none" stroke="#e8553f" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>' +
      tower(3.2, 0, '#5a6be8', '#4453c9', '#8b98f5') + tower(0, 3.2, '#5a6be8', '#4453c9', '#8b98f5')
    )
  },
  siren() {
    const [a, b] = at([1.3, 1.3, 0.95])
    const rays = [[-92, -62, -70, -46], [0, -128, 0, -100], [92, -62, 70, -46]]
    return (
      box(0, 0, 0, 2.6, 2.6, 0.45, '#8e4a7f', '#7a3b6b', '#5f2b53') + cylinder(1.3, 1.3, 0.45, 0.95, 0.5, '#fff', '#fff', '#eadbe6') +
      '<path d="M' + (a - 31) + ' ' + b + 'v-34a31 31 0 0 1 62 0v34a31 16 0 0 1-62 0z" fill="#ff5b45"/><path d="M' + (a + 6) + ' ' + (b - 64) + 'a31 31 0 0 1 25 30v34a31 16 0 0 1-25 15z" fill="#d93f2d"/>' +
      rays.map(([x1, y1, x2, y2]) => '<path d="M' + (a + x1) + ' ' + (b + y1) + 'L' + (a + x2) + ' ' + (b + y2) + '" stroke="#ffb52e" stroke-width="9" stroke-linecap="round"/>').join('')
    )
  },
  assistant() {
    const leg = (x: number, y: number) => box(x, y, 0, 0.2, 0.2, 1.1, '#a5603a', '#a5603a', '#874a29')
    return (
      leg(0.1, 0.1) + leg(3.6, 0.1) + leg(0.1, 1.9) + leg(3.6, 1.9) + box(0, 0, 1.1, 3.9, 2.2, 0.2, '#d98f5c', '#b86f41', '#a05c33') +
      box(1.3, 0.75, 1.3, 1, 0.6, 0.12, '#17264d', '#17264d', '#17264d') + box(1.65, 0.95, 1.4, 0.3, 0.15, 0.4, '#17264d', '#17264d', '#17264d') +
      box(0.3, 0.9, 1.75, 3, 0.18, 1.9, '#33457d', '#17264d', '#0f1a38') + onLeft(1.08, 0.45, 1.9, 2.7, 1.6, '#5a6be8') +
      onLeft(1.08, 0.65, 2.95, 1.5, 0.36, '#fff') + onLeft(1.08, 1.45, 2.45, 1.5, 0.36, '#ffd873') + onLeft(1.08, 0.65, 2.02, 1.1, 0.3, '#fff') +
      box(0.9, 1.5, 1.3, 1.7, 0.5, 0.08, '#fff6ea', '#eadbc4', '#d9c7ab')
    )
  },
  rack() {
    let s = box(0, 0, 0, 1.9, 1.9, 3.2, '#a34546', '#7d2a2b', '#611c1e')
    for (let i = 0; i < 6; i++) {
      s += onLeft(1.9, 0.2, 0.25 + i * 0.48, 1.5, 0.32, i === 3 ? '#ffd873' : '#ffe9dc') + onLeft(1.9, 0.32, 0.35 + i * 0.48, 0.16, 0.12, i === 3 ? '#e8553f' : '#3aa56b')
    }
    const [a, b] = at([3.6, 0.4, 1.9])
    return s + '<path d="M' + a + ' ' + (b + 62) + 'V' + (b - 18) + 'm-26 24 26-28 26 28" fill="none" stroke="#3aa56b" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>'
  },
  plan() {
    const leg = (x: number, y: number) => box(x, y, 0, 0.2, 0.2, 1, '#a5603a', '#a5603a', '#874a29')
    const [a, b] = at([1.75, 1.75, 1.2])
    const [c, d] = at([4, 4, 0.35])
    return (
      leg(0.1, 0.1) + leg(3.2, 0.1) + leg(0.1, 3.2) + leg(3.2, 3.2) + box(0, 0, 1, 3.5, 3.5, 0.2, '#5a6be8', '#b86f41', '#a05c33') +
      line([[0.4, 0.4, 1.2], [3.1, 0.4, 1.2], [3.1, 3.1, 1.2], [0.4, 3.1, 1.2], [0.4, 0.4, 1.2]], '#c9d0ff', 2.5) +
      '<g transform="translate(' + a + ' ' + b + ') scale(.5) translate(' + -c + ' ' + -d + ')">' + observatory() + '</g>'
    )
  },
  lines() {
    const colors = [['#ff8f73', '#ff6f59', '#e2533f'], ['#fff', '#fff6ea', '#eadbc4']]
    let s = ''
    for (let i = 0; i < 6; i++) {
      const [top, left, right] = colors[i % 2]
      s += box(0, 0, i * 0.52, 2.6, 2.6, 0.4, top, left, right) + onLeft(2.6, 0.3, i * 0.52 + 0.13, 1.1 + ((i * 5) % 4) * 0.3, 0.14, i % 2 ? '#e8b03a' : '#ffe9dc')
    }
    return s
  },
  map() {
    const spots: [number, number, string, string, string][] = [
      [0.4, 0.4, '#8b98f5', '#5a6be8', '#4453c9'], [3.4, 0.5, '#8b98f5', '#5a6be8', '#4453c9'], [1.9, 1.9, '#ff8f73', '#ff6f59', '#e2533f'],
      [0.5, 3.4, '#ffe08a', '#ffcf5c', '#e8b03a'], [3.5, 3.4, '#ffe08a', '#ffcf5c', '#e8b03a'],
    ]
    const middle = ([x, y]: (typeof spots)[number]): Point => [x + 0.45, y + 0.45, 0.25]
    return (
      box(0, 0, 0, 4.8, 4.8, 0.25, '#fff', '#eadbe6', '#d3bccd') +
      spots.filter((_, i) => i !== 2).map((spot) => line([middle(spot), middle(spots[2])], '#7a3b6b', 5)).join('') +
      spots.map(([x, y, top, left, right]) => box(x, y, 0.25, 0.9, 0.9, 0.9, top, left, right)).join('')
    )
  },
  letters() {
    const letter = (x: number, y: number) =>
      box(x, y, 0, 1.3, 0.9, 0.06, '#fff', '#eadbc4', '#d9c7ab') + line([[x, y, 0.06], [x + 0.65, y + 0.5, 0.06], [x + 1.3, y, 0.06]], '#c9a98a', 2.5)
    return (
      box(0.9, 0.7, 0, 0.35, 0.35, 1.6, '#a5603a', '#a5603a', '#874a29') + box(0, 0, 1.6, 2.2, 1.7, 1.3, '#7f8df3', '#5a6be8', '#4453c9') +
      onLeft(1.7, 0.35, 2.3, 1.5, 0.22, '#1d2763') + poly([[0.55, 1.7, 2.42], [1.65, 1.7, 2.42], [1.65, 2.2, 2.15], [0.55, 2.2, 2.15]], '#fff') +
      line([[2.2, 0.4, 2.3], [2.2, 0.4, 3.4]], '#e8553f', 6) + onRight(2.2, 0.4, 3, 0.65, 0.42, '#e8553f') + letter(2.7, 1.5) + letter(1.5, 3)
    )
  },
}

const frames: Record<keyof typeof furniture, string> = {
  regions: '-160 -160 320 290', siren: '-120 -128 240 226', assistant: '-75 -112 200 222', rack: '-64 -115 200 195',
  plan: '-115 -120 230 245', lines: '-90 -115 180 215', map: '-155 -55 310 235', letters: '-112 -122 224 236',
  books: '-222 400 100 108', shop: '-440 100 310 285', warehouse: '125 85 350 325', library: '-475 440 375 310', observatory: '-265 -225 530 540',
  college: '-130 -115 360 320', lighthouse: '-180 -140 520 420', plot: '-265 -210 530 530',
}

export type Furniture = keyof typeof furniture
export const furnish = (name: Furniture) => ({ viewBox: frames[name], drawing: paint(furniture[name](), 'day') })

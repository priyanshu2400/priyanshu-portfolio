// Tools for drawing isometric shapes as SVG strings.
export type Point = readonly [x: number, y: number, z?: number]

export const unit = 34
export const n = (value: number) => +value.toFixed(1)
export const at = ([x, y, z = 0]: Point) => [n((x - y) * 0.866 * unit), n(((x + y) * 0.5 - z) * unit)] as const

export const poly = (points: Point[], fill: string) =>
  '<polygon points="' + points.map((p) => at(p).join()).join(' ') + '" fill="' + fill + '"/>'

export const line = (points: Point[], color: string, width: number, extra = '') =>
  '<polyline points="' + points.map((p) => at(p).join()).join(' ') + '" fill="none" stroke="' + color + '" stroke-width="' + width +
  '" stroke-linecap="round" stroke-linejoin="round" ' + extra + '/>'

export const box = (x: number, y: number, z: number, w: number, d: number, h: number, top: string, left: string, right: string) =>
  poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left) +
  poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right) +
  poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top)

// Flat panels on the two visible sides of a box.
export const onLeft = (y: number, x: number, z: number, w: number, h: number, fill: string) =>
  poly([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], fill)
export const onRight = (x: number, y: number, z: number, w: number, h: number, fill: string) =>
  poly([[x, y, z], [x, y + w, z], [x, y + w, z + h], [x, y, z + h]], fill)

export const cylinder = (x: number, y: number, z: number, r: number, h: number, top: string, side: string, shade: string) => {
  const [a, b] = at([x, y, z])
  const [rx, ry, up] = [n(r * 1.2247 * unit), n(r * 0.7071 * unit), n(h * unit)]
  return (
    '<path d="M' + (a - rx) + ' ' + (b - up) + 'V' + b + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (a + rx) + ' ' + b + 'V' + (b - up) + 'Z" fill="' + side + '"/>' +
    '<path d="M' + a + ' ' + (b + ry) + 'A' + rx + ' ' + ry + ' 0 0 0 ' + (a + rx) + ' ' + b + 'V' + (b - up) + 'H' + a + 'Z" fill="' + shade + '"/>' +
    '<ellipse cx="' + a + '" cy="' + (b - up) + '" rx="' + rx + '" ry="' + ry + '" fill="' + top + '"/>'
  )
}

export const ball = (x: number, y: number, z: number, r: number, fill: string) => {
  const [a, b] = at([x, y, z])
  return '<circle cx="' + a + '" cy="' + b + '" r="' + n(r * unit) + '" fill="' + fill + '"/>'
}

// Many small panes on one side of a building, drawn as a single shape.
export function panes(side: 'left' | 'right', x: number, y: number, z: number, width: number, height: number, fill: string, columns: number, rows: number) {
  const corner = (across: number, up: number) => at(side === 'left' ? [x + across, y, z + up] : [x, y + across, z + up]).join(' ')
  const [w, h] = [width / columns, height / rows]
  let d = ''
  for (let i = 0; i < columns; i++) {
    for (let j = 0; j < rows; j++) {
      const [from, to, low, high] = [(i + 0.2) * w, (i + 0.8) * w, (j + 0.25) * h, (j + 0.8) * h]
      d += 'M' + corner(from, low) + 'L' + corner(to, low) + 'L' + corner(to, high) + 'L' + corner(from, high) + 'Z'
    }
  }
  return '<path d="' + d + '" fill="' + fill + '"/>'
}

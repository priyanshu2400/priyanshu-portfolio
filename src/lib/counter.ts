// Model behind the counter demo. It matches the arithmetic in the article, before extrapolation.
export type Scrape = { a: number; b: number; source: 'a' | 'b' }

export const start: Scrape[] = (['a', 'b', 'a', 'a', 'b'] as const).map((source) => ({ a: 100, b: 200, source }))

export function increase(samples: number[]) {
  let result = samples[samples.length - 1] - samples[0]
  for (let i = 1; i < samples.length; i++) {
    if (samples[i] < samples[i - 1]) result += samples[i - 1]
  }
  return result
}

export function measure(scrapes: Scrape[], labelled: boolean) {
  const a = scrapes.map((s) => s.a)
  const b = scrapes.map((s) => s.b)
  const series = labelled ? [a, b] : [scrapes.map((s) => s[s.source])]
  return {
    series,
    served: a[a.length - 1] - a[0] + b[b.length - 1] - b[0],
    reported: series.reduce((sum, samples) => sum + increase(samples), 0),
  }
}

export function chart(scrapes: Scrape[], labelled: boolean) {
  const { series } = measure(scrapes, labelled)
  const max = Math.max(...series.flat()) * 1.15
  const x = (i: number) => 20 + (i * 560) / Math.max(scrapes.length - 1, 1)
  const y = (value: number) => 170 - (value / max) * 150
  return series
    .map((samples, s) => {
      const lines = samples.slice(1).map((value, i) => {
        const kind = value < samples[i] ? 'reset' : 'series s' + s
        return `<line class="${kind}" x1="${x(i)}" y1="${y(samples[i])}" x2="${x(i + 1)}" y2="${y(value)}"/>`
      })
      const dots = samples.map((value, i) => `<circle class="dot s${s}" cx="${x(i)}" cy="${y(value)}" r="4.5"/>`)
      return lines.join('') + dots.join('')
    })
    .join('')
}

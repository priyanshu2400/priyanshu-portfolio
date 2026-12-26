// Model behind the free plan calculator. The costs were measured on a local copy of Tagmoth.
export const limits = { requests: 100_000, read: 5_000_000, written: 100_000 }
export type Limit = keyof typeof limits

export const start = { opens: 20_000, publishes: 200, split: false }

/** What a day of traffic uses, counting each page from publishing to clean-up. */
export function usage({ opens, publishes, split }: typeof start) {
  const used: Record<Limit, number> = {
    // Publishing opens the editor first. With split on, only HTML and API calls are counted.
    requests: opens * (split ? 1 : 3) + publishes * (split ? 4 : 15),
    // The clean-up job reads 5 rows an hour even when nothing has expired.
    read: opens * 4 + publishes * 14 + 24 * 5,
    written: publishes * 21,
  }
  const share = (name: Limit) => (used[name] / limits[name]) * 100
  const first = (Object.keys(limits) as Limit[]).reduce((a, b) => (share(b) > share(a) ? b : a))
  return { used, share, first }
}

export const number = (value: number) => value.toLocaleString('en-US')
export const percent = (value: number) => (value > 0 && value < 1 ? 'under 1%' : Math.round(value) + '%')

const names = { requests: 'Requests', read: 'Rows read', written: 'Rows written' }
const effects = {
  requests: 'Every page shows an error until midnight UTC.',
  read: 'Published pages stop opening until midnight UTC.',
  written: 'Nobody can publish until midnight UTC.',
}
export function verdict(day: ReturnType<typeof usage>) {
  const top = day.share(day.first)
  return top > 100
    ? names[day.first] + ' run out first. ' + effects[day.first]
    : 'This fits. ' + names[day.first] + ' are closest to the limit, at ' + percent(top) + '.'
}

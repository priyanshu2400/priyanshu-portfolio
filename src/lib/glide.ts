// Scrolls the page slower than usual, so the boat can keep up with it.

/** How far the page moves for each pixel the wheel or trackpad asks for. */
const share = 0.4

export function slowScroll(still: MediaQueryList) {
  let [spot, aim, last, frame, taken] = [0, 0, 0, 0, -Infinity]
  let trip: { from: number; began: number; time: number } | undefined

  const clamp = (y: number) => Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, y))
  const stop = () => {
    cancelAnimationFrame(frame)
    frame = 0
    trip = undefined
  }
  function move(now: number) {
    // Let go if something else has scrolled the page, like the scroll bar or a search.
    if (!trip && Math.abs(scrollY - spot) > 3) return stop()
    if (trip) {
      const t = Math.min(1, Math.max(0, (now - trip.began) / trip.time))
      spot = trip.from + (aim - trip.from) * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2)
    } else {
      spot += (aim - spot) * (1 - Math.exp(-(last ? Math.min(50, now - last) : 16) / 80))
      if (Math.abs(aim - spot) < 0.5) spot = aim
    }
    last = now
    scrollTo({ top: spot, behavior: 'instant' })
    if (spot === aim) stop()
    else frame = requestAnimationFrame(move)
  }
  const start = () => {
    if (frame) return
    // Only frames set the clock. An event can come after the time its own frame began, and would turn it back.
    last = 0
    frame = requestAnimationFrame(move)
  }

  addEventListener('wheel', (event) => {
    const { deltaX, deltaY, deltaMode } = event
    if (still.matches || !event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return
    // The browser settles who scrolls at the start of a swipe, so go by the way it starts and keep it to the end.
    const shelf = (event.target as Element).closest('.shelf ul')
    const slant = shelf && shelf.scrollWidth > shelf.clientWidth ? 1 : 2
    if (event.timeStamp - taken > 150 && Math.abs(deltaX) > Math.abs(deltaY) * slant) return
    if (trip) stop()
    const from = frame ? aim : scrollY
    const to = clamp(from + deltaY * share * [1, 18, innerHeight][deltaMode])
    // At either end of the page, leave the bounce to the browser.
    if (deltaY && to === from && !frame) return
    event.preventDefault()
    taken = event.timeStamp
    if (!frame) spot = scrollY
    aim = to
    start()
  }, { passive: false })

  for (const type of ['pointerdown', 'touchstart', 'keydown']) addEventListener(type, stop, { passive: true })

  // The browser still follows the link. This only takes over how the page gets there.
  addEventListener('click', (event) => {
    const link = (event.target as Element).closest('a')
    if (!link || still.matches || event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const url = new URL(link.getAttribute('href') ?? '', location.href)
    const target = url.pathname === location.pathname && url.hash && document.getElementById(url.hash.slice(1))
    if (!target) return
    stop()
    aim = clamp(target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(target).scrollMarginTop))
    trip = { from: scrollY, began: performance.now(), time: Math.min(3200, 1000 + Math.abs(aim - scrollY) * 0.8) }
    start()
  })
}

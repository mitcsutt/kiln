/**
 * Page scroll lock for modal overlays, safe under a strict Content Security Policy.
 *
 * Radix Dialog's own lock (`react-remove-scroll`) injects a runtime `<style>` element, which a
 * policy of `style-src 'self'` without `'unsafe-inline'` blocks: the browser logs a violation
 * and the page keeps scrolling. This lock only writes properties through `element.style`
 * (CSSOM), which CSP allows, and restores each one when the last lock is released.
 *
 * - The root and `<body>` get `overflow: hidden`, so the page can't scroll whichever of the
 *   two is the scroller. A region that scrolls by itself (an app shell's content area) sits
 *   under the scrim, so a gesture never reaches it.
 * - The scrollbar's width is added to `<body>`'s right margin, so the page doesn't shift
 *   sideways when the scrollbar disappears.
 * - Wheel and touch moves on the scrim itself are cancelled, which also stops iOS rubber-banding
 *   the page behind it. Pinch zoom and ctrl-wheel zoom pass through.
 *
 * Locks are counted per document, so a dialog opened from a sheet keeps the page locked until
 * both close.
 */

type Saved = [style: CSSStyleDeclaration, property: string, value: string][]

const locks = new WeakMap<Document, { count: number; saved: Saved }>()

function set(saved: Saved, style: CSSStyleDeclaration, property: string, value: string) {
  saved.push([style, property, style.getPropertyValue(property)])
  style.setProperty(property, value)
}

function lockDocument(doc: Document): () => void {
  const current = locks.get(doc)
  if (current) {
    current.count += 1
  } else {
    const root = doc.documentElement
    const body = doc.body
    const view = doc.defaultView
    const saved: Saved = []
    // Measured before `overflow: hidden` removes the scrollbar.
    const gap = view ? view.innerWidth - root.clientWidth : 0
    if (view && gap > 0) {
      const margin = Number.parseFloat(view.getComputedStyle(body).marginRight) || 0
      set(saved, body.style, 'margin-right', `${String(margin + gap)}px`)
    }
    set(saved, root.style, 'overflow', 'hidden')
    set(saved, body.style, 'overflow', 'hidden')
    locks.set(doc, { count: 1, saved })
  }

  let released = false
  return () => {
    if (released) return
    released = true
    const lock = locks.get(doc)
    if (!lock) return
    lock.count -= 1
    if (lock.count > 0) return
    locks.delete(doc)
    for (const [style, property, value] of lock.saved.reverse()) {
      if (value) style.setProperty(property, value)
      else style.removeProperty(property)
    }
  }
}

function cancelScroll(event: Event) {
  // Two fingers is a pinch, ctrl with the wheel is a zoom: leave both to the browser.
  // Checked by shape: desktop Firefox has no global `TouchEvent` to test against.
  if ('touches' in event && (event as TouchEvent).touches.length > 1) return
  if (event.type === 'wheel' && (event as WheelEvent).ctrlKey) return
  if (event.cancelable) event.preventDefault()
}

/**
 * Locks the page behind `scrim` until the returned function is called. Call it when a modal
 * overlay's scrim mounts and release it when the scrim unmounts.
 */
export function lockScroll(scrim: HTMLElement): () => void {
  const release = lockDocument(scrim.ownerDocument)
  // Not passive, so `preventDefault` takes effect. React's own wheel and touch handlers are passive.
  const options = { passive: false }
  scrim.addEventListener('wheel', cancelScroll, options)
  scrim.addEventListener('touchmove', cancelScroll, options)
  return () => {
    scrim.removeEventListener('wheel', cancelScroll)
    scrim.removeEventListener('touchmove', cancelScroll)
    release()
  }
}

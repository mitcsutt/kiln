import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes } from 'react'
import { cx } from '#utils/cx'
import { ChevronDownIcon } from '#icons'
import { Spinner } from '#components/feedback/Spinner'
import { VisuallyHidden } from '#components/layout/VisuallyHidden'
import { useLatest } from '#components/inputs/internal/useLatest'
import { useMergedRefs } from '#components/inputs/internal/refs'
import styles from './PullToRefresh.module.css'

/** Where a pull to refresh is: `idle`, `pulling` (not far enough yet), `armed` or `refreshing`. */
export type PullToRefreshState = 'idle' | 'pulling' | 'armed' | 'refreshing'

export interface PullToRefreshProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Called when a pull is released past the point where it arms. The indicator shows the
   * refreshing state until the promise settles, whether it resolves or rejects, so report a
   * failure yourself, with a `toast` or an `Alert`.
   */
  onRefresh: () => Promise<unknown>
  /**
   * Show the refreshing state without a pull: while a refresh button's request runs, or a sync
   * the app started on its own. The state shows while this is `true` or a pull's `onRefresh` is
   * still running. Default `false`.
   */
  refreshing?: boolean
  /** Ignore pulls. The content stays where it is. Default `false`. */
  disabled?: boolean
  /** What the indicator says while the pull is short of arming. Default "Pull to refresh". */
  pullLabel?: string
  /** What the indicator says once letting go would refresh. Default "Release to refresh". */
  releaseLabel?: string
  /** What the indicator says, and screen readers hear, while refreshing. Default "Refreshing". */
  refreshingLabel?: string
}

// Distances in CSS pixels. The content follows the finger with growing resistance, so it
// never travels further than MAX however far the finger goes. A pull arms once the content
// has moved ARM, which takes about twice that much finger travel.
const ARM = 64
const MAX = 128
// Finger travel before the gesture decides whether it's a pull or a scroll.
const SLOP = 8

function resist(travel: number): number {
  return (MAX * travel) / (travel + MAX)
}

/** True when the touch starts inside anything scrolled away from its top, the page included. */
function scrolledAway(from: Element): boolean {
  for (let el: Element | null = from; el; el = el.parentElement) {
    if (el.scrollTop > 0) return true
  }
  return (from.ownerDocument.defaultView?.scrollY ?? 0) > 0
}

/**
 * True when the touch starts on a control that handles touch itself, below `root`: a slider, or
 * anything whose `touch-action` rules out panning down, like a drag handle.
 */
function handlesTouch(from: Element, root: Element): boolean {
  const view = from.ownerDocument.defaultView
  for (let el: Element | null = from; el && el !== root; el = el.parentElement) {
    if (el.matches('input[type="range"], [role="slider"]')) return true
    const action = view?.getComputedStyle(el).getPropertyValue('touch-action') ?? ''
    if (action && !/auto|manipulation|pan-y/.test(action)) return true
  }
  return false
}

/**
 * Refreshes a screen when it's pulled down from the top, with an indicator that says how far to
 * pull and then that it's refreshing.
 *
 * @remarks
 * `PullToRefresh` wraps the content of a screen, usually everything inside `AppShell.Main`. A
 * touch that starts while the content and the page are scrolled to the top, and moves down,
 * pulls the content down behind an indicator. Let go past the point where it arms and
 * `onRefresh` runs; the content stays down and the indicator shows the refreshing state until
 * the promise settles. Any other touch scrolls as usual.
 *
 * A touch on a control that handles touch itself never pulls: a slider, anything with a
 * `touch-action` that rules out panning down (a kiln-dnd `DragHandle` or `GridLayout` item),
 * or a drag that cancels the touch's moves once it starts (a kiln-dnd item after its press).
 *
 * It's a touch gesture, so give every other way of using the app a way to refresh too: a
 * refresh button, or refreshing when the app comes back into view. Pass `refreshing` while that
 * runs and the indicator shows the same state, and screen readers hear the same announcement.
 *
 * The gesture doesn't rely on the browser's own overscroll, so it works when a scroll container
 * sets `overscroll-behavior: none`, and in a Home Screen app where the browser's own pull to
 * refresh is missing. While a pull is under way it stops the browser's own pull to refresh and
 * its bounce.
 *
 * ## Accessibility
 *
 * While refreshing, a polite live region announces `refreshingLabel`, and the content is marked
 * `aria-busy`. The indicator itself is hidden from assistive technology. Under reduced motion,
 * the content still follows the finger, but it moves into place without sliding.
 *
 * @privateRemarks
 * Touch events, not pointer events: a touch pointer is cancelled as soon as the browser starts
 * panning, and `touch-action` can't say "pan, except down at the top". The move listener is
 * registered non-passive, so it can cancel the browser's overscroll once a pull has begun.
 * The offset goes on the root through the CSSOM (`style.setProperty`), which a strict
 * `style-src` CSP allows, and it's removed when the finger lifts so the state's CSS takes over.
 * The content has no transform while idle, so a `position: fixed` descendant keeps the
 * viewport as its containing block except during a pull or a refresh.
 */
export const PullToRefresh = forwardRef<HTMLDivElement, PullToRefreshProps>(function PullToRefresh(
  {
    onRefresh,
    refreshing = false,
    disabled = false,
    pullLabel = 'Pull to refresh',
    releaseLabel = 'Release to refresh',
    refreshingLabel = 'Refreshing',
    className,
    children,
    ...rest
  },
  ref,
) {
  const root = useRef<HTMLDivElement>(null)
  const [gesture, setGesture] = useState<'idle' | 'pulling' | 'armed'>('idle')
  const [pending, setPending] = useState(false)
  const busy = refreshing || pending
  const state: PullToRefreshState = busy ? 'refreshing' : gesture

  const latest = useLatest({ onRefresh, blocked: busy || disabled })
  const running = useRef(false)
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const refresh = useCallback(() => {
    if (running.current) return
    running.current = true
    setPending(true)
    const done = () => {
      running.current = false
      if (mounted.current) setPending(false)
    }
    void Promise.resolve()
      .then(() => latest.current.onRefresh())
      .then(done, done)
  }, [latest])

  useEffect(() => {
    const el = root.current
    if (!el) return
    let phase: 'none' | 'pending' | 'pulling' = 'none'
    let armed = false
    let startX = 0
    let startY = 0

    const release = () => {
      el.style.removeProperty('--_pull')
      el.style.removeProperty('--_progress')
      delete el.dataset.dragging
    }
    const stop = () => {
      if (phase === 'pulling') {
        release()
        setGesture('idle')
      }
      phase = 'none'
      armed = false
    }

    const onStart = (event: TouchEvent) => {
      stop()
      const touch = event.touches[0]
      const target = event.target instanceof Element ? event.target : el
      if (event.touches.length !== 1 || !touch || latest.current.blocked) return
      if (scrolledAway(target) || handlesTouch(target, el)) return
      startX = touch.clientX
      startY = touch.clientY
      phase = 'pending'
    }

    const onMove = (event: TouchEvent) => {
      if (phase === 'none') return
      const touch = event.touches[0]
      const claimed = event.defaultPrevented && !armed
      if (event.touches.length !== 1 || !touch || latest.current.blocked || claimed) {
        stop()
        return
      }
      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      if (phase === 'pending') {
        if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return
        // Up, or more across than down: it's a scroll or a swipe, so leave it to the browser.
        if (dy <= 0 || Math.abs(dx) > dy) {
          phase = 'none'
          return
        }
        phase = 'pulling'
        el.dataset.dragging = ''
      }
      if (event.cancelable) event.preventDefault()
      const distance = dy > 0 ? resist(dy) : 0
      el.style.setProperty('--_pull', `${String(distance)}px`)
      el.style.setProperty('--_progress', String(Math.min(distance / ARM, 1)))
      armed = distance >= ARM
      setGesture(armed ? 'armed' : 'pulling')
    }

    const onEnd = (event: TouchEvent) => {
      // A second finger lifting leaves a pull that `onMove` has already stopped.
      const fire = phase === 'pulling' && armed && event.type === 'touchend'
      stop()
      if (fire) refresh()
    }

    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', onEnd)
    el.addEventListener('touchcancel', onEnd)
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onEnd)
      release()
    }
  }, [latest, refresh])

  const label =
    state === 'refreshing' ? refreshingLabel : state === 'armed' ? releaseLabel : pullLabel

  return (
    <div
      ref={useMergedRefs(ref, root)}
      className={cx(styles.root, className)}
      data-state={state}
      data-disabled={disabled || undefined}
      {...rest}
    >
      <div className={styles.indicator} aria-hidden>
        {state === 'refreshing' ? (
          <Spinner label={null} className={styles.glyph} />
        ) : (
          <ChevronDownIcon className={cx(styles.glyph, styles.arrow)} />
        )}
        <span className={styles.label}>{label}</span>
      </div>
      <VisuallyHidden role="status">{state === 'refreshing' ? refreshingLabel : ''}</VisuallyHidden>
      <div className={styles.content} aria-busy={state === 'refreshing' || undefined}>
        {children}
      </div>
    </div>
  )
})

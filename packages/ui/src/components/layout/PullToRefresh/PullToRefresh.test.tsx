import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createRef } from 'react'
import { must } from '#test/must'
import { PullToRefresh } from './PullToRefresh'

function deferred() {
  let resolve: () => void = () => undefined
  let reject: (reason: unknown) => void = () => undefined
  const promise = new Promise<void>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

function setup(props: Partial<Parameters<typeof PullToRefresh>[0]> = {}) {
  const onRefresh = vi.fn(() => Promise.resolve())
  const utils = render(
    <PullToRefresh onRefresh={onRefresh} data-testid="ptr" {...props}>
      <p>Kiln 2 is at 1,180°C</p>
    </PullToRefresh>,
  )
  const root = screen.getByTestId('ptr')
  const target = screen.getByText('Kiln 2 is at 1,180°C')
  return { ...utils, root, target, onRefresh }
}

const at = (y: number, x = 100) => ({ touches: [{ clientX: x, clientY: y }] })

/** Touches down at y=100, then moves to each y in turn. Returns whether each move was cancelled. */
function pull(target: Element, ...ys: number[]): boolean[] {
  fireEvent.touchStart(target, at(100))
  return ys.map((y) => !fireEvent.touchMove(target, at(y)))
}

describe('PullToRefresh', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders its children, idle, with an empty live region', () => {
    const { root } = setup()
    expect(root).toHaveAttribute('data-state', 'idle')
    expect(screen.getByRole('status')).toHaveTextContent('')
    expect(screen.getByText('Kiln 2 is at 1,180°C')).toBeInTheDocument()
  })

  it('follows a pull down from the top, then arms', () => {
    const { root, target } = setup()
    const cancelled = pull(target, 140)
    expect(cancelled).toEqual([true])
    expect(root).toHaveAttribute('data-state', 'pulling')
    expect(root).toHaveAttribute('data-dragging')
    expect(root.style.getPropertyValue('--_pull')).toMatch(/px$/)
    fireEvent.touchMove(target, at(400))
    expect(root).toHaveAttribute('data-state', 'armed')
    expect(root.style.getPropertyValue('--_progress')).toBe('1')
  })

  it('refreshes when an armed pull is released, until the promise settles', async () => {
    const pending = deferred()
    const onRefresh = vi.fn(() => pending.promise)
    const { root, target } = setup({ onRefresh })
    pull(target, 400)
    fireEvent.touchEnd(target, { touches: [] })
    await waitFor(() => {
      expect(root).toHaveAttribute('data-state', 'refreshing')
    })
    expect(onRefresh).toHaveBeenCalledTimes(1)
    expect(root).toHaveAttribute('data-state', 'refreshing')
    expect(root).not.toHaveAttribute('data-dragging')
    expect(root.style.getPropertyValue('--_pull')).toBe('')
    expect(screen.getByRole('status')).toHaveTextContent('Refreshing')
    expect(root.lastElementChild).toHaveAttribute('aria-busy', 'true')
    await act(async () => {
      pending.resolve()
      await pending.promise
    })
    expect(root).toHaveAttribute('data-state', 'idle')
    expect(screen.getByRole('status')).toHaveTextContent('')
  })

  it('ends the refreshing state when onRefresh rejects', async () => {
    const pending = deferred()
    const { root, target } = setup({ onRefresh: () => pending.promise })
    pull(target, 400)
    fireEvent.touchEnd(target, { touches: [] })
    await waitFor(() => {
      expect(root).toHaveAttribute('data-state', 'refreshing')
    })
    expect(root).toHaveAttribute('data-state', 'refreshing')
    await act(async () => {
      pending.reject(new Error('Offline'))
      await pending.promise.catch(() => undefined)
    })
    expect(root).toHaveAttribute('data-state', 'idle')
  })

  it('springs back without refreshing when released short of arming', () => {
    const { root, target, onRefresh } = setup()
    pull(target, 140)
    fireEvent.touchEnd(target, { touches: [] })
    expect(onRefresh).not.toHaveBeenCalled()
    expect(root).toHaveAttribute('data-state', 'idle')
    expect(root.style.getPropertyValue('--_pull')).toBe('')
  })

  it('does not refresh when the touch is cancelled', () => {
    const { root, target, onRefresh } = setup()
    pull(target, 400)
    fireEvent.touchCancel(target, { touches: [] })
    expect(onRefresh).not.toHaveBeenCalled()
    expect(root).toHaveAttribute('data-state', 'idle')
  })

  it('leaves a scroll up, a sideways swipe and a small wobble to the browser', () => {
    const { root, target } = setup()
    expect(pull(target, 60, 200)).toEqual([false, false])
    expect(root).toHaveAttribute('data-state', 'idle')
    fireEvent.touchEnd(target, { touches: [] })
    fireEvent.touchStart(target, at(100, 100))
    expect(fireEvent.touchMove(target, at(120, 200))).toBe(true)
    expect(root).toHaveAttribute('data-state', 'idle')
    fireEvent.touchEnd(target, { touches: [] })
    expect(pull(target, 104)).toEqual([false])
    expect(root).toHaveAttribute('data-state', 'idle')
  })

  it('does not pull while the page or a container around the touch is scrolled down', () => {
    const { root, target } = setup()
    const scrollY = vi.spyOn(window, 'scrollY', 'get').mockReturnValue(240)
    expect(pull(target, 400)).toEqual([false])
    expect(root).toHaveAttribute('data-state', 'idle')
    fireEvent.touchEnd(target, { touches: [] })
    scrollY.mockReturnValue(0)

    const scroller = must(root.parentElement)
    vi.spyOn(scroller, 'scrollTop', 'get').mockReturnValue(80)
    expect(pull(target, 400)).toEqual([false])
    expect(root).toHaveAttribute('data-state', 'idle')
  })

  it('does not pull from a control that handles touch itself', () => {
    // jsdom drops `touch-action`, so read each element's from a data attribute instead.
    const computed = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((el) => {
      const style = computed(el)
      const action = el instanceof HTMLElement ? (el.dataset.touchAction ?? 'auto') : 'auto'
      return new Proxy(style, {
        get: (target, key) =>
          key === 'getPropertyValue'
            ? (name: string) => (name === 'touch-action' ? action : target.getPropertyValue(name))
            : (Reflect.get(target, key) as unknown),
      })
    })
    const onRefresh = vi.fn(() => Promise.resolve())
    render(
      <PullToRefresh onRefresh={onRefresh} data-testid="ptr">
        <div data-touch-action="none">
          <span>Grip</span>
        </div>
        <div data-touch-action="pan-x">Carousel</div>
        <div role="slider" aria-valuenow={40} tabIndex={0}>
          Thumb
        </div>
        <input type="range" aria-label="Target temperature" />
        <div data-touch-action="pan-y">Column</div>
      </PullToRefresh>,
    )
    const root = screen.getByTestId('ptr')
    for (const target of [
      screen.getByText('Grip'),
      screen.getByText('Carousel'),
      screen.getByText('Thumb'),
      screen.getByLabelText('Target temperature'),
    ]) {
      expect(pull(target, 400)).toEqual([false])
      expect(root).toHaveAttribute('data-state', 'idle')
      fireEvent.touchEnd(target, { touches: [] })
    }
    expect(onRefresh).not.toHaveBeenCalled()
    expect(pull(screen.getByText('Column'), 400)).toEqual([true])
    expect(root).toHaveAttribute('data-state', 'armed')
  })

  it('lets go of a pull that a nested drag claims before it arms', () => {
    const { root, target, onRefresh } = setup()
    let dragging = false
    target.addEventListener(
      'touchmove',
      (event) => {
        if (dragging) event.preventDefault()
      },
      { passive: false },
    )
    pull(target, 140)
    expect(root).toHaveAttribute('data-state', 'pulling')
    dragging = true
    fireEvent.touchMove(target, at(400))
    expect(root).toHaveAttribute('data-state', 'idle')
    expect(root.style.getPropertyValue('--_pull')).toBe('')
    fireEvent.touchEnd(target, { touches: [] })
    expect(onRefresh).not.toHaveBeenCalled()

    dragging = true
    expect(pull(target, 400)).toEqual([true])
    expect(root).toHaveAttribute('data-state', 'idle')
  })

  it('stops a pull when a second finger lands', () => {
    const { root, target } = setup()
    pull(target, 400)
    fireEvent.touchMove(target, {
      touches: [
        { clientX: 100, clientY: 400 },
        { clientX: 200, clientY: 400 },
      ],
    })
    expect(root).toHaveAttribute('data-state', 'idle')
  })

  it('ignores pulls when disabled', () => {
    const { root, target, onRefresh } = setup({ disabled: true })
    expect(pull(target, 400)).toEqual([false])
    fireEvent.touchEnd(target, { touches: [] })
    expect(onRefresh).not.toHaveBeenCalled()
    expect(root).toHaveAttribute('data-state', 'idle')
    expect(root).toHaveAttribute('data-disabled')
  })

  it('shows and announces the refreshing state from the refreshing prop', () => {
    const { root, target, onRefresh, rerender } = setup({ refreshing: true })
    expect(root).toHaveAttribute('data-state', 'refreshing')
    expect(screen.getByRole('status')).toHaveTextContent('Refreshing')
    // A pull while refreshing does nothing.
    expect(pull(target, 400)).toEqual([false])
    fireEvent.touchEnd(target, { touches: [] })
    expect(onRefresh).not.toHaveBeenCalled()
    rerender(
      <PullToRefresh onRefresh={onRefresh} data-testid="ptr" refreshing={false}>
        <p>Kiln 2 is at 1,180°C</p>
      </PullToRefresh>,
    )
    expect(root).toHaveAttribute('data-state', 'idle')
  })

  it('uses its labels', async () => {
    const pending = deferred()
    const { root, target } = setup({
      onRefresh: () => pending.promise,
      pullLabel: 'Pull for new readings',
      releaseLabel: 'Let go for new readings',
      refreshingLabel: 'Fetching readings',
    })
    const indicator = must(root.firstElementChild)
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
    pull(target, 140)
    expect(indicator).toHaveTextContent('Pull for new readings')
    fireEvent.touchMove(target, at(400))
    expect(indicator).toHaveTextContent('Let go for new readings')
    fireEvent.touchEnd(target, { touches: [] })
    await waitFor(() => {
      expect(root).toHaveAttribute('data-state', 'refreshing')
    })
    expect(indicator).toHaveTextContent('Fetching readings')
    expect(screen.getByRole('status')).toHaveTextContent('Fetching readings')
    await act(async () => {
      pending.resolve()
      await pending.promise
    })
  })

  it('forwards its ref and merges className', () => {
    const ref = createRef<HTMLDivElement>()
    render(
      <PullToRefresh ref={ref} className="custom" onRefresh={() => Promise.resolve()}>
        <p>Readings</p>
      </PullToRefresh>,
    )
    expect(ref.current).toBeInstanceOf(HTMLDivElement)
    expect(ref.current).toHaveClass('custom')
  })
})

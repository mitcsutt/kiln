import { lockScroll } from './scrollLock'

function scrim() {
  const node = document.createElement('div')
  document.body.append(node)
  return node
}

describe('lockScroll', () => {
  afterEach(() => {
    document.body.replaceChildren()
    vi.restoreAllMocks()
  })

  it('hides overflow on the root and body, and restores what was there', () => {
    document.body.style.overflow = 'scroll'
    const release = lockScroll(scrim())
    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(document.body.style.overflow).toBe('hidden')
    release()
    expect(document.documentElement.style.overflow).toBe('')
    expect(document.body.style.overflow).toBe('scroll')
    document.body.style.overflow = ''
  })

  it('keeps the page locked until the last of several locks is released', () => {
    const releaseSheet = lockScroll(scrim())
    const releaseDialog = lockScroll(scrim())
    releaseSheet()
    releaseSheet()
    expect(document.body.style.overflow).toBe('hidden')
    releaseDialog()
    expect(document.body.style.overflow).toBe('')
  })

  it('adds the scrollbar width to the body margin so the page does not shift', () => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(window.innerWidth - 15)
    document.body.style.marginRight = '8px'
    const release = lockScroll(scrim())
    expect(document.body.style.marginRight).toBe('23px')
    release()
    expect(document.body.style.marginRight).toBe('8px')
    document.body.style.marginRight = ''
  })

  it('leaves the margin alone when there is no scrollbar', () => {
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(window.innerWidth)
    const release = lockScroll(scrim())
    expect(document.body.style.marginRight).toBe('')
    release()
  })

  it('cancels wheel and one-finger touch moves on the scrim, but not zoom gestures', () => {
    const node = scrim()
    const release = lockScroll(node)
    const wheel = new WheelEvent('wheel', { cancelable: true, deltaY: 120 })
    node.dispatchEvent(wheel)
    expect(wheel.defaultPrevented).toBe(true)
    const zoom = new WheelEvent('wheel', { cancelable: true, deltaY: 120, ctrlKey: true })
    node.dispatchEvent(zoom)
    expect(zoom.defaultPrevented).toBe(false)
    const swipe = new Event('touchmove', { cancelable: true })
    Object.defineProperty(swipe, 'touches', { value: [{}] })
    node.dispatchEvent(swipe)
    expect(swipe.defaultPrevented).toBe(true)
    const pinch = new Event('touchmove', { cancelable: true })
    Object.defineProperty(pinch, 'touches', { value: [{}, {}] })
    node.dispatchEvent(pinch)
    expect(pinch.defaultPrevented).toBe(false)
    release()
    const after = new WheelEvent('wheel', { cancelable: true, deltaY: 120 })
    node.dispatchEvent(after)
    expect(after.defaultPrevented).toBe(false)
  })
})

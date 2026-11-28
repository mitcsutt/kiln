import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { must } from '#test/must'
import { AppShell } from './AppShell'

function Frame(props: { mainId?: string; sticky?: boolean }) {
  return (
    <AppShell mainId={props.mainId}>
      <AppShell.Header sticky={props.sticky}>Workspace</AppShell.Header>
      <AppShell.Sidebar aria-label="Sections" side="end">
        Projects
      </AppShell.Sidebar>
      <AppShell.Main>Open tasks</AppShell.Main>
      <AppShell.Footer>Release 2.4</AppShell.Footer>
      <AppShell.BottomBar>Tabs</AppShell.BottomBar>
    </AppShell>
  )
}

describe('AppShell', () => {
  it('renders the landmarks', () => {
    render(<Frame />)
    expect(screen.getByRole('banner')).toHaveTextContent('Workspace')
    expect(screen.getByRole('main')).toHaveTextContent('Open tasks')
    expect(screen.getByRole('complementary', { name: 'Sections' })).toHaveAttribute(
      'data-side',
      'end',
    )
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  it('renders a skip link as the first tab stop, targeting Main', async () => {
    render(<Frame />)
    await userEvent.tab()
    const skip = screen.getByRole('link', { name: 'Skip to content' })
    expect(skip).toHaveFocus()
    const main = screen.getByRole('main')
    expect(main.id).not.toBe('')
    expect(skip).toHaveAttribute('href', `#${main.id}`)
    expect(main).toHaveAttribute('tabindex', '-1')
  })

  it('uses a provided main id', () => {
    render(<Frame mainId="content" />)
    expect(screen.getByRole('main')).toHaveAttribute('id', 'content')
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute(
      'href',
      '#content',
    )
  })

  it('makes the header sticky by default and lets it opt out', () => {
    const { rerender } = render(<Frame />)
    expect(screen.getByRole('banner')).toHaveAttribute('data-sticky')
    rerender(<Frame sticky={false} />)
    expect(screen.getByRole('banner')).not.toHaveAttribute('data-sticky')
  })

  it('pads Main by default and lets it go flush', () => {
    const { rerender } = render(
      <AppShell>
        <AppShell.Main>Open tasks</AppShell.Main>
      </AppShell>,
    )
    expect(screen.getByRole('main')).not.toHaveAttribute('data-flush')
    rerender(
      <AppShell>
        <AppShell.Main flush>Open tasks</AppShell.Main>
      </AppShell>,
    )
    expect(screen.getByRole('main')).toHaveAttribute('data-flush')
  })

  it('hands nav over at lg by default, or at md when asked', () => {
    const { container, rerender } = render(<Frame />)
    expect(container.firstElementChild).toHaveAttribute('data-nav-breakpoint', 'lg')
    rerender(
      <AppShell navBreakpoint="md">
        <AppShell.Main>Open tasks</AppShell.Main>
      </AppShell>,
    )
    expect(container.firstElementChild).toHaveAttribute('data-nav-breakpoint', 'md')
  })

  it('pads the document scroller by the sticky header, and undoes it when it stops sticking', () => {
    const root = document.documentElement
    root.style.scrollPaddingBlockStart = '1rem'
    const height = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ height: 72 } as DOMRect)
    const { container, rerender, unmount } = render(<Frame />)
    const shell = must(container.firstElementChild as HTMLElement | null, 'the shell')
    expect(root.style.scrollPaddingBlockStart).toBe('72px')
    expect(shell.style.getPropertyValue('--app-shell-header-size')).toBe('72px')

    rerender(<Frame sticky={false} />)
    expect(root.style.scrollPaddingBlockStart).toBe('1rem')
    expect(shell.style.getPropertyValue('--app-shell-header-size')).toBe('')

    rerender(<Frame />)
    expect(root.style.scrollPaddingBlockStart).toBe('72px')
    unmount()
    expect(root.style.scrollPaddingBlockStart).toBe('1rem')

    height.mockRestore()
    root.style.scrollPaddingBlockStart = ''
  })

  it('reserves the bottom bar height on the shell, and clears it when the bar goes', () => {
    const height = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockReturnValue({ height: 84 } as DOMRect)
    const { container, rerender } = render(<Frame />)
    const shell = must(container.firstElementChild as HTMLElement | null, 'the shell')
    expect(shell.style.getPropertyValue('--app-shell-bottom-bar-size')).toBe('84px')

    rerender(
      <AppShell>
        <AppShell.Main>Open tasks</AppShell.Main>
      </AppShell>,
    )
    expect(shell.style.getPropertyValue('--app-shell-bottom-bar-size')).toBe('')
    height.mockRestore()
  })

  it('forwards the bottom bar ref', () => {
    const ref = { current: null as HTMLDivElement | null }
    render(
      <AppShell>
        <AppShell.BottomBar ref={ref}>Tabs</AppShell.BottomBar>
      </AppShell>,
    )
    expect(ref.current).toHaveTextContent('Tabs')
  })
})

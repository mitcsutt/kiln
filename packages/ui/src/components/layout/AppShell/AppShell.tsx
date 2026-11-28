import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  type HTMLAttributes,
} from 'react'
import { cx } from '#utils/cx'
import { useMergedRefs } from '#components/inputs/internal/refs'
import { VisuallyHidden } from '#components/layout/VisuallyHidden'
import styles from './AppShell.module.css'

const ShellContext = createContext<{ mainId: string } | null>(null)

export type AppShellNavBreakpoint = 'md' | 'lg'

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Text of the skip link rendered before everything else. Default "Skip to content". */
  skipLinkLabel?: string
  /**
   * Where navigation hands over from phone to desktop: from this breakpoint up the
   * `Sidebar` appears and the `BottomBar` is removed, so there is never a width with
   * neither. `md` (48em) or `lg` (64em, default). Pair it with the same value on
   * `BottomNav hideAbove` and header `NavLinks hideBelow`.
   */
  navBreakpoint?: AppShellNavBreakpoint
  /** Id given to `AppShell.Main` (the skip link target). Generated when omitted. */
  mainId?: string
}

/**
 * The frame of an app screen. A header, an optional sidebar, the main region, a footer and a
 * phone-only bottom bar.
 *
 * @remarks
 * `AppShell` is the outermost frame of an app: landmarks in the right order, a skip link, a sticky
 * header, and a hand-over between a phone's bottom bar and a desktop's sidebar or header nav.
 * These docs are an `AppShell`.
 *
 * ## Slots
 *
 * `AppShell.Header`, `AppShell.Sidebar`, `AppShell.Main`, `AppShell.Footer` and
 * `AppShell.BottomBar` place themselves, so their order in JSX doesn't affect the layout. Keep it
 * the same as the reading order anyway: header, sidebar, main, footer, bottom bar.
 *
 * - **Header** is sticky by default (`sticky={false}` to scroll it away). While it sticks, in-page
 *   links and `scrollIntoView` land just below it, whatever its height. Put a `Container` and an
 *   `Inline` inside.
 * - **Sidebar** appears from `navBreakpoint` up. It sits at the start of the main region
 *   (`side="end"` for the other side) on the sunken surface, a step quieter than the page, scrolls
 *   on its own, and stays below the header. Put a vertical `NavLinks` inside.
 * - **Main** is the `<main>` landmark and the skip link's target. It pads the top and the end of
 *   the page, so content never starts under the header's rule or ends flush with the bottom of
 *   the scroll, with less room on a phone, where the header and bottom bar already frame it. Lay
 *   the page out with `Page` inside a `Container`. Add `flush` when the page brings its own
 *   spacing, such as full-bleed `Section` bands, so Main adds none.
 * - **BottomBar** is pinned to the bottom of the viewport below `navBreakpoint`. It stays put
 *   while the page scrolls, and when it bounces past either end, and its background reaches the
 *   bottom edge of the screen with room for the phone's home indicator. The shell leaves room for
 *   it, so it never covers the end of the page. Put a `BottomNav` inside with `position="static"`.
 *
 * ## Navigation hand-over
 *
 * `navBreakpoint` (`md` or `lg`, default `lg`) is the one width where phone navigation gives way
 * to desktop navigation, so there's never a width with neither. Pair it with the same value on
 * `BottomNav hideAbove` and the header's `NavLinks hideBelow`.
 *
 * @privateRemarks
 * The frame of an app screen: header, optional sidebar, main, footer, and a
 * mobile-only bottom bar. Slots place themselves; order in JSX doesn't matter,
 * but keep DOM order = reading order (Header, Sidebar, Main, Footer, BottomBar).
 * `navBreakpoint` decides where the bottom bar gives way to the sidebar / header nav.
 *
 * <AppShell navBreakpoint="md">
 *   <AppShell.Header>… <NavLinks hideBelow="md">…</NavLinks></AppShell.Header>
 *   <AppShell.Main>…</AppShell.Main>
 *   <AppShell.BottomBar><BottomNav position="static" hideAbove="md">…</BottomNav></AppShell.BottomBar>
 * </AppShell>
 */
const AppShellRoot = forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  { skipLinkLabel = 'Skip to content', mainId, navBreakpoint = 'lg', className, children, ...rest },
  ref,
) {
  const generated = `app-main-${useId().replace(/[^\w-]/g, '')}`
  const id = mainId ?? generated
  return (
    <ShellContext.Provider value={{ mainId: id }}>
      <div
        ref={ref}
        className={cx(styles.shell, className)}
        data-nav-breakpoint={navBreakpoint}
        {...rest}
      >
        <VisuallyHidden as="a" href={`#${id}`} focusable className={styles.skip}>
          {skipLinkLabel}
        </VisuallyHidden>
        {children}
      </div>
    </ShellContext.Provider>
  )
})

export interface AppShellHeaderProps extends HTMLAttributes<HTMLElement> {
  /**
   * Stick to the top of the viewport while scrolling. Default `true`. While it sticks, in-page
   * links and `scrollIntoView` land below it, however tall it grows.
   */
  sticky?: boolean
}

/** The top bar: canvas-coloured, hairline below. Put a `Container` + `Inline` inside. */
const Header = forwardRef<HTMLElement, AppShellHeaderProps>(function AppShellHeader(
  { sticky = true, className, ...rest },
  ref,
) {
  const header = useRef<HTMLElement>(null)
  // While it sticks, keep two things in step with its height: the document's
  // scroll-padding-block-start, so anchor jumps land below it, and the shell's
  // --app-shell-header-size, which the sticky offset reads. Both are undone when it stops.
  useEffect(() => {
    const el = header.current
    const shell = el?.parentElement
    if (!sticky || !el || !shell) return
    const root = el.ownerDocument.documentElement
    const previous = root.style.scrollPaddingBlockStart
    const measure = () => {
      const size = `${String(el.getBoundingClientRect().height)}px`
      shell.style.setProperty('--app-shell-header-size', size)
      root.style.scrollPaddingBlockStart = size
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el)
    return () => {
      observer?.disconnect()
      shell.style.removeProperty('--app-shell-header-size')
      root.style.scrollPaddingBlockStart = previous
    }
  }, [sticky])
  return (
    <header
      ref={useMergedRefs(ref, header)}
      className={cx(styles.header, className)}
      data-sticky={sticky || undefined}
      {...rest}
    />
  )
})

export interface AppShellMainProps extends Omit<HTMLAttributes<HTMLElement>, 'id'> {
  /**
   * Drop Main's padding at the top and the end, for pages that space themselves, such as
   * full-bleed `Section` bands. Default `false`.
   */
  flush?: boolean
}

/**
 * The page's `<main>` landmark and the skip link's target, padded at the top and the end unless
 * `flush`. Its id comes from `AppShell`.
 */
const Main = forwardRef<HTMLElement, AppShellMainProps>(function AppShellMain(
  { flush = false, className, ...rest },
  ref,
) {
  const ctx = useContext(ShellContext)
  return (
    <main
      ref={ref}
      id={ctx?.mainId}
      tabIndex={-1}
      className={cx(styles.main, className)}
      data-flush={flush || undefined}
      {...rest}
    />
  )
})

export interface AppShellSidebarProps extends HTMLAttributes<HTMLElement> {
  /** Which side of Main it sits on. Logical, so it follows writing direction. Default `start`. */
  side?: 'start' | 'end'
}

/** Navigation or context beside Main. Shown from the shell's `navBreakpoint` up only (default `lg`, 64em). */
const Sidebar = forwardRef<HTMLElement, AppShellSidebarProps>(function AppShellSidebar(
  { side = 'start', className, ...rest },
  ref,
) {
  return <aside ref={ref} className={cx(styles.sidebar, className)} data-side={side} {...rest} />
})

export type AppShellFooterProps = HTMLAttributes<HTMLElement>

/** The page footer: a hairline above, quieter ink. */
const Footer = forwardRef<HTMLElement, AppShellFooterProps>(function AppShellFooter(
  { className, ...rest },
  ref,
) {
  return <footer ref={ref} className={cx(styles.footer, className)} {...rest} />
})

export type AppShellBottomBarProps = HTMLAttributes<HTMLDivElement>

/**
 * A region pinned to the bottom of the viewport on small screens and removed from the
 * shell's `navBreakpoint` up (default `lg`, 64em). It stays put while the page scrolls or
 * bounces, and its background reaches the bottom edge of the screen, padded for the home
 * indicator (`safe-area-inset-bottom`). Holds a `BottomNav position="static"` or a single
 * primary action.
 *
 * @privateRemarks
 * Fixed, not sticky: iOS rubber-band overscroll moves a sticky bar with the document. Being
 * fixed, it takes no room in the grid, so it keeps the shell's --app-shell-bottom-bar-size in
 * step with its height (0 while hidden), and the shell pads its end by that much.
 */
const BottomBar = forwardRef<HTMLDivElement, AppShellBottomBarProps>(function AppShellBottomBar(
  { className, ...rest },
  ref,
) {
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = bar.current
    const shell = el?.parentElement
    if (!el || !shell) return
    const measure = () => {
      shell.style.setProperty(
        '--app-shell-bottom-bar-size',
        `${String(el.getBoundingClientRect().height)}px`,
      )
    }
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(el, { box: 'border-box' })
    return () => {
      observer?.disconnect()
      shell.style.removeProperty('--app-shell-bottom-bar-size')
    }
  }, [])
  return <div ref={useMergedRefs(ref, bar)} className={cx(styles.bottomBar, className)} {...rest} />
})

export const AppShell = Object.assign(AppShellRoot, { Header, Main, Sidebar, Footer, BottomBar })

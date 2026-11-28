import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
} from 'react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import {
  PortalAnchorContext,
  composeRefs,
  usePortalAnchorRef,
  usePortalTheme,
} from '#components/overlays/usePortalTheme'
import { lockScroll } from '#components/overlays/scrollLock'
import { useLatest } from '#components/inputs/internal/useLatest'

/**
 * The root and scrim shared by `Dialog` and `Sheet`.
 *
 * Radix's `Dialog.Overlay` always wraps itself in `react-remove-scroll`, which injects a
 * runtime `<style>` element that a strict CSP (`style-src 'self'`) blocks. So the scrim is a
 * plain element rendered inside `Dialog.Portal` (which still mounts and unmounts it with
 * exit animations), and it locks the page with the CSP-safe `lockScroll`. The root tracks
 * the open state so the scrim can carry `data-state` as Radix's would.
 */

interface ModalState {
  open: boolean
  modal: boolean
}

const ModalStateContext = createContext<ModalState>({ open: false, modal: true })

export type ModalRootProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Root>

/** A Radix Dialog root that also shares its open state and modality with `ModalOverlay`. */
export function ModalRoot(props: ModalRootProps) {
  const { open: openProp, defaultOpen = false, modal = true, ...rest } = props
  const anchor = usePortalAnchorRef()
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const open = openProp ?? uncontrolledOpen
  const controlled = openProp !== undefined
  // Called through `props` so the newest handler runs, with `props` as its `this`.
  const propsRef = useLatest(props)
  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!controlled) setUncontrolledOpen(next)
      propsRef.current.onOpenChange?.(next)
    },
    [controlled, propsRef],
  )
  const state = useMemo(() => ({ open, modal }), [open, modal])
  return (
    <PortalAnchorContext.Provider value={anchor}>
      <ModalStateContext.Provider value={state}>
        {/* `rest` still holds `onOpenChange`; the wrapped handler below replaces it. */}
        <DialogPrimitive.Root {...rest} open={open} onOpenChange={handleOpenChange} modal={modal} />
      </ModalStateContext.Provider>
    </PortalAnchorContext.Provider>
  )
}

export interface ModalOverlayProps {
  className?: string
  /** The portal target, whose theme scope the scrim copies. */
  container?: HTMLElement | null
}

/**
 * The scrim. Render it as a child of `Dialog.Portal`, so it mounts on open and reads the theme
 * at that moment. Renders nothing for a non-modal dialog, as Radix's overlay does.
 */
export const ModalOverlay = forwardRef<HTMLDivElement, ModalOverlayProps>(function ModalOverlay(
  { className, container },
  ref,
) {
  const { open, modal } = useContext(ModalStateContext)
  const theme = usePortalTheme(container)
  const scrim = useRef<HTMLDivElement | null>(null)
  // Locked for as long as the scrim is mounted, exit animation included, as Radix's lock is.
  useEffect(() => (scrim.current ? lockScroll(scrim.current) : undefined), [])
  if (!modal) return null
  return (
    <div
      ref={composeRefs(ref, scrim)}
      className={className}
      data-state={open ? 'open' : 'closed'}
      {...theme}
    />
  )
})

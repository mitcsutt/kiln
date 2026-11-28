# 0055. Modal overlays lock scroll without a runtime style element

- **Status:** Accepted
- **Date:** 2026-11-28

## Context

Radix's `Dialog.Overlay` always wraps itself in `react-remove-scroll`, which injects a `<style>` element at runtime. An app that serves a strict Content Security Policy, `style-src 'self'` without `'unsafe-inline'`, blocks that element. Opening a `Sheet` or `Dialog` there logs a CSP violation, and the page behind the overlay keeps scrolling. An installed Home Screen web app is a typical case: it is the kind of app that ships a strict policy.

CSP blocks inline `<style>` elements and `style` attributes in markup, but not properties set through the CSSOM (`element.style`). A lock that only writes `element.style` works under the strict policy.

## Decision

- **`Sheet` and `Dialog` use Kiln's own scroll lock, not Radix's.** They render `ModalRoot` and `ModalOverlay` (`packages/ui/src/components/overlays/ModalOverlay.tsx`) in place of `Dialog.Root` and `Dialog.Overlay`. The scrim is a plain element inside `Dialog.Portal`, so Radix still mounts it and runs its exit animation, and it carries `data-state` as Radix's overlay does.
- **The lock writes `element.style` only.** `lockScroll` (`scrollLock.ts`) sets `overflow: hidden` on the root and `<body>`, pads `<body>`'s right margin by the scrollbar's width, and cancels wheel and touch moves on the scrim, letting pinch and ctrl-wheel zoom through. It saves each inline value and restores it when the last lock is released. Locks are counted per document, so nested overlays keep the page locked until all of them close.
- **New modal overlays reuse `ModalOverlay`.** Any overlay that locks the page renders `ModalOverlay` instead of a Radix overlay or a new lock, so no Kiln modal injects a `<style>` element.

## Consequences

- **Kiln owns the lock.** Fixes Radix makes to `react-remove-scroll` don't reach `Sheet` and `Dialog`. Their tests and `scrollLock.test.ts` cover the lock, the restore and nesting.
- **Some overlays still use Radix's lock.** `CommandPalette` renders `Dialog.Overlay`, a modal `DropdownMenu` and every `Select` use `RemoveScroll` too, so they still inject the style element under a strict CSP. Moving them to `ModalOverlay`, or to a lock of the same kind, is a separate change.

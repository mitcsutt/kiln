# 0054. AppShell's bottom bar is fixed, not sticky

- **Status:** Accepted
- **Date:** 2026-11-26

## Context

`AppShell.BottomBar` was `position: sticky`, the grid's last row, so it took its own room and nothing had to pad the end of Main for it. A sticky element belongs to the scrolled document, though, and iOS rubber-band overscroll moves the document's scrolled content. In an iPhone Home Screen app the bar slid out of view when the page was pulled past its top, and rode up with the end of the page when it was pushed past its bottom. The bar's docs say it's pinned to the bottom of the viewport. A static `BottomNav` inside it also padded for the home indicator, as the bar did, so the nav sat a second inset above the bottom edge.

Turning the bounce off (`overscroll-behavior: none` on the root) isn't the library's call: it changes the whole page, and WebKit has honoured it on the root unevenly across iOS releases and in Home Screen apps. Making the shell its own scroll container would stop the bounce reaching the bar, but it would move scrolling off the document, which breaks the window scroll position that routers restore, the document's scroll padding and anything listening to the window.

## Decision

- **The bar is `position: fixed`** to the bottom of the viewport, edge to edge, and pads its end by `env(safe-area-inset-bottom)` inside its own background. iOS doesn't move fixed elements with the overscroll bounce.
- **The shell reserves the bar's height.** `BottomBar` measures itself with a `ResizeObserver` and sets `--app-shell-bottom-bar-size` on the shell, which pads its end by that much, as the sticky header already does with `--app-shell-header-size`. While the bar is hidden, from `navBreakpoint` up, it measures 0. The property is set through the CSSOM, so it works under a style CSP without `'unsafe-inline'`.
- **One home-indicator inset.** When the bar holds a `BottomNav position="static"`, the nav pads for the inset on its own surface, and the bar adds none.

## Consequences

- Until the bar is measured on the client, the shell doesn't reserve its height, so the end of a server-rendered page sits under the bar until hydration.
- A fixed bar pins to the nearest ancestor that establishes a containing block for fixed elements (a transform, a filter or layout containment), so a frame that previews an `AppShell` inside a page has to provide one. The docs site's example frame does, and the Storybook stories with a bottom bar render in their own iframe on docs pages.
- iOS rubber-banding can't be reproduced in desktop WebKit or Chromium, so the stories check that the bar is fixed, stays at the viewport's bottom edge through a scroll and leaves the footer clear, but not the bounce itself.

---
'@mitcsutt/kiln-ui': minor
---

Add `PullToRefresh`, which refreshes a screen when it's pulled down from the top. Wrap the content inside `AppShell.Main` and pass `onRefresh` a function that returns a promise: the indicator says how far to pull, then shows the refreshing state until the promise settles. The gesture uses touch events and transforms rather than the browser's own overscroll, so it works in a Home Screen app and inside a scroll container with `overscroll-behavior: none`, and it adds no `<style>` tags, so a strict CSP allows it. A touch on a slider, a drag handle or anything else with a `touch-action` that rules out panning down, or a drag that has started, never pulls. Pass `refreshing` to show the same state, and the same screen reader announcement, from a refresh button or a sync the app starts itself.

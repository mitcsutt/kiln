---
'@mitcsutt/kiln-ui': patch
---

`Sheet` and `Dialog` lock page scroll without injecting a `<style>` element, so they work under a Content Security Policy of `style-src 'self'` without `'unsafe-inline'`. Before, opening one logged a CSP violation, because Radix's scroll lock adds a runtime stylesheet. The lock now sets only inline style properties on `<html>` and `<body>`, which CSP allows, and still makes room for the removed scrollbar. Wheel and touch moves on the scrim are cancelled, so the page stays put whether the document or an app shell's content region is the scroller.

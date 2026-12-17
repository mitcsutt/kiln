---
'@mitcsutt/kiln-ui': patch
---

`AppShell.BottomBar` stays put on iPhone, in Safari and as a Home Screen app. It was sticky, so rubber-band overscroll dragged it with the page: it slid out of view past the top and rode up with the end of the page past the bottom. It's now fixed to the bottom of the viewport, with its background reaching the bottom edge of the screen, and the shell pads its end by the bar's measured height, so the bar still never covers the end of Main or the footer. A `BottomNav position="static"` inside it no longer gets the home indicator's inset twice, which lifted the nav off the bottom edge over a strip of the bar's canvas.

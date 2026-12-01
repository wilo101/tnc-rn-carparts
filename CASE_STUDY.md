# TNC case study (portfolio study)

Brief: build a working Arabic car-parts shopping app from 4 Behance boards by Mohamed mashhour (Shohra).

Reference coverage: splash, welcome sheet, onboarding slide 1 and home. I designed every other screen, using the reference palette and layout language. Font: IBM Plex Sans Arabic (OFL) instead of the reference font, whose licence I did not verify.

What I built: an RTL React Native app, and a Node/SQLite API that owns accounts, cart, addresses, favourites and orders. The server computes prices and checks stock. Orders are cash on delivery on a sample catalogue, with no real merchant.

What the tests show: 12 API tests (salted passwords, lockout, owner-only cancel, double-submit, stock), 19 end-to-end steps through the app's API client, 25 Jest tests. Contrast of secondary text was measured at 5.1:1 or better against the app's fills after a fix.

What they do not show: native UI behaviour, device or emulator runs, iOS, store readiness, font scaling, screen reader use, or any hosted deployment. Differences from the reference are in the screens I added and in the font.

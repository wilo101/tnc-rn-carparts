# TNC: reference coverage

The reference (Mohamed mashhour / Shohra, Behance) has 4 boards: t1 to t4. Only the app screens on t1 to t3 matter; most of this app is my own design on the reference palette.

| Board | Shows | In this build |
|---|---|---|
| t1 | Cover: hand holding phone with the Home screen | Presentation only. The Home screen it shows is built (see t2). |
| t2 | Splash, welcome sheet (phone / email / Google / Apple), onboarding slide 1, Home (greeting, car picker, offers, brand row, "know the price" banner, brand tabs with product grid, bottom bar) | Splash, Welcome, Onboarding, Home, Cats, car picker and quote screens built. Phone and email sign-in work against the sample server. Google and Apple buttons are shown and say "not available right now": no provider credentials exist. Offer discounts and prices come from the sample catalogue, not a real merchant. |
| t3 | Colour palette (#011B40, #82CAFF, #E6E8EC, #FFFFFF) and Arabic font | Palette used. Font is IBM Plex Sans Arabic (OFL) because the reference font (itf Huwiya) licence was not verified. |
| t4 | Thank you / contact | Not an app screen. Not reproduced. |

## Screens I added (not in the reference)
Product, Cart, Address form, Orders (cancel), Favourites, Profile, Notifications, Server settings.

## Not available (stated on screen)
Card payment (cash on delivery only), Google and Apple sign-in, any real merchant or shipping.

## Not verified
Device or emulator runtime, iOS, store build, font scaling, screen reader, deployment. Screenshots are from a web preview of the same components.

## Platform layer (added)
- Redux Toolkit holds app data (`src/redux.ts`). TypeScript throughout.
- SQLite via op-sqlite (`src/db.ts`): an on-device catalogue cache (real `product` table, written in a transaction with rollback) so parts can be browsed with no connection. The cart, orders, addresses and favourites stay on the server and are not cached, so they need a connection. The SQLite file is not encrypted (catalogue only, no personal data). Jest runs the same code on Node's built-in SQLite. The web preview has no cache.
- Payment: `PaymentGateway` and `TestGateway` (`src/gateway.ts`). Checkout now offers a card option labelled as a test gateway: the order total is charged through it on the phone first, then the order is posted with method `test_card` and the test reference. The server accepts only a `test_` reference and does not verify the charge (it cannot: the gateway is local), and it does not store the reference. A decline shows its message and posts nothing. No real provider, card data or network payment is involved.
- Tests: 31 Jest tests (5 new platform tests, 1 new checkout flow for approve and decline) and 13 API tests (1 new, with extra checks that `test_card` needs a test reference).
- Not present: React Navigation (own stack), push or local notifications, tablet layout, Firebase or a real payment provider. The server is plain HTTP in this build. Nothing is tested on a device.

# TNC: reference coverage

The reference (Mohamed mashhour / Shohra, Behance) has 4 boards: t1 to t4. Only the app screens on t1 to t3 matter; most of this app is my own design on the reference palette.

| Board | Shows | In this build |
|---|---|---|
| t1 | Cover: hand holding phone with the Home screen | Presentation only. The Home screen it shows is built (see t2). |
| t2 | Splash, welcome sheet (phone / email / Google / Apple), onboarding slide 1, Home (greeting, car picker, offers, brand row, "know the price" banner, brand tabs with product grid, bottom bar) | Splash, Welcome, Onboarding, Home, Cats, car picker and quote screens built. Google and Apple buttons are shown and say "not available right now": no provider credentials exist. |
| t3 | Colour palette (#011B40, #82CAFF, #E6E8EC, #FFFFFF) and Arabic font | Palette used. |
| t4 | Thank you / contact | Not an app screen. Not reproduced. |

## Screens I added (not in the reference)
Product, Cart, Address form, Orders (cancel), Favourites, Profile, Notifications, Server settings.

## Not available (stated on screen)
Card payment (cash on delivery only), Google and Apple sign-in, any real merchant or shipping.

## Notes
Screenshots are from a web preview of the same components.

## Platform layer (added)
- Redux Toolkit holds app data (`src/redux.ts`). TypeScript throughout.
- SQLite via op-sqlite (`src/db.ts`): an on-device catalogue cache (real `product` table, written in a transaction with rollback) so parts can be browsed with no connection. The cart, orders, addresses and favourites stay on the server and are not cached, so they need a connection. The SQLite file is not encrypted (catalogue only, no personal data). Jest runs the same code on Node's built-in SQLite. The web preview has no cache.
- Payment: `PaymentGateway` and `TestGateway` (`src/gateway.ts`). The server accepts only a `test_` reference and does not verify the charge (it cannot: the gateway is local), and it does not store the reference. A decline shows its message and posts nothing.
- Not present: React Navigation (own stack), push or local notifications, tablet layout, Firebase or a real payment provider. The server is plain HTTP in this build.

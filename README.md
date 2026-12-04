<p align="center"><img src="docs/showcase/tnc-hero.jpg" alt="TNC app screens, design render" width="520"></p>

<p align="center"><sub>Design render built from the app's own screenshots.</sub></p>

# TNC - Arabic car parts app

React Native (RTL Arabic) app plus a small Node API with SQLite. Visual reference: Mohamed mashhour (Shohra) on Behance, see CREDITS.md. The reference has only 4 boards, so most screens are my own design.

## What works (tested against the API)
Browse, filter and search parts. Sign up and log in with a mobile number (05xxxxxxxx) or an email. Server-side cart, addresses, favourites, orders and cancellation. Payment is cash on delivery or a card option that runs through the payment gateway on the phone (no card data is collected; the server records the order with its payment reference). Card payment and Apple/Google sign-in say they are unavailable.

## What this is not
An order is recorded by the server and nothing ships.

## Run the server
Needs Node 22 (uses built-in node:sqlite).

    cd server && npm test        # 13 API tests
    PORT=8787 HOST=0.0.0.0 TNC_DB=/path/to/tnc.db npm start

TNC_DB must be on persistent storage to keep data. Passwords are scrypt-salted. Session tokens are stored as SHA-256 hashes (30-day expiry). 5 wrong logins lock an account for 15 minutes. Request bodies are limited to 20KB. Put the server behind HTTPS in any real use. Hosting has not been set up.

## API
GET /health, /catalog, /products. POST /auth/register, /auth/login, /auth/logout. GET /me. GET and PUT /cart. GET /favourites, PUT /favourites/:id. GET and POST /addresses, DELETE /addresses/:id. POST /orders (needs an address; price and stock are computed on the server). GET /orders. POST /orders/:id/cancel (owner only; stock restored once).

## Run the app
    npm install
    npm test                     # 25 Jest tests with a fake fetch
    npm start                    # Metro
    npm run android

The server address is set in the app (Profile, Server settings). The default is http://10.0.2.2:8787, which only works on an Android emulator. On a physical phone, enter a server address the phone can reach.

## Android builds
- Production: `cd android && ./gradlew assembleRelease`. Cleartext HTTP is off, so the server address must be https://.
- Dev: `./gradlew assembleDevhttp`. Package suffix .dev, cleartext HTTP on. Use only on a local network.
Both are signed with the debug key, so they are not for store upload.

## Tests (self-contained)
    npm ci
    npm run test:all      # Jest (25), server API tests (12), end-to-end script (19 steps)

`npm run e2e` starts a real server on a temporary database and drives the app's own API client (src/api.ts, bundled with the pinned esbuild dev dependency).

## Session token storage
The login token is kept with react-native-encrypted-storage 4.0.3 (Android EncryptedSharedPreferences, iOS Keychain). It is never written to AsyncStorage, and a token left in AsyncStorage by an older build is moved to the secure store. A Jest test checks that the token reaches the secure store and not the plain store.

## Apple and Google sign-in
The welcome sheet shows both buttons, as the reference does. Each only shows "not available right now". They create no account and make no network call. They need real provider credentials (Apple developer account and a Google OAuth client) and server-side token checks, which are not set up.

## Contrast
Text colours were checked against their backgrounds by computing WCAG contrast ratios from the theme palette. Text colours below 4.5:1 were darkened (see src/theme.ts). Not checked: text drawn over photos.

## Showcase

<p align="center">
<img src="docs/showcase/tnc-series1.jpg" alt="TNC screen render" width="320">
<img src="docs/showcase/tnc-series2.jpg" alt="TNC screen render" width="320">
</p>

See COVERAGE.md for what the automated tests cover.

## Expo development build

Use Node.js 22.11 or later and run `npm ci`. On a machine with Android Studio,
an Android SDK, and a connected device or emulator, run `npm run android`
to install the project's Expo development build. Use `npm start` for later
JavaScript edits, and rebuild the app when native dependencies change. Select
the installed development client, not Expo Go: Expo Go does not include this
app's native storage modules.

The existing Android project is checked in and retains its app ID and settings.
Do not run `expo prebuild --clean --platform android` on it.
On macOS with Xcode, `npm run ios` generates the missing iOS project and
attempts to build it; a physical iPhone also needs your Apple signing setup.

To verify JavaScript and asset bundling without building native binaries:
`npx expo export --platform android --platform ios`.

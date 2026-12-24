# ACE IT — over-the-air updates

This native Expo app is configured to use EAS Update. Once the first APK/IPA is built with Expo Updates embedded, compatible JavaScript, UI, and bundled-asset changes can be published without asking users to reinstall.

## One-time setup

1. Sign in to an Expo account: `npx eas-cli login`.
2. Create/link the EAS project from this folder: `npx eas-cli init`.
3. Add these GitHub Actions repository secrets: `EXPO_TOKEN` (an Expo access token) and `EXPO_PROJECT_ID` (the EAS project UUID). Set the same `EXPO_PROJECT_ID` in the environment used for EAS builds.
4. Install dependencies with `npm install` and run `npx expo install --fix` if Expo reports a package-version mismatch.
5. Build the first installable Android APK: `npx eas-cli build --platform android --profile preview`. For store releases use the production profile. iOS distribution requires Apple signing credentials.
6. Install that first build on the phone. Existing users can then receive compatible OTA updates.

## Publishing code changes

After the first compatible APK/IPA is installed, every push to `native-mobile-ota` that changes `mobile/**` automatically runs the GitHub Action and publishes to the `production` channel. You can also publish manually from `mobile`: `npm run update:production -- --message "Describe change"`.

Production builds listen to the `production` channel; preview builds listen to `preview`. Updates are checked on app launch and applied on a subsequent launch.

## What still needs a new binary

Changes to native dependencies, permissions, app identifiers, Expo SDK/native configuration, or other native code require a new APK/IPA. OTA updates are only delivered to builds with a matching runtime version.

## Current status

The update channels and runtime policy are configured in this branch. The EAS project UUID, Expo account sign-in, and first native build are still required before this becomes a working phone installation. The native app now includes the splash and asset selector, a multi-asset market desk with an expanded 100+ instrument reference universe, search and watchlist, paper portfolio and order history, an instrument detail sheet with timeframe controls and configurable MARKET/LIMIT/SL paper tickets, and a dedicated real-estate browser with filters, sorting, saved listings and detail view. The chart in the native detail sheet is explicitly illustrative; live quotes, exchange depth and broker execution are not connected. This remains a staged native port, not yet a complete one-to-one port of every dashboard widget, drawer, news/event/IPO flow, options/futures tools, and original asset. The latest ZIP remains the source of truth for remaining work.


## Latest native-port increment

- Added a native Commodities asset selector with the four commodity instruments present in the supplied ZIP (Gold, Crude Oil, Silver and Natural Gas).
- Added a compact, horizontally scrollable market snapshot to the native market desk for Indian indices and US indices. The values are clearly labelled as ZIP reference/illustrative values, not live quotes.
- Fixed a duplicate comma in the native market seed array that would have caused a TypeScript parse failure.
- The native market universe currently includes the original starter instruments plus the expanded native rows; it is still a partial port of the ZIP's 202-instrument universe.
- This increment has been committed, but no Android APK build or device test has been run yet.

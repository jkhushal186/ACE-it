# ACE IT — Native mobile app

This folder contains the Android and iOS React Native application. The product remains a native Android/iOS app. An optional browser preview target is provided only so the UI can be reviewed in a desktop browser; it does not replace the native app.

## Run locally

1. Install Node.js 22.13+.
2. From this folder run `npm install`.
3. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` to the HTTPS base URL of the ACE IT market-data API.
4. Run `npx expo start` and open the project in an Android or iOS development build.

## Important product boundary

The current app is a native mobile front end. The existing repository's order handling is local demo logic, not a connected broker/exchange execution service. All order actions must remain paper-trading/demo until a regulated broker partner, authenticated API, KYC, order validation, audit trail, and security review are integrated. Yahoo Finance quote data is indicative only and must not be used as an execution or settlement source.

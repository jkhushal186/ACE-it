# ACE IT — over-the-air updates

This native Expo app is configured to use EAS Update. Once the first APK/IPA is built with Expo Updates embedded, compatible JavaScript, UI, and bundled-asset changes can be published without asking users to reinstall.

## One-time setup

1. Sign in to an Expo account: `npx eas-cli login`.
2. Create/link the EAS project from this folder: `npx eas-cli init`.
3. Copy the EAS project UUID from the generated Expo config / dashboard and set it as `EXPO_PROJECT_ID` in the build environment.
4. Install dependencies with `npm install` and run `npx expo install --fix` if Expo reports a package-version mismatch.
5. Build the first installable Android APK: `npx eas-cli build --platform android --profile preview`. For store releases use the production profile. iOS distribution requires Apple signing credentials.
6. Install that first build on the phone. Existing users can then receive compatible OTA updates.

## Publishing code changes

From the `mobile` directory:
- Preview: `npm run update:preview -- --message "Describe change"`
- Production: `npm run update:production -- --message "Describe change"`

Production builds listen to the `production` channel; preview builds listen to `preview`. Updates are checked on app launch and applied on a subsequent launch.

## What still needs a new binary

Changes to native dependencies, permissions, app identifiers, Expo SDK/native configuration, or other native code require a new APK/IPA. OTA updates are only delivered to builds with a matching runtime version.

## Current status

The update channels and runtime policy are configured in this branch. The EAS project UUID, Expo account sign-in, first native build, and faithful port of the latest ACE IT ZIP UI are still required before this becomes a working phone installation. The current Expo screen is still the earlier starter screen; it is not yet the ZIP UI.

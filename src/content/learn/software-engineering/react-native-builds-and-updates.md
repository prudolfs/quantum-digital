## Build, submit, and update

Expo Build produces native artifacts. Expo Submit uploads eligible artifacts to store workflows, where distribution or review still needs to be handled. Expo Update delivers compatible JavaScript and assets to binaries already configured to receive updates. Native libraries, entitlements, and config changes that alter the native runtime require a new binary. [Expo Services](https://docs.expo.dev/eas/) · [Runtime versions](https://docs.expo.dev/eas-update/runtime-versions/)

Define development, internal preview, and production profiles in `eas.json`. Set distinct preview and production channels. Configure a runtime version policy, then test updates with preview binaries before a wider rollout. A channel identifies an update stream for a build. Runtime versions determine which updates are compatible. When an update fails, restore a compatible release or publish a fix. Consider whether database migrations or on-disk changes affect rollback. [Build configuration](https://docs.expo.dev/build/eas-json/) · [Deploy updates](https://docs.expo.dev/eas-update/deployment/)

## Keep trust boundaries clear

Treat `EXPO_PUBLIC_*` values as public client configuration. Build-time secrets can help CI and signing, but a value compiled into the app remains readable by clients. Store credentials with a platform-backed store when needed and enforce session validity on the server. Keep server secrets, private signing keys, and privileged backend credentials outside the client bundle. Android’s R8 optimization and obfuscation affect artifact size and symbolication. Keep mapping files for release diagnostics. [Expo environment variables](https://docs.expo.dev/guides/environment-variables/) · [Expo Build Properties](https://docs.expo.dev/versions/latest/sdk/build-properties/)

<!-- learn:experiment react-native-builds-and-updates -->

## Example · Separate preview and production builds

This `eas.json` is a starting point for a linked Expo project. Install `expo-dev-client` for the development profile. Configure update channels and runtime policy with Expo Update before using the preview or production channels for updates.

```json
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview"
    },
    "production": {
      "channel": "production"
    }
  }
}
```

Use a local development build with `npx expo run:ios` or `npx expo run:android` when you have the native toolchain. Use a configured Expo Build profile when you want a cloud build. Run `npx expo install --check` and `npx expo-doctor` when upgrading the SDK or native dependencies to check compatibility.

## Export and serve web routes

Expo Router can export a browser SPA, build-time static pages, or request-time server output. The SDK 58 default template uses server output. Choose static output for public pages known ahead of time, including explicitly generated dynamic paths. Use server output where request-time data or server endpoints are needed, and deploy to a compatible host. Give browser-only or native-only libraries separate platform files when import-time behavior differs. [Static rendering](https://docs.expo.dev/router/web/static-rendering/) · [Server rendering](https://docs.expo.dev/router/web/server-rendering/) · [Expo Hosting](https://docs.expo.dev/eas/hosting/get-started/)

Run `npx expo export --platform web` to validate the production bundle. Test direct navigation and reloads in the deployed hosting mode as well as normal in-app links.

## Example setup

Use the practice project from [Expo, native components, and layout](/learn/software-engineering/react-native-expo-and-native-layout) and follow the file and dependency instructions in this lesson.

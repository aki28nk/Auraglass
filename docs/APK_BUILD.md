# Building an APK (AkiToolkit)

Current release: **v1.6.10.1** (`versionCode 17`, `versionName "1.6.10.1"`).

This environment can build the **web app**, but it does **not** have Android build tools installed (`java/gradle/android sdk` missing), so a local APK build cannot be completed here directly.

## Option A (Recommended): GitHub Actions cloud build
A workflow is included:
- `.github/workflows/android-debug-apk.yml`

Steps:
1. Push this repo to GitHub (branch `main` or run manually via Actions).
2. Open **Actions → Android Debug APK → Run workflow**.
3. Download the `akitoolkit-debug-apk` artifact (`AkiToolkit-v1.6.10.1.apk`) or the GitHub Release asset (`AkiToolkit.apk` on release `v1.6.10.1`).

## In-app updates
The app checks `version.json` in the repository root on launch, when it returns to the foreground, and when it comes back online (raw GitHub, then jsDelivr fallback).
When `version.json` contains a higher version than the installed app, an “Update available” popup appears (and the same updater is available under **Settings → App Updates**).
“Update now” now updates **inside the app**:
1. The native `AppUpdater` plugin (`frontend/android/app/src/main/java/com/akitoolkit/app/AppUpdaterPlugin.java`) asks Android for install permission if needed and opens the “Install unknown apps” screen; the download resumes automatically when you return.
2. It downloads the APK from GitHub Releases in the background (with progress) and verifies that the file is a real `com.akitoolkit.app` APK.
3. It hands the APK to Android's system package installer through `FileProvider`, so you just tap **Update / Install**.
The APK to download is:
`https://github.com/aki28nk/Auraglass/releases/latest/download/AkiToolkit.apk`.

On a plain web build the button falls back to opening the download URL in the browser.

### Update signing (important)
Android only installs an update over an existing app when both APKs are signed with the **same key**.
Earlier CI builds used an ephemeral debug keystore that changed on every run, so updating failed with a package conflict.
All builds now sign with the committed keystore `frontend/android/keystore/akitoolkit-release.p12`
(`signingConfigs.release` in `frontend/android/app/build.gradle`, shared by `debug` and `release`).
**Never replace, delete or regenerate this keystore**, or installed apps will stop accepting updates (users would have to uninstall first).
It is intended for personal side-loading; keep the password safe and use a private keystore if you ever publish on Google Play.
The workflow verifies the APK signature with `apksigner` before publishing.

Every push to `main` (or manual workflow run on `main`) builds the APK and publishes it as a GitHub Release tagged `v<versionName>` with the asset `akitoolkit-debug.apk`. A copy is also uploaded as the `akitoolkit-debug-apk` workflow artifact.

To publish a newer release later:
1. Bump `APP_VERSION` in `frontend/src/lib/store.ts`.
2. Bump `versionCode` / `versionName` in `frontend/android/app/build.gradle` (`versionCode` must increase by at least 1).
3. Bump the root and frontend `package.json` versions.
4. Update `version.json` (`version` and `notes`; keep `url` as the `releases/latest/download/akitoolkit-debug.apk` link).
5. Push to `main`. The workflow builds the APK, signs it with the stable key, creates release `v<versionName>` and publishes `AkiToolkit.apk` (and a legacy `akitoolkit-debug.apk` copy); installed apps then auto-detect the new version.
6. Update from the in-app “Update now” popup or **Settings → App Updates**.

## Option B: Build locally on a machine with Android Studio/SDK
Prereqs: Node 20+, pnpm, JDK 17, Android SDK + platform tools.

From `akitoolkit/`:
```bash
pnpm install
pnpm --filter @akitoolkit/frontend build
cd frontend
npx cap add android   # first time only
npx cap sync android
cd android
./gradlew assembleDebug
```
APK output:
`frontend/android/app/build/outputs/apk/debug/app-debug.apk`

## Option C: Try on-device (Termux/Android) – experimental
You would need to install an Android toolchain in this environment (not present now):
- `pkg install openjdk-17 gradle` (may be possible)
- Android SDK/commandline-tools + build-tools + platform (large; may be difficult on-device)

If you want, I can attempt an on-device setup, but cloud build (Option A) is the most reliable.

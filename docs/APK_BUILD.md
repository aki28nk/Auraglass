# Building an APK (AkiToolkit)

Current release: **v1.4.0** (`versionCode 4`, `versionName "1.4.0"`).

This environment can build the **web app**, but it does **not** have Android build tools installed (`java/gradle/android sdk` missing), so a local APK build cannot be completed here directly.

## Option A (Recommended): GitHub Actions cloud build
A workflow is included:
- `.github/workflows/android-debug-apk.yml`

Steps:
1. Push this repo to GitHub (branch `main` or run manually via Actions).
2. Open **Actions → Android Debug APK → Run workflow**.
3. Download the `akitoolkit-debug-apk` artifact (`akitoolkit-v1.4.0-debug.apk`).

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

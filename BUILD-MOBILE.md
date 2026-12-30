# Building the Android and iOS apps yourself

Everything here runs on your own computer, with no AI and no tokens.

| | Android | iOS |
|---|---|---|
| File you get | `.apk` (share directly) or `.aab` (Play Store) | `.ipa` |
| Computer | Windows or Mac | **Mac only** |
| Cost to test | Free | Free on your own iPhone (the app expires after 7 days) |
| Cost to publish | Google Play developer account, one-time fee | Apple Developer Program, yearly fee |
| Can you just send the file to someone? | Yes | No, use TestFlight or the App Store |

---

## Android

### What you need (already installed on the Windows PC used for the first build)

- Node.js 20 or newer
- Android Studio, with **Android SDK Platform 35** (Android Studio → SDK Manager)
- **Java (JDK) 21.** Don't use the one inside Android Studio: this version bundles Java 25, which the project's Gradle 8.11.1 doesn't support.
- `android/local.properties`, which tells Gradle where the SDK is. It isn't in Git. On a new PC, create it with this line, using your own user name:
  ```
  sdk.dir=C\:/Users/YOUR_USER/AppData/Local/Android/Sdk
  ```

### Build the APK

Open PowerShell in the project folder and run:

```powershell
# Only the first time, or when package.json changes
npm ci

# 1. Use Java 21 (needed in every new PowerShell window)
$env:JAVA_HOME = "C:\Program Files\Android\openjdk\jdk-21.0.13.1"

# 2. Build the web app and copy it into the Android project
npm run build:android

# 3. Build the APK
cd android
.\gradlew.bat assembleDebug
cd ..

# 4. Copy it to Downloads
Copy-Item android\app\build\outputs\apk\debug\app-debug.apk "$env:USERPROFILE\Downloads\ElSombreroDeJalisco.apk"
```

Wait for `BUILD SUCCESSFUL`. Yellow `WARNING` lines are fine. The first build on a computer takes several minutes; later ones are much faster.

**Changed something in `src/`?** Always repeat step 2 before step 3, or the APK will contain the old version.

### Or with buttons, in Android Studio

1. Run `npm run build:android`, then `npm run open:android`.
2. First time only: Settings → Build, Execution, Deployment → Build Tools → Gradle → **Gradle JDK** → choose Java 21.
3. If it offers to upgrade the Android Gradle Plugin, decline.
4. Use the Build menu to generate the APK. It lands in `android/app/build/outputs/apk/debug/`.

### Install it on a phone

1. Send the APK by Drive, USB or WhatsApp (as a document). Gmail blocks APK files.
2. Open it on the phone and allow "Install unknown apps".

Google is adding developer verification for apps installed outside the Play Store. It started in Brazil, Indonesia, Singapore and Thailand on September 30, 2026, and is planned worldwide for 2027. Current status: <https://developer.android.com/developer-verification>

### Release version (Play Store)

The debug APK is for testing. The Play Store needs a release build signed with your own key.

1. Create the key, once:
   ```powershell
   & "$env:JAVA_HOME\bin\keytool.exe" -genkeypair -v -keystore android\app\release.jks -alias elsombrero -keyalg RSA -keysize 2048 -validity 10000
   ```
   **Back up this file and its password somewhere safe.** You need the same key for future updates. Git ignores it, so Git is not a backup.
2. Create `android/keystore.properties` (also ignored by Git):
   ```
   storeFile=release.jks
   storePassword=YOUR_PASSWORD
   keyAlias=elsombrero
   keyPassword=YOUR_PASSWORD
   ```
3. In `android/app/build.gradle`, increase `versionCode` by 1 for every upload, and set `versionName` to the version people see.
4. Run steps 1 and 2 of "Build the APK", then:
   ```powershell
   cd android
   .\gradlew.bat bundleRelease     # Play Store: app\build\outputs\bundle\release\app-release.aab
   .\gradlew.bat assembleRelease   # Direct sharing: app\build\outputs\apk\release\app-release.apk
   cd ..
   ```

**Before publishing:** since August 31, 2026, Google Play requires new apps and updates to target Android 16 (API 36). This project targets 35 (`android/variables.gradle`), so it must be upgraded and retested first. Sharing the APK directly is not affected.

A phone with the debug version must uninstall it before installing the release version, because the signatures differ.

---

## iOS

These steps have **not been tested yet**, because they need a Mac.

### What you need

- A Mac with **Xcode 26 or newer**, which Apple requires for uploads since April 28, 2026
- Node.js 20 or newer
- CocoaPods: `brew install cocoapods`
- An Apple ID. TestFlight and the App Store also need a paid Apple Developer Program membership.

No Mac? Options are borrowing one, renting a cloud Mac, or a build service with Macs, such as Codemagic or GitHub Actions. You still need the paid Apple membership to distribute the app.

### Prepare the project

In Terminal, in the project folder:

```bash
npm ci               # only the first time, or when package.json changes
npm run build:ios    # builds the web app, copies it and installs the pods
npm run open:ios     # opens Xcode
```

In Xcode, first time only: select the **App** project → **App** target → **Signing & Capabilities** → tick "Automatically manage signing" and choose your team.

### Try it on your own iPhone

1. Connect the iPhone by cable and turn on Developer Mode (Settings → Privacy & Security).
2. Pick the iPhone at the top of Xcode and press **Run** (▶).
3. If the iPhone doesn't trust the app, go to Settings → General → VPN & Device Management.

### Send it to other people (TestFlight or App Store)

1. Create the app in <https://appstoreconnect.apple.com> with the bundle ID `com.elsombrerodejalisco.app`.
2. In Xcode, under the target's **General** tab, increase **Build** for every upload.
3. Choose "Any iOS Device" at the top, then **Product → Archive**.
4. In the window that opens: **Distribute App** → App Store Connect.
5. In App Store Connect, invite testers through TestFlight or submit the app for review.

---

## App icon

The icon and splash screen on both platforms come from `src/assets/img/logo.png`. After replacing that file, run:

```
npm run assets:generate
```

Then build again. To change the white background, edit `BACKGROUND` in `scripts/prepare-icon.mjs`. If a phone still shows the old icon, uninstall the app and install it again.

## Push notifications

They are turned off because Firebase isn't set up. To turn them on:

1. Create a Firebase project and add the Android app `com.elsombrerodejalisco.app`.
2. Put `google-services.json` in `android/app/`.
3. Set `pushEnabled: true` in both files in `src/environments/`. This flag covers iOS too, so finish the iOS setup in `README.md` before shipping an iOS build.

Without `google-services.json`, turning on `pushEnabled` makes the Android app crash.

## Common problems

| Message | Solution |
|---|---|
| `PKIX path building failed` | The antivirus (Avast) is inspecting downloads. Add `systemProp.javax.net.ssl.trustStoreType=Windows-ROOT` to `C:\Users\YOUR_USER\.gradle\gradle.properties` (create the file if needed). |
| `Unsupported class file major version` | Wrong Java. Repeat step 1 (`JAVA_HOME`). |
| `SDK location not found` | `android/local.properties` is missing. |
| `Read timed out` while downloading Gradle | Slow connection. Run it again, or raise `networkTimeout` in `android/gradle/wrapper/gradle-wrapper.properties`. |
| `exceeded maximum budget` as an **ERROR** | Styles or code grew past the limit. Raise `maximumError` in `angular.json`. |
| "App not installed" on the phone | Uninstall the previous version first. |
| The app shows old content | Run `npm run build:android` again before Gradle. |

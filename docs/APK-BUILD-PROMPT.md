# Prompt: build the Ntoma Android APK

Copy everything below the line into a fresh agent session that has a working
Android toolchain (JDK 17+, Android SDK, Gradle) and network access. This
environment cannot build an APK — there is no Android SDK, no Gradle and no
emulator — which is why this is a handoff prompt rather than a build.

---

## Your task

Wrap the existing Ntoma web app in a Capacitor Android shell and produce a
signed-ready APK (and AAB) that can be installed on a real phone and tested in
an emulator. **Do not rewrite the app.** It is a completed, tested vanilla
JS PWA; the job is packaging and the native integration points listed below.

## What already exists

Repo: `Jacinth-19/Ntoma`, branch `main`, commit `659753a`.

- `dist/` — the built web app. Committed deliberately. This is the web root.
- Build: `npm run build` (esbuild, writes `dist/`), `npm run serve` (port 8099).
- Tests: `npm run test:all` → wiring audit, 57 unit, 44 gateway, 57 DOM,
  7 journey. **All of these must still pass after your changes.**
- Icons ready for Android: `android/play-icon-512.png` (512×512, no alpha, no
  rounded corners — Play requires this) and
  `android/play-feature-1024x500.png`.
- Backend is live: Supabase `rpvgbmbarzsbelhbzxni` (RLS enabled, 10 tables,
  12 functions, account deletion tested against real rows).
- AI gateway: Cloudflare Worker. **Not deployed yet** — see "Blockers" below.

### Architectural facts you must not break

- **Hash routing only.** All navigation is `#page`, e.g. `#home`, `#create`.
  This is why a WebView works with `file://`-style loading and why there is no
  server rewrite requirement. Do not introduce path-based routing.
- **CSP is enforced by meta tag** in `app/public/index.html` AND by headers in
  `scripts/serve.mjs`. It allows exactly: `'self'`, `data:`, `blob:`,
  `https://*.supabase.co`, and the gateway origin. If you add plugins that
  inject new origins, update both places or the app silently breaks.
- **No inline scripts.** `script-src 'self'` only. Do not add inline JS.
- **Photos are resized in-browser** via canvas before upload. No native image
  code needed, but WebView canvas performance matters on low-end phones.
- **PDF is generated in JS** (`app/src/core/pdf.js`) and delivered as a blob
  download. This is the first thing that breaks in a WebView — see task 3.

## Tasks, in order

### 1. Add Capacitor and a working Android project

```bash
npm install --save-dev @capacitor/cli
npm install @capacitor/core @capacitor/android
npx cap init "Ntoma" "com.ntoma.app" --web-dir=dist
npx cap add android
npx cap sync
```

Requirements:

- `appId` **must** be a real reverse-domain you control. `com.ntoma.app` is a
  placeholder — Play will reject a package name you cannot prove ownership of,
  and it cannot be changed after the first upload. Confirm with the owner first.
- Target **Android 14 (API 34)** minimum compileSdk; `minSdkVersion` 23.
- Set `android:windowSoftInputMode="adjustResize"` so the keyboard does not
  cover form fields.
- Portrait lock is intentional (the app is portrait-first), but the CSS already
  has a landscape layout — keep `android:screenOrientation="unspecified"` if you
  want landscape to work, and verify it does.

### 2. Serving the app inside the WebView

Capacitor serves `dist/` from `https://localhost` on Android by default, which
satisfies the CSP's `'self'`. **Verify this** — if the app shows a blank screen,
the cause is almost always CSP or a missing asset path, not JavaScript.

Add to `capacitor.config.json`:

```json
{
  "server": { "androidScheme": "https" },
  "android": { "allowMixedContent": false }
}
```

Do **not** point `server.url` at the remote Pages URL. That would make the app a
remote-controlled shell, which Play treats as a webview wrapper and can reject;
it also means an offline user gets a blank screen.

### 3. Native integration — the parts that are genuinely broken in a WebView

These are the real work. The app currently assumes a browser.

**a. File downloads (critical).**
`app/src/core/export.js` uses `<a download>` with a blob URL. In an Android
WebView **this does nothing** — no error, no file. The tailor sheet PDF and the
preview PNG are core features. Required:

- Install `@capacitor/filesystem` and `@capacitor/share`.
- Detect native (`window.Capacitor?.isNativePlatform?.()`).
- Write the bytes to `Directory.Cache`, then open the system share sheet so the
  person can send it to WhatsApp, email, or Files — which is what a tailor
  actually needs. Optionally also `Directory.Documents`.
- Keep the browser path unchanged so the web build still works. Tests must cover
  both branches.

**b. Camera capture.**
The file inputs currently have `accept="image/jpeg,image/png,image/webp"` and
**no `capture` attribute**, so Android offers the gallery chooser. That is
acceptable and safe. If you add `capture="environment"` for direct camera, note
it forces the camera and removes "choose from gallery" on some devices — offer
both instead, or leave it alone. Do not add a camera permission you do not use.

**c. Back button.**
Android's hardware/gesture back must not close the app from mid-flow. It should
navigate `#create` → `#fabric` → home, and only exit from home. Wire
`App.addListener('backButton', …)` to the same `navigate()` used by the UI.

**d. Status bar and safe areas.**
The app already uses `env(safe-area-inset-*)`. Install `@capacitor/status-bar`,
set the style to match light/dark, and verify the curved bottom nav clears the
gesture bar on a device with gesture navigation enabled.

**e. Deep links / app shortcuts.**
`manifest.webmanifest` declares shortcuts to `#create`, `#discover`, `#saved`.
Translate these to `<intent-filter>` deep links so long-press shortcuts work, or
remove them from the manifest so they are not promised and absent.

### 4. Notifications

The app has an in-app notification system only. It never requests push
permission and there is no server-side push infrastructure. **Do not add push
notifications in this task** — it requires FCM, a service account, a Worker
endpoint and a privacy-policy update. If the owner wants push, that is a
separate, planned piece of work.

### 5. Build

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug        # testable APK
cd android && ./gradlew bundleRelease        # AAB for Play
```

Test in an emulator **and** on at least one physical low-end device. The boot
budget target is "first screen under 1 second"; the web build measures 73 ms
median in jsdom, but that is not a device measurement. Record the real number.

### 6. Signing (do this properly, not with a debug key)

```bash
keytool -genkey -v -keystore ntoma-release.keystore -alias ntoma \
  -keyalg RSA -keysize 2048 -validity 10000
```

- The keystore and `keystore.properties` **must never be committed**. Add
  `*.keystore`, `*.jks`, `keystore.properties` to `.gitignore` (some are already
  there).
- Store the keystore password in a password manager. **Losing it means you can
  never update the app on Play** — you would have to publish a new listing.
- Reference it from CI as base64-encoded secrets, never as a file in the repo.

## Blockers you will hit, and must not paper over

1. **The AI gateway is not deployed.** `app/public/config.js` points at
   `https://ntoma-gateway.jaydenlaryea19.workers.dev`, which does not resolve.
   Generating a preview will fail. The owner must add `CLOUDFLARE_API_TOKEN`,
   `CLOUDFLARE_ACCOUNT_ID` and the `WORKERS_SUBDOMAIN` variable to the repo, then
   run the `Deploy AI gateway` workflow. **Do not stub the API to fake success** —
   the app must fail honestly, which it already does.
2. **`ALLOWED_ORIGINS` on the Worker.** Capacitor serves from
   `https://localhost`. That origin must be in the Worker's allowlist or every
   generation returns `403 Origin not allowed`, which looks like an auth bug.
3. **The support address is a placeholder.** `support@ntoma.example` is reserved
   by RFC 2606 and cannot receive mail. Play requires a working contact route.
   The owner must supply a real address; the app currently says on screen that no
   inbox is published, which is honest but not shippable.
4. **The service worker is registered in `app/src/app.js` and only engages over
   http(s).** It returns early on `file:` and prefers `https://localhost`, which
   Capacitor provides, so it should work — but verify it, and note that a cache
   serving stale assets after an app update is a real risk. Either version the
   cache (the build already hashes `SHELL`) or skip registration in the native
   shell entirely. Do not assume it is working without checking DevTools.

## Definition of done

- [ ] `./gradlew assembleDebug` produces an installable APK.
- [ ] Installs and launches on a physical device and an emulator.
- [ ] Onboarding shows real licensed photographs with credits.
- [ ] Curved nav, icon-only, works with gesture navigation.
- [ ] Tailor-sheet PDF can be saved or shared from the app.
- [ ] Back button walks the flow and does not kill the app mid-design.
- [ ] Dark mode and landscape look right.
- [ ] Account deletion works from inside the app **and** at
      `/delete-account.html`.
- [ ] `npm run test:all` still passes.
- [ ] Real-device boot time recorded, not estimated.
- [ ] No secret, keystore or `node_modules` committed.

## Style rules for this codebase

- Comments explain **why**, especially for anything non-obvious or previously
  wrong. Do not narrate what the code does.
- Never claim something works without evidence. If it was not run on a device,
  say "not tested on a device."
- Prefer deleting code to adding abstractions.
- Every new UI control needs a handler; `npm run audit` enforces this.

# JV Cabiao Item Intake

The web app is packaged for Android with Capacitor. Intake records are saved
locally first. When a staff member is signed in, records sync to Cloud
Firestore and are shared with other signed-in devices.

## Firebase setup

1. In Firebase Console, enable **Authentication → Sign-in method → Email/Password**
   and add staff accounts under **Authentication → Users**.
2. Deploy or redeploy the Firestore rules in `firestore.rules` after record
   fields change:

   ```sh
   npx firebase-tools deploy --only firestore:rules --project jvcabiao-electronics
   ```

3. Build and install the app. A staff member can then sign in from the Staff
   view using their Firebase email and password.

The staff sign-in form keeps the session on this device by default; uncheck
**Keep me signed in on this device** for a session-only sign-in. Firebase stores
the authentication session, not the password. Tap **Staff** after reopening the
app to return to the signed-in records view.

The Firebase web configuration in `src/firebase-config.js` identifies the
project; it is not a service-account credential. Firestore rules restrict
record access to signed-in email/password users. Do not enable public access
or replace the rules with test-mode rules.

## Local records and offline use

Records created without a staff member signed in remain on that device. Signing
in migrates that device's existing local records to Firestore; syncing uses
stable record IDs to avoid duplicates on retry. Migration normalizes older
phone/date formats and preserves missing storage-agreement information as
"not recorded" rather than assuming consent. With Firestore offline persistence
enabled, signed-in staff can continue working offline and changes sync after
reconnection. Records stored locally on another device need to be migrated by
signing in on that device too.

The item intake form can capture an optional item photo directly with the
device's rear camera or select one from the device. Photos are resized and
saved with the local record on this device only. They are not uploaded to
Firebase or shared with other devices.

When staff marks an item claimed, the app asks for the amount collected in
Philippine pesos. The Claimed view shows totals for today, the current
Monday-to-Sunday week, month, and year using Manila time. Older claimed records
without an amount remain in history but are excluded from these totals. Undoing
a claim keeps its saved amount and date; restoring it reuses those details
without asking for payment again or recording a second income entry.

## Build the APK

Install Node.js, JDK 21, and Android SDK Platform 35 plus Build Tools 35.0.0.
Then run:

```sh
npm install
npm run android:debug
```

The installable debug APK is written to `dist/JV-Cabiao-Item-Intake.apk`.

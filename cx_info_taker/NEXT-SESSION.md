# Next session — image storage for cx_info_taker

Session: `ses_d9fb68d4cffeYxcGZDME8SW6vg` (2026-12-10)
Resume with `Ctrl+O` in the TUI, `/sessions`, or `opencode run --session ses_d9fb68d4cffeYxcGZDME8SW6vg "..."`
Full transcript: `session-2026-12-10.json` (this folder).

## Decision

**LAN-only, symmetric multi-writer.** All phones can add, edit and delete records
*and* photos. Photos are served by `imgsrv` on this PC; every phone uploads
through a small token-protected API and caches what it downloads.

Rejected: Firebase Storage (needs Blaze/card), Cloudinary (can't delete without
a secret; public URLs), Supabase (1 GB, 7-day pause), read-only phones (not
enough — every phone must write).

## Already built

- `/home/jaime/Work/imgsrv/` — `Caddyfile`, `upload.py`, `images/`, `README.md`
- Caddy v2.11.9 at `~/.local/bin/caddy`; systemd **user** service `imgsrv`, enabled, linger on
- Port **:8081**, verified on `127.0.0.1` and `100.113.229.85` (tailnet)
- Upload: `cd ~/Work/imgsrv && ./upload.py photo.jpg` → JSON with `storage_key`, `url`, dimensions
- Disk 29 GB free (~100k WebP). No backups yet.

## App facts (`/home/jaime/vscode/cx_info_taker`)

- Capacitor 7 Android app, offline-first, IndexedDB `records` store → Firestore sync
- `src/firebase-cloud.js`: `subscribeToRecords`, `saveRecord` (whitelisted fields), `deleteRecord`
- `index.html`: `prepareItemPhoto` (1280 px JPEG q0.8 Blob), `queueCloudSync`, delete/edit handlers, display via `URL.createObjectURL`
- Firestore rules use `hasOnly([...])` → adding `photoKey` **requires a rules update + deploy**
- Capacitor serves the app from `https://localhost` → WebView blocks `http://` LAN; native HTTP (CapacitorHttp) + network-security config avoids that
- Build: `npm run android:debug` → `dist/JV-Cabiao-Item-Intake.apk`
- Firebase project `jvcabiao-electronics`; rules deploy:
  `npx firebase-tools deploy --only firestore:rules --project jvcabiao-electronics`

## Plan for tomorrow

1. **Server API** (`imgsrv/api.py`, stdlib + Pillow, `:8082`, `X-API-Key`):
   - `POST /images` multipart → validate, strip EXIF, resize, WebP → `{key}`
   - `DELETE /images/<key>` → remove file
   - Caddy keeps serving `GET /<key>` from `:8081`
   - reject non-images, cap size, normalize key (no traversal)
2. **Firewall** (needs your sudo password):
   `sudo ufw allow from 192.168.254.0/24 to any port 8081,8082 proto tcp`
3. **Router**: DHCP reservation for `192.168.254.110`.
4. **Android**: `res/xml/network_security_config.xml` permitting cleartext to
   `192.168.254.110`; reference it in `AndroidManifest.xml`.
5. **App**:
   - `photoKey` in record; upload before save; delete old key after update; delete photo on record delete
   - offline: keep Blob, queue upload/delete like `queueCloudSync`; retry on reconnect
   - display: native download → local file → `convertFileSrc`, fallback to local Blob
6. **Rules**: allow optional `photoKey` (string, ≤ 300), keep `hasOnly` in sync.
7. **Test**: add on phone A → appears on B; edit photo → both update; delete → gone; airplane mode still shows cached images.
8. Update `README.md` (currently says photos are never uploaded).

## Gotchas

- PC must stay on for new images; cached ones keep working.
- Shared token is in the APK: LAN/staff-only, not real security.
- Last-write-wins on concurrent edits (same as Firestore records).
- Orphaned files are possible; add a nightly sweep comparing `images/` to Firestore later.
- Tailscale is already up as the out-of-shop fallback.

# Brand asset audit and integration — 14 December 2026

Branch: `audit-fixes` (preserved). The supplied `assets/` directory and all original files were left unchanged. Existing unrelated untracked items were not edited, removed or staged.

## Files integrated

| Destination | Validated result |
|---|---|
| `public/icons/icon-192.png` | PNG, 192×192, opaque RGB; converted from `assets/android-icon-192.png` (JPEG, 512×512). |
| `public/icons/icon-512.png` | PNG, 512×512, opaque RGB; converted from `assets/android-icon-512.png` (JPEG, 1024×1024). |
| `public/icons/icon-maskable-512.png` | PNG, 512×512, opaque RGB; converted from `assets/android-icon-maskable-512.png` (JPEG, 1024×1024). The visible mark bounds are approximately 18.8–81.2% horizontally and 19.9–80.0% vertically, inside the central 80% safe zone. |
| `app/favicon.ico` | Existing App Router favicon replaced with an ICO generated from the transparent `assets/favicon-master.png` at 16, 32 and 48 px. A checkerboard preview confirmed the master has real transparency and no visible gray background. |
| `app/apple-icon.png` | Existing App Router icon replaced with opaque RGB PNG, 180×180, resized from `assets/apple-touch-icon.png` (JPEG, 512×512). |
| `public/brand/logos/logo-symbol-master.png` | 1024×1024 RGBA; actual alpha range 0–255. |
| `public/brand/logos/logo-compact-horizontal.png` | 1200×400 RGBA; actual alpha range 0–255. |
| `public/brand/logos/logo-stacked.png` | 938×1056 RGBA; actual alpha range 0–255. |

The three stored logo variants were composited over a checkerboard for visual inspection; their backgrounds are transparent, not gray texture. The app's header, auth layout, app shell and footer remain pointed at `/brand/iiuc-crest.webp`. `public/brand/campus-aerial.webp` remains the campus image.

## Inventory of supplied images

Actual file formats were read from image data, not inferred from extensions. Alpha denotes a real alpha channel (or equivalent transparency); `yes (0–255)` means transparent and opaque pixels exist.

| Supplied file | Actual type | Dimensions | Transparency | Use / reason left unused |
|---|---:|---:|---|---|
| `android-icon-192.png` | JPEG | 512×512 | No | Converted to the referenced 192×192 PWA PNG. |
| `android-icon-512.png` | JPEG | 1024×1024 | No | Converted to the referenced 512×512 PWA PNG. |
| `android-icon-maskable-512.png` | JPEG | 1024×1024 | No | Converted to the referenced 512×512 maskable PNG; safe zone checked. |
| `apple-touch-icon.png` | JPEG | 512×512 | No | Resized and converted for the existing App Router Apple icon. |
| `favicon-master.png` | PNG | 1024×1024 | Yes (0–255) | Used to generate the existing App Router favicon. |
| `logo-symbol-master.png` | PNG | 1024×1024 | Yes (0–255) | Copied to the logo library; not used in UI. |
| `logo-compact-horizontal.png` | PNG | 1200×400 | Yes (0–255) | Copied to the logo library; not used in UI. |
| `logo-stacked.png` | PNG | 938×1056 | Yes (0–255) | Copied to the logo library; not used in UI. |
| `logo-stacked-wordmark.png` | PNG | 1408×704 | Yes (0–255) | Left in `assets/`; extra generated variation with no UI placement need. |
| `logo-monochrome-white.png` | PNG | 1408×704 | Yes (0–255) | Left in `assets/`; alternate treatment has no matching new UI slot. |
| `logo-monochrome-forest.png` | PNG | 1408×704 | Yes (0–255) | Left in `assets/`; alternate treatment has no matching new UI slot. |
| `logo-inverted.png` | PNG | 1408×704 | Yes (0–255) | Left in `assets/`; alternate treatment has no matching new UI slot. |
| `logo-clear-space-reference.png` | JPEG | 1344×756 | No | Retained as documentation; not a production logo file. |
| `pattern-dot-network-tile.png` | PNG | 1024×1024 | Yes (0–196) | Marketing/decoration tile; no existing app slot, so unused. |
| `background-forest-desktop.png` | JPEG | 1344×756 | No | Marketing background; no existing app background slot, so unused. |
| `background-forest-mobile.png` | JPEG | 672×1493 | No | Marketing background; no existing app background slot, so unused. |
| `background-story-vertical.png` | JPEG | 756×1344 | No | Story background; remains in `assets/`. |
| `background-banner-wide.png` | JPEG | 1728×576 | No | Banner background; remains in `assets/`. |
| `social-feed-background.png` | JPEG | 896×1120 | No | Social marketing background; no matching share-image slot, so unused. |
| `social-story-background.png` | JPEG | 756×1344 | No | Social marketing background; no matching share-image slot, so unused. |
| `linkedin-cover-background.png` | JPEG | 2048×512 | No | LinkedIn marketing background; remains in `assets/`. |
| `link-preview-background.png` | JPEG | 1344×756 | No | Marketing background; no existing Open Graph/share slot, so unused. |

The existing `app/favicon.ico` and `app/apple-icon.png` were checked before replacement; `app/icon.png` was absent. The existing PWA files were valid PNGs at the declared sizes, but were superseded by the validated supplied artwork. The asset manifest's other listed deliverables (for example splash images and a hero campus background) are not present in this `assets/` directory. Nothing was generated from `generated images/`; `logo-E/` was ignored.

## Checks

- `npm test`: passed, 39 files and 502 tests.
- `npm run typecheck`: passed (`next typegen` and `tsc --noEmit`).
- `npm run lint`: failed on two `@typescript-eslint/no-require-imports` errors in the pre-existing untracked `generated images/logo-E/make.cjs`; one warning also remains at `thesis/research_notes/experiments/supplement.mjs`. Neither file was changed.
- `npm run build`: failed because Next.js could not fetch Plus Jakarta Sans from `fonts.googleapis.com` in this environment.
- Browser workflow `check/all`, run 49346818086: all 21 jobs passed, including `ui_audit`, `zoom` and build. The first `zoom` attempt failed before testing because GitHub runner port 54322 was occupied; the rerun passed.
- After fast-forwarding the clean main worktree to `origin/main`, `npm run lint`, `npm run typecheck` and `npm test` passed (40 files, 523 tests). The local lint failure above came from the original worktree's untracked generated image script; that folder was not in the main worktree.
- Merge commit `52f3d66` is on `main`; GitHub CI run 49352262219 passed. Vercel reports the production deployment for that commit `READY`, with `iiuc-connect.vercel.app` assigned. The live manifest endpoint returned HTTP 200 and references all three integrated PWA icons.
- Manual desktop/mobile browser inspection: not completed. The local dev server announced ready, but requests to `localhost:3000` timed out in the available browser surfaces and HTTP request. No page layout was changed.
- pgTAP and Supabase security advisors: not run. No database schema or permissions changed.

The task changes are the five icon destinations above, `public/brand/logos/`, this evidence file, and the four project tracking files. Existing unrelated untracked files remain untouched; only the task changes are included in the requested commit and push.

## 15 December follow-up: replace the old crest in the UI

The owner asked to replace the old crest wherever the app displayed it. Verified the supplied `logo-compact-horizontal.png` and `logo-symbol-master.png` as RGBA PNGs with transparent corner pixels; composited previews on the app's `#071812` background showed no gray texture. Replaced all five UI image references in `site-header.tsx`, `auth-layout.tsx` (desktop and mobile), `app-shell.tsx`, and `site-footer.tsx`. The signed-in bar switches to the symbol-only logo at the same breakpoints where it previously hid the wordmark.

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm test`: passed, 40 files and 523 tests.
- `git diff --check`: passed; no crest references remain under `components/shell/`.
- `npm run build`: blocked because this environment could not fetch Plus Jakarta Sans from Google Fonts.
- Desktop/mobile browser inspection: not completed. The dev server reported ready, but local requests timed out; the agent-browser session also received `ERR_CONNECTION_TIMED_OUT`.
- No database, authentication, campus photo, theme, or page layout changes.

After commit `bb6d7a5` deployed READY, I opened the live public page at desktop width and at 375px, then opened the sign-in page at 375px. The new logo appeared with transparent edges and the surrounding layout did not overflow. The compact lettering looked too small at 32px high on the phone, so D-087 raises it to 48px in public/auth headers and the footer, and 40px in the signed-in bar; the signed-in bar keeps the symbol-only version at collapsed widths. Final commit `a615900` passed `npm run lint`, `npm run typecheck`, `npm test` (40 files, 523 tests), and main CI run 49360353517; Vercel reports the production deployment READY. I inspected the live public and sign-in pages at desktop and 375px; the logo was clear and did not disturb the page layout. The signed-in app bar was not opened in an authenticated browser session. The local build could not fetch Plus Jakarta Sans from Google Fonts; CI built successfully. The local development browser timed out, so final visual inspection was done against production.

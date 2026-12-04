# Porwal Jewellers

The customer-facing React website keeps its existing layout and collection categories. The `/admin` page uses a separate Express backend for admin login, product changes, and customer account management. Buy Now opens the shop's WhatsApp chat; it does not create an order or save customer details.

## Local setup

Requirements: Node.js 20 or newer, npm, access to the existing Firebase project, and Firebase Admin credentials stored outside this repository.

From PowerShell in the repository root:

```powershell
npm install
npm --prefix .\server install
if (-not (Test-Path .\server\.env)) { Copy-Item .\server\.env.example .\server\.env }
notepad .\server\.env
```

If `server/.env` already exists, keep it and its credentials unchanged. Otherwise, set a unique admin email, a strong password, and a random `SESSION_SECRET` with at least 32 characters. Keep this file private; it is ignored by Git. Set `GOOGLE_APPLICATION_CREDENTIALS` to the absolute path of a Firebase service-account JSON file stored outside this repository. Grant that service account only the required Realtime Database access and Firebase Authentication user-listing permission. Set the Cloudinary credentials there as well; never put service-account or Cloudinary secrets in the React app or commit them.

To generate a session secret in PowerShell:

```powershell
$bytes = New-Object byte[] 48
$generator = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$generator.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Copy the printed value into `SESSION_SECRET` in `server/.env`.

The Firebase project ID, database URL, and Cloudinary placeholder settings are listed in `server/.env.example`. Verify the Firebase values match the project and fill in the Cloudinary values before starting.

Build the React production site and start the complete website on port 5000:

```powershell
npm run build
npm start
```

Open `http://localhost:5000` or `http://localhost:5000/admin`. The Express backend serves the production build from the root `build/` directory, handles `/api/...` requests, and falls back to the React app for browser routes. For frontend-only development with the CRA proxy, run `npm run start:frontend` in place of `npm start`; the API remains on port 5000. The backend hashes the configured password with bcrypt at startup, uses an HttpOnly session cookie, rotates the session at login, checks CSRF tokens for login/logout/product changes, and rate-limits sign-in attempts.

## Firebase product data and security

The backend writes products to Realtime Database at `/products/{id}` and uploads new images to Cloudinary under `porwal-jewellers/products`. Product records include their jewellery type, metal, Men’s/Women’s audience, and weight in grams. Price is optional for new products. The protected admin API requires a valid backend session.

The customer website loads `/api/products`. The Express backend uses Firebase Admin to return only records with `published: true` and an allowlist of customer-facing fields; it does not expose Cloudinary public IDs or other internal metadata. The page refreshes this catalogue periodically, so published admin additions appear without granting public Firebase Realtime Database reads. Public clients have no product write endpoint.

Admins can also update 24K Gold, 22K Gold, Silver, and Diamond rates per gram from the dashboard. Rates are stored at `/settings/goldRates`; the public `/api/gold-rates` endpoint returns only those rates and their last-updated time. The Gold Rates page no longer uses external market or exchange-rate services.

Customer sign-in and registration use Firebase Authentication with email/password or phone verification codes. Enable both Email/Password and Phone providers under Firebase Console → Authentication → Sign-in method, and add `localhost` plus the deployed website domain under Authorized domains. Phone sign-in sends SMS and is subject to Firebase quotas and billing; use Firebase test phone numbers during development. Successful sign-in returns the customer to Collections.

The admin dashboard's Customer section reads Firebase Authentication accounts through the protected `/api/admin/users` endpoint. It displays email, phone number, registration time, and last sign-in time with pagination. Passwords and password hashes are never returned or copied into the database.

`database.rules.json` and `storage.rules` are **proposals only**. Review them before manually publishing them in the Firebase Console or Firebase CLI. The customer catalogue endpoint uses the Admin SDK, so public client read access to Realtime Database is not required. New product images use Cloudinary, not Firebase Storage:

- Realtime Database: the proposed rules limit reads/writes; review their effect on existing records before publishing.
- Storage: these proposed rules apply only to Firebase Storage. They do not control Cloudinary uploads or delivery.

These rules do not make the entire database or bucket public. Admin API access is enforced by Express sessions, not Firebase Authentication or custom claims. Do not publish the proposed rules until you have reviewed the impact on any other existing Firebase features.

The collection screens retain their existing category design previews and also show published products in the matching metal, audience, and jewellery category. Existing Firebase data is not deleted or migrated by this project change.

## Deployment

Build the customer website with `npm run build`, then run the backend with `NODE_ENV=production` over HTTPS. The backend serves the generated `build/` directory, so a same-origin deployment is recommended. Configure `FRONTEND_ORIGIN` to the exact deployed origin, keep `SESSION_SECRET` and Firebase Admin credentials in the hosting provider's secret manager, and use secure HTTPS cookies.

## Tests

```powershell
npm test -- --watchAll=false
npm --prefix .\server test
npm run build
```

The backend tests use isolated in-memory Firebase/session substitutes. They do not prove that the configured Firebase project, published rules, credentials, or live image delivery are ready; those need to be configured and verified in your Firebase environment.

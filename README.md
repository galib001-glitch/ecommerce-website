# Eroboshop

An ecommerce storefront built with React + Vite + Firebase (Spark/free plan).

Note: the Firebase project ID is `eroboshob` (a typo made before the brand
name "Eroboshop" was finalized). Firebase project IDs can't be renamed, but
this is invisible to visitors — it only shows up in the temporary
`eroboshob.web.app` hosting URL and the Firebase console, and goes away
once a custom domain is attached.

Runs entirely as a static site (Firebase Hosting) talking directly to
Firestore and Auth from the browser — no backend server, so it stays on
Firebase's free Spark plan. Checkout uses Cash on Delivery or manual
bKash/Nagad (customer enters a transaction ID; there's no payment gateway
webhook since that would require a paid Cloud Functions backend).

Product images are entered as URLs (paste a link from an image host like
imgbb.com or Postimages) rather than uploaded directly, because Firebase
Storage now requires the paid Blaze plan to even initialize a bucket
(still free under Blaze's no-cost quota, but it requires attaching a
billing method — see "Switching to direct image upload" below).

## 1. Create the Firebase project

1. Go to the [Firebase console](https://console.firebase.google.com/) and create a new project (Spark/free plan is fine).
2. In **Build > Authentication > Sign-in method**, enable **Email/Password**.
3. In **Build > Firestore Database**, click **Create database** (start in production mode — the rules in this repo will apply).
4. In **Project settings > General**, scroll to "Your apps", click the web icon (`</>`) to register a web app, and copy the config values shown.

## 2. Configure environment variables

Copy `.env.example` to `.env` and fill in the values from step 1.4:

```
cp .env.example .env
```

## 3. Install and run locally

```
npm install
npm run dev
```

Signing up sends a verification email (Firebase's default template) and
shows a "verify your email" banner on the Account page until it's
confirmed. Nothing in the app currently blocks unverified users from
buying — it's a nudge, not a gate.

## 4. Create your first admin user

There's no separate "create admin" flow — sign up normally through the
site (`/register`), then in the Firebase console go to **Firestore Database
> users > (your user's document)** and change the `role` field from
`customer` to `admin`. Sign out and back in; the "Admin" link will appear
in the account menu, and `/admin` will be accessible.

## 5. Deploy

You already have the Firebase CLI logged in. From the project root:

```
firebase use --add        # pick/link your Firebase project (first time only)
npm run build
firebase deploy
```

This deploys the built site to Firebase Hosting, and pushes
`firestore.rules` and `firestore.indexes.json`.

Once you have a custom domain, add it under **Hosting > Add custom domain**
in the Firebase console.

## Notes on the Firestore security rules

- Products and categories are public to read, but only an `admin`-role
  user can create/delete them or edit anything about a product other than
  `stock`.
- During checkout, the client decrements a product's `stock` field
  directly (there's no backend to do this safely). The rules only allow
  that field to move, and only downward — never upward or in combination
  with other field changes. This is a reasonable trade-off for a
  small serverless store, but note it means stock decrements aren't
  perfectly race-safe under concurrent purchases of the last unit.
- Orders can only be read by their owner or an admin; only an admin can
  change an order's `status`.

## Switching to direct image upload later

If you upgrade the project to Blaze (Firebase console > bottom-left plan
badge > Upgrade), you can go back to uploading image files instead of
pasting URLs: re-add `getStorage` in `src/firebase.js`, restore the file
input in `src/pages/admin/AdminProductForm.jsx` (uses
`uploadBytes`/`getDownloadURL` from `firebase/storage`), and add back a
`storage.rules` file restricting writes to admins with a file size/type
check. Ask your AI assistant to do this — it's a quick change.

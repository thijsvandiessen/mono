# brullop

A wedding website: guests log in, enter the code from their invitation, see the programme that belongs to it, RSVP and share photos. It runs on Firebase (Auth, Firestore, Storage) and sends confirmations with SendGrid.

Run it with `pnpm --filter @mono/brullop dev` on http://localhost:4015.

## Settings

This repository is public, so personal details stay out of the code. Never commit guest names, codes, contact details or photos. Put these in `.env.local`, and in the hosting settings for a deployment:

| Variable                                                                                                            | Use                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_STORAGE_BUCKET`, `_MESSAGING_SENDER_ID`, `_APP_ID` | The Firebase web app. The photo album uses the storage bucket.                                          |
| `client_email`, `private_key`                                                                                       | The Firebase service account.                                                                           |
| `INVITE_CODES`                                                                                                      | The five guest codes, separated by commas, in the order of `programmas` in `src/utils/validateCode.ts`. |
| `ADMIN_EMAIL`                                                                                                       | The account that may open `/admin`. Its address must be verified.                                       |
| `SENDGRID_API_KEY`, `MAIL_FROM`                                                                                     | Sending the RSVP confirmation.                                                                          |
| `NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN`                                                                            | Optional: Cloudflare Web Analytics.                                                                     |

## Firebase rules

The browser talks to Firestore and Storage directly, so their rules decide who can read and change the data. `firestore.rules` and `storage.rules` allow only what this app needs. Merging a change to them does nothing by itself: publish them in the Firebase console, or with `firebase deploy --only firestore:rules,storage`.

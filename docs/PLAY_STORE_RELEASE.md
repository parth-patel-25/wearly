# Google Play release — Wearly 1.0.0

Everything to enter in Play Console, in order. Store text and images are in
[`store/play`](../store/play).

## 1. Before you upload

- [ ] Choose a support email. Set `NEXT_PUBLIC_SUPPORT_EMAIL` on the Vercel web
      project and `EXPO_PUBLIC_SUPPORT_EMAIL` in `apps/mobile/.env`, then rebuild
      the app. The privacy policy, account deletion page and "Report this
      listing" all depend on it.
- [ ] Deploy the API, then the web app. The app calls `DELETE /api/account`, and
      Play checks that the privacy and deletion pages load. No database
      migration is needed.
- [ ] Check these return 200: `https://wearly-beige.vercel.app/privacy`,
      `/terms`, `/delete-account`.
- [ ] Remove the test listings in production and add real ones.
- [ ] Read the privacy policy and terms and confirm that they are right for you.
- [ ] Create a review account with a verified email and password for Google.

## 2. Create the app

| Field | Value |
| --- | --- |
| App name | Wearly: Rent Clothes & Outfits |
| Default language | English (United States) – en-US |
| App or game | App |
| Free or paid | Free |
| Package name | `com.parthpatel25.wearly` (permanent after the first upload) |

## 3. Store settings and listing

| Field | Value |
| --- | --- |
| Category | Shopping |
| Tags | Pick the closest offered: Shopping, Fashion, Marketplace |
| Contact email | Your support email |
| Website | `https://wearly-beige.vercel.app` |
| App name | `store/play/title.txt` |
| Short description | `store/play/short-description.txt` |
| Full description | `store/play/full-description.txt` |
| App icon | `store/play/graphics/icon-512.png` |
| Feature graphic | `store/play/graphics/feature-graphic-1024x500.png` |
| Phone screenshots | `store/play/graphics/phone/`, in number order |

## 4. App content

**Privacy policy:** `https://wearly-beige.vercel.app/privacy`

**App access:** some features need sign-in. Add the review account's email and
password, and note: "Browsing works without an account. Sign in to request a
rental, list an item or delete the account."

**Ads:** no. **Government app:** no. **Financial features:** none. **Health:** none.

**Target audience:** 18 and over only. **News app:** no.

**Advertising ID:** no, as long as the merged manifest has no `AD_ID` permission.

**Content rating:** choose the category for social, communication or
user-content apps if offered, otherwise "All other app types". Answer truthfully:

| Question | Answer |
| --- | --- |
| Violence, sexual content, drugs, gambling, strong language | No |
| Users can interact or share content | Yes: listings, photos, request notes |
| Shares users' current physical location with other users | No: only an area and an approximate distance |
| Digital purchases | No |

### Data safety

- Collects or shares user data: **Yes**
- Encrypted in transit: **Yes**
- Account creation: email and password, and OAuth
- Deletion URL: `https://wearly-beige.vercel.app/delete-account`

| Data type | Collected | Shared | Required? | Purpose |
| --- | --- | --- | --- | --- |
| Name | Yes | No | Required | App functionality, account management |
| Email address | Yes | No | Required | App functionality, account management |
| User IDs | Yes | No | Required | App functionality, account management |
| Approximate location | Yes | No | Optional | App functionality |
| Precise location | Yes | No | Optional | App functionality |
| Photos | Yes | No | Optional | App functionality |
| Other user-generated content | Yes | No | Optional | App functionality |
| Device or other IDs (push token) | Yes | No | Optional | App functionality |

"Shared" is No because the providers act for Wearly, and what other people see
is something the user chose to publish. Precise location is declared because the
app holds the fine location permission, although it asks for a coarse fix.

## 5. Signing and upload

The upload key and its password are kept outside the repository. Back both up.

1. Test and release > Testing > create a release. Accept Play App Signing.
2. Upload the `.aab`, and paste `store/play/release-notes-en-US.txt`.
3. Go to the app signing page and copy the SHA-1 of the **app signing key**.
   Create Android OAuth clients in Google Cloud for `com.parthpatel25.wearly`
   with that SHA-1 and with the upload key's SHA-1. Without the first, Google
   sign-in fails for everyone who installs from Play.
4. Every later upload needs a higher version code: raise `android.versionCode`
   in `apps/mobile/app.json`, then run `expo prebuild -p android`.
5. Release builds use R8 to shrink and obfuscate code and resources
   (`expo-build-properties` in `app.json`). Test the release APK before every
   upload, because R8 problems only show at runtime. The bundle carries its own
   mapping file, so Play can read crash reports.

## 6. Which track

The publishing account is a personal account created before 13 November 2023, so
the 12-tester, 14-day closed test does not apply. Upload to internal testing
first, install that build and check sign-in, then promote it to production.

Google's review time is separate and is not under our control.

## 7. Known gaps

- No way to block another user. Reporting is by email only. Google's
  user-generated content policy expects in-app reporting and blocking.
- No password reset in the app.
- No in-app payments. The listing says so.
- Push delivery needs FCM credentials and `NOTIFICATIONS_PUSH_ENABLED=true`.

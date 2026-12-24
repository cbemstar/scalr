# Google Drive for render jobs

Paid render jobs move out of Vercel into Karan's Google Drive, so Vercel only holds jobs still in
progress and stays inside its free storage. Code: `src/lib/v4/render-drive.ts` (Drive calls,
handover, archive) and `src/lib/v4/render-finish.ts` (after payment, daily tidy).

## What happens to a job's files

| When | What moves | Where in Drive | Vercel copy |
| --- | --- | --- | --- |
| Paid, 4K files made | 4K, Full HD and Web file of each image | `Scalr Renders/<date> · <client> · <job>/Delivery` (anyone with the link can view) | deleted straight away |
| Same moment | client's plans, unused drafts | `…/Working files` (private) | deleted 30 days after payment |
| Unpaid and untouched for 60 days | everything | `…/Working files` | deleted |

- The client's download buttons on their review page send them to the Drive files, and the page
  also links the whole Delivery folder. The on-page view loads the Web-size file from Drive.
- A Vercel file is only deleted once Drive confirms a copy of the same size. The job record (a
  small JSON file) stays in Vercel. Admin thumbnails, client views and revision drafts read the
  Drive copy once a file has moved.
- A daily job (`/api/renders/tidy`, 4 AM NZ time) retries anything that didn't finish, does the
  30-day and 60-day moves, and recounts storage. Admin shows storage against 1 GB, and Karan
  gets an email (at most weekly) past 70%.
- Without the three Google values below, nothing moves and the site works as before.

## One-time setup (Karan, about 15 minutes, free)

The site gets access only to files it creates in your Drive (Google's `drive.file` permission). It
can't see or change anything else there.

1. Open https://console.cloud.google.com and create a project called **Scalr site**.
2. In **APIs & Services → Library**, search for **Google Drive API** and press **Enable**.
3. Open **Google Auth Platform** (it may say **OAuth consent screen**) and press **Get started**.
   App name **Scalr site**, your email as support and contact email, audience **External**.
4. In **Data Access**, press **Add or remove scopes**, tick `.../auth/drive.file` ("See, edit,
   create and delete only the specific Google Drive files you use with this app") and save.
5. In **Audience**, press **Publish app** so it's **In production**. In test mode Google ends the
   access after 7 days. `drive.file` is a non-sensitive permission, so Google doesn't review it.
6. In **Clients**, press **Create client**: type **Web application**, name **Scalr site**, and add
   `https://developers.google.com/oauthplayground` under **Authorised redirect URIs**. Copy the
   **Client ID** and **Client secret**.
7. Open https://developers.google.com/oauthplayground. Press the gear (top right), tick **Use your
   own OAuth credentials** and paste the Client ID and secret.
8. In **Step 1**, type `https://www.googleapis.com/auth/drive.file` in the box at the bottom and
   press **Authorize APIs**. Sign in with the Google account that has the storage. Google shows
   "Google hasn't verified this app" because it's your own app: press **Advanced**, then **Go to
   Scalr site**, then **Continue**.
9. In **Step 2**, press **Exchange authorization code for tokens** and copy the **Refresh token**.
10. In Vercel, open the **scalr** project → **Settings → Environment Variables**, choose
    **Production** and add:
    - `GOOGLE_DRIVE_CLIENT_ID` = the Client ID
    - `GOOGLE_DRIVE_CLIENT_SECRET` = the Client secret
    - `GOOGLE_DRIVE_REFRESH_TOKEN` = the refresh token
    - `CRON_SECRET` = any long random text, if it isn't there already (the daily tidy needs it)
11. Redeploy production.
12. Check: open the renders admin. It should say **Google Drive: Connected**. Press **Run the Drive
    tidy now**: the message starts "Drive connected" with a link, and a **Scalr Renders** folder
    appears in your Drive.

Keep the secret and the refresh token only in Vercel. If you ever revoke the app in your Google
account (Security → Third-party connections), repeat steps 7 to 11.

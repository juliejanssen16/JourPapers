# Connecting JourPapers accounts
The account tab is intentionally disabled until the project owner connects Google and Supabase. It never replaces guest saving. No credentials are needed to play offline.

## Owner setup
1. Create a Supabase project owned by you. In **SQL Editor**, run [supabase/jourpapers-cloud-saves.sql](supabase/jourpapers-cloud-saves.sql). This creates an owner-only table: signed-in players may read or update only their own row; unauthenticated visitors have no table access.
2. In [Google Auth Platform](https://console.cloud.google.com/auth/overview), create a Web OAuth client for the game. Use basic profile/email only. Set the site's exact HTTPS origin under **Authorized JavaScript origins** and add the callback shown in Supabase at **Authentication → Providers → Google** under **Authorized redirect URIs**. During testing, add the Google accounts that are allowed to test. Check the consent screen and Google publishing requirements before opening it to everyone.
3. Enable Google in Supabase and enter the Google **client ID and client secret there**, not in this repo or a chat message. In Supabase's Authentication **URL Configuration**, set the primary web address as Site URL and allow the exact root page(s) that the player returns to. The game returns to the same web address/path it started from; add the GitHub Pages project path if you are testing it before the custom domain is ready. Don't add a wildcard redirect.
4. In [jp-account-config.js](jp-account-config.js), set the project URL (the exact https://…supabase.co address) and its **publishable** key (starts with `sb_publishable_`). These values are public. Never put the Google secret, Supabase secret/service-role key, an account password, or a token in that file. Keep the values blank until steps 1–3 are ready.

## Before publishing the account feature
- Two Google test users should each see only their own save. Confirm a guest can play with browser saving off.
- Check **Start a fresh cloud save**, **Import my guest progress**, and **Resume cloud save** in a second browser. Sign out and confirm the guest desk is unchanged.
- Verify that two sessions editing the same account trigger the version-conflict notice rather than overwriting newer work. The Account panel can download an unsynced backup before reloading the saved cloud copy.
- Check that drawings and clerk names are absent from stored payloads. Draft signatures have to be redrawn after reopening a cloud save. Cloud saves can contain typed notes and findings the player chooses to upload; the account screen explains this.
- Keep the current private or public sharing settings for the game unless you intend to change them. Guest browser saving and sign-in session storage are separate. The provider handles the account, while the Original desk stays guest-only.

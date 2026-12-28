# 101 Challenges moderation service setup

This service is separate from GitHub Pages. GitHub Pages cannot safely keep OAuth secrets or enforce moderator permissions by itself.

## 1. Create the Cloudflare database

1. Sign in to Cloudflare and open **Workers & Pages → D1 SQL Database**.
2. Create a database named `101-challenges-moderation`.
3. Open its Console and run the complete contents of `worker/schema.sql`.
4. Copy the database ID into `worker/wrangler.toml`, replacing `REPLACE_WITH_YOUR_D1_DATABASE_ID`.

## 2. Create a GitHub OAuth App

1. Open GitHub **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Set the homepage URL to `https://friskygmd.github.io`.
3. Set the Authorization callback URL to your deployed Worker URL followed by `/auth/callback` (for example, `https://101-challenges-moderation.YOUR-SUBDOMAIN.workers.dev/auth/callback`).
4. Save the app. Keep its Client Secret private; do not put it in the website code or send it in chat.

## 3. Deploy the Worker

From the repository's `worker` directory, install Wrangler and deploy:

```sh
npm install --save-dev wrangler
npx wrangler deploy
```

Set these Worker secrets in Cloudflare's Worker settings (or with `npx wrangler secret put NAME`):

- `GITHUB_CLIENT_ID` — OAuth app Client ID.
- `GITHUB_CLIENT_SECRET` — OAuth app Client Secret.
- `SESSION_SECRET` — a long random secret, at least 32 random bytes.

The Worker uses `OWNER_GITHUB_USERNAME=FriskYGMD` from wrangler.toml. Only that account can manage the moderator allowlist. Moderators can accept or deny records, but cannot add moderators.

## 4. Connect the website

After deployment, copy the Worker base URL (without a trailing slash) into `RECORDS_API_URL` in `js/records-api.js`, then commit and publish the website. The Worker URL must match the OAuth callback URL exactly.

## 5. Test

1. Open `https://friskygmd.github.io/#/admin` and sign in as `FriskYGMD`.
2. Add a second GitHub account under **Manage moderators**.
3. Sign out and test the second account. It should be able to review records but must not see moderator-management controls.
4. Submit a test record using the public Submit page, then accept or deny it in the dashboard.

The GitHub OAuth app's secrets stay in Cloudflare. Never paste them into frontend JavaScript or public repository files.

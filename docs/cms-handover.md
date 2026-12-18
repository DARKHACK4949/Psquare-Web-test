# CMS (Keystatic): setup and handover

The site has a small CMS at `/keystatic` for the parts that change often.
Today that is **Careers: open roles**. It is free: there's no outside service. Saving in the
CMS writes the content into this repo as a commit, and Vercel redeploys as with
any other push.

- Config: `keystatic.config.ts` (the fields and their limits)
- Content it writes: `src/content/careers-roles.json`
- Admin page: `src/app/keystatic/`, API: `src/app/api/keystatic/`

## Turning it on for the live site (one time, about 15 minutes, all in the browser)

Until this is done, `/keystatic` on the live site shows "The CMS isn't set up
on this deploy yet." The rest of the site is unaffected. Below, `<domain>` is
the live address, e.g. `psquareweb.vercel.app`.

### 1. Create a GitHub App (on github.com)

Signed in as the account that owns the repo: **Settings → Developer settings →
GitHub Apps → New GitHub App** (for an organisation: the org's **Settings →
Developer settings → GitHub Apps**). Fill in:

- **GitHub App name:** e.g. `PSQUARE CMS`
- **Homepage URL:** `https://<domain>/keystatic`
- **Callback URL:** `https://<domain>/api/keystatic/github/oauth/callback`
- **Request user authorization (OAuth) during installation:** ticked
- **Webhook → Active:** unticked
- **Repository permissions:** Contents: **Read and write**, Pull requests:
  **Read-only** (Metadata: Read-only is added automatically)
- **Where can this GitHub App be installed?** Only on this account

Click **Create GitHub App**. On the page that opens:

- Copy the **Client ID**.
- Click **Generate a new client secret** and copy it (it's shown once).
- The **slug** is the last part of the app's public link,
  `github.com/apps/<slug>`.
- **Install App** (left menu) → install it on **only** the website repo.

### 2. Add the keys in Vercel

Vercel → the project → **Settings → Environment Variables**, for Production
(and Preview if you want it there too):

| Name                                    | Value                                                          |
| --------------------------------------- | -------------------------------------------------------------- |
| `KEYSTATIC_GITHUB_CLIENT_ID`            | the Client ID                                                  |
| `KEYSTATIC_GITHUB_CLIENT_SECRET`        | the client secret                                              |
| `KEYSTATIC_SECRET`                      | any random string of 40+ characters (use a password generator) |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | the slug                                                       |
| `NEXT_PUBLIC_KEYSTATIC_REPO`            | `owner/repo` of the repo Vercel deploys from                   |

Without `NEXT_PUBLIC_KEYSTATIC_REPO` it uses `DARKHACK4949/Psquare-Web-test`.

### 3. Redeploy

Vercel → **Deployments** → latest → **Redeploy**. Then open
`https://<domain>/keystatic` and click **Sign in with GitHub**.

## Who can edit

Anyone with write access to the GitHub repo can sign in and edit. Editors
without GitHub accounts: Keystatic Cloud adds an email login (free for small
teams; see keystatic.com for current limits). Switching to it is a config change.

## Moving the site to another GitHub account

Content and CMS live in the repo, so they move with it. After moving, repeat
the steps above on the new account: a new GitHub App installed on the new repo,
its keys and the new `NEXT_PUBLIC_KEYSTATIC_REPO` in the new Vercel project, and
a redeploy. Nothing in the code changes.

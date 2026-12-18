# CMS (Keystatic): setup and handover

The site has a small CMS at `/keystatic` for the parts that change often.
Today that is **Careers: open roles**. It is free: there's no outside service. Saving in the
CMS writes the content into this repo as a commit, and Vercel redeploys as with
any other push.

- Config: `keystatic.config.ts` (the fields and their limits)
- Content it writes: `src/content/careers-roles.json`
- Admin page: `src/app/keystatic/`, API: `src/app/api/keystatic/`

## Editing on your own machine (works now, no setup)

```bash
npm install
npm run dev
```

Open http://localhost:3000/keystatic, edit, and click **Save**. That changes the
file on disk; commit and push it as usual.

## Editing on the live site (one-time setup, about 15 minutes)

Until this is done, `/keystatic` on a deploy shows "The CMS isn't set up on
this deploy yet." The rest of the site is unaffected.

1. **Point it at the repo.** In Vercel → Project → Settings → Environment
   Variables, set:
   - `NEXT_PUBLIC_KEYSTATIC_REPO` = `owner/repo` of the GitHub repo Vercel
     deploys from (for example `psquare-company/website`). Without it, it uses
     `DARKHACK4949/Psquare-Web-test`.
2. **Create the GitHub App (Keystatic does it for you).** On your machine, with
   the same repo name:

   ```bash
   NEXT_PUBLIC_KEYSTATIC_STORAGE=github NEXT_PUBLIC_KEYSTATIC_REPO=owner/repo npm run dev
   ```

   Open http://localhost:3000/keystatic and follow the steps. It creates a
   GitHub App on the account that owns the repo, installs it on the repo, and
   writes four values into `.env` (don't commit that file):
   `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`,
   `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.

3. **Give the live site the keys.** Copy those four values into Vercel's
   Environment Variables, then **redeploy**.
4. In the GitHub App's settings, add the live callback URL:
   `https://<your-domain>/api/keystatic/github/oauth/callback`.

Then open `https://<your-domain>/keystatic` and sign in with GitHub.

## Who can edit

Anyone with write access to the GitHub repo can sign in and edit. Editors
without GitHub accounts: Keystatic Cloud adds an email login (free for small
teams; see keystatic.com for current limits). Switching to it is a config change.

## Moving the site to another GitHub account

Content and CMS live in the repo, so they move with it. After moving, repeat
the setup above for the new repo: set `NEXT_PUBLIC_KEYSTATIC_REPO`, create a new
GitHub App on the new account, put its keys in the new Vercel project, and
redeploy. Nothing in the code changes.

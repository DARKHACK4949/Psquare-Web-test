# CMS (Keystatic): setup and handover

The site has a small CMS at `/keystatic` for the parts that change often.
Today that is **Work** (the projects and their case studies) and **Careers: open roles**.
It is free: there's no outside service. Saving in the
CMS writes the content into this repo as a commit, and Vercel redeploys as with
any other push.

- Config: `keystatic.config.ts`; the Work fields and their limits are in `src/content/cms/projects.ts`
- Content it writes: `src/content/projects/<slug>.json` (one per project),
  `src/content/work-order.json` (which projects show where) and
  `src/content/careers-roles.json`
- Project files it writes: images to `public/images/work/<slug>/`, films to
  `public/media/projects/<slug>/`, each named after its field (e.g. `film/webm.webm`)
- Admin page: `src/app/keystatic/`, API: `src/app/api/keystatic/`

## Work: adding and editing projects

- **Edit a project:** Work: projects → the project → change → Save. Only what you
  changed is written; replacing an image or film keeps its file name.
- **Add a project:** Work: projects → Create. The required fields match what a
  case study needs. Sections marked optional (the story, the hard parts, photos
  in use, films, quote, results) are left out of the page when empty.
  Compress films first (a few MB each).
- **Where it shows:** a new project joins the end of the global Work page by
  itself and gets its page at `/work/<page address>`. To place it elsewhere,
  put it on the homepage, or show it in North America, use
  **Work: order and selection**.
- **Delete a project:** the bin icon on its page removes its text, images and
  films. It drops out of every list on its own.
- Don't change a project's page address once it is live: old links would break.
- Changes are live about two minutes after Save (Vercel rebuilds the site).
- `src/content/projects.generated.ts` is rebuilt from the JSON before every
  build (`scripts/projects.mjs`, which also measures the images); never edit it.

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

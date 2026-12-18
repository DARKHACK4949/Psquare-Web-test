# Developer handover

How to take this site over, run it, put it live and change it without breaking
it. The README covers the stack and the code layout; this page is the checklist.

## 1. Get the code

The whole site is in this repo: code, content, images and films. No other
service holds part of it. Fork it or copy it into the company's GitHub.

## 2. Run it

```bash
nvm use            # Node 22, pinned in .nvmrc
npm ci             # the exact versions in package-lock.json
npm run dev        # http://localhost:3000
```

In dev the CMS saves to files on your disk at `http://localhost:3000/keystatic`.
After adding or deleting a project there, restart `npm run dev` so its list
of projects is rebuilt.

## 3. Put it live (Vercel)

Import the repo in Vercel; it builds with the defaults. Set these in the
project's settings (Settings → Environments → Production). `.env.example`
lists them with notes.

| Setting                                                                                                                     | What for                                   | Without it                                 |
| --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                                                                                                      | The real domain: links, sitemap, previews  | Defaults to `https://psquarecompany.com`   |
| `RESEND_API_KEY` or `CONTACT_WEBHOOK_URL`                                                                                   | Contact form delivery                      | The form returns an error to every visitor |
| `CONTACT_TO`, `CONTACT_FROM`                                                                                                | Who gets enquiries, and the sender         | Defaults in the code                       |
| `UPLOAD_*`                                                                                                                  | Attachments on the contact form (S3 or R2) | Attachments are not stored                 |
| `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` | The CMS                                    | `/keystatic` shows "not set up yet"        |
| `NEXT_PUBLIC_KEYSTATIC_REPO`                                                                                                | The repo the CMS saves to (`owner/name`)   | Saves go to the old repo                   |

## 4. Move the CMS to the new repo

The CMS signs in through a GitHub App that belongs to one repo and one domain.
For the new home: create a new GitHub App, install it on the new repo, and set
the four keys and `NEXT_PUBLIC_KEYSTATIC_REPO`. `docs/cms-handover.md` has
every field to fill in. Editors need write access to the repo (GitHub → repo →
Settings → Collaborators).

## 5. Before every push

```bash
npm run lint && npm run typecheck && npm run format:check && npm run build && npm run test:e2e
```

GitHub runs the same checks on every push and pull request
(`.github/workflows/checks.yml`). A red cross on a commit means something
broke; its log names the step. Don't merge on red.

The browser tests open every page on desktop and mobile in both editions
(global and `/na`): navigation, Careers, the legal pages, the sitemap and the
North America routing.

## 6. Don't break these

- **CMS content files.** `src/content/projects/*.json`, `work-order.json`
  and `careers-roles.json` are written by the CMS. Edit them in the CMS, or
  keep their shape exactly if you edit them by hand. Prettier skips them on
  purpose.
- **Project file names.** A project's images and films are named after their
  field (`film/webm.webm`, `features/0/img/src.webp`). That is the CMS's own
  naming, so a save changes only what was edited. Renaming them by hand makes
  the next CMS save rename them back.
- **`src/content/projects.generated.ts`** is rebuilt before every build and
  dev start by `scripts/projects.mjs`, which also measures the images. Never
  edit it.
- **Project page addresses.** Changing one breaks every old link to it.
- **Files in `/public/media` outside `projects/`** are cached by browsers for
  a year. Replace one under a new name, or visitors keep the old file.
- **Old film links.** `src/lib/moved-media.json` redirects the films' old
  addresses. Keep it.
- **Design rules.** Colours, fonts, radii and easing come only from
  `src/styles/theme.css`; copy lives in `src/content/`; animate only
  transform and opacity. `CLAUDE.md` and `design/CLAUDE.md` list the rest.

## 7. If something breaks live

Vercel keeps every deploy. Deployments → the last good one → Promote (or
Instant Rollback). The site is back in seconds; fix the code after.

## Still to do (content and setup, not code)

- Case studies: the second overview paragraph, the results and the client
  quote are still placeholders. The site hides them until they are written in
  the CMS.
- Contact form: confirm the delivery key is set in Vercel (step 3).
- Analytics: no provider is connected yet. Events already go to
  `window.dataLayer` after cookie consent; connect Google Tag Manager, or swap
  `track()` in `src/lib/analytics.ts`.

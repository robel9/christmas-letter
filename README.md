# Christmas Letter

Write a letter, choose a design, and send a private link. The receiver gets a
sealed envelope. They tap it, the seal breaks, and the letter unfolds.

Next.js (App Router), TypeScript, Tailwind CSS, Motion, canvas particles and
Upstash Redis.

Before getting the link, the sender types a name and a phone number. There is no
code by SMS, so the number is not verified and gives no access to earlier
letters. The owner sees names and numbers on the admin page.

## Run it on your computer

You need Node.js 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open <http://localhost:3000>. No database is needed: without one, letters are
kept in memory and disappear when you stop the server.

To test on your phone, connect it to the same Wi-Fi and open
`http://<your computer's IP address>:3000`. If the page loads but does not
respond to taps, add that address to `allowedDevOrigins` in `next.config.ts`.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Production build |
| `npm start` | Runs the production build |
| `npm run lint` | Lint |
| `npm run typecheck` | Type check |

## Deploy on Vercel

**1. Put the code on GitHub.** Create an empty repository, then from this folder:

```bash
git init -b main && git add -A && git commit -m "Christmas Letter"
```

```bash
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
```

```bash
git push -u origin main
```

**2. Import it.** On [vercel.com/new](https://vercel.com/new), choose the
repository and press **Deploy**. Vercel detects Next.js; change nothing. The
site will open, but letters cannot be saved until the next step.

**3. Connect Upstash Redis.**

1. Open the project in Vercel and go to **Storage**.
2. Choose **Create Database**, then **Upstash**, then **Redis**.
3. Pick a region near your users and the plan you want, then create it.
4. Connect it to this project for Production and Preview. Leave the variable
   prefix as it is.
5. Under **Settings → Environment Variables**, check that `KV_REST_API_URL` and
   `KV_REST_API_TOKEN` are there.

**4. Add your contact address.** In the same place, add `REPORT_EMAIL`. It is
used by the "Report this letter" link, so receivers can see it. The link stays
hidden while the variable is empty.

Add `ADMIN_PASSWORD` too: a long password of your own, at least 10 characters. It
opens the admin page at `/admin`.

**5. Redeploy.** Go to **Deployments**, open the menu on the latest one and
choose **Redeploy**. New variables only apply to new deployments.

**6. Your own domain (optional).** Add it under **Settings → Domains**, set
`NEXT_PUBLIC_SITE_URL` to it (for example `https://letters.example.com`), and
redeploy. Shared links and QR codes will then always use that address.

**7. Check it.** Create a letter, open the link on your phone, and send it to
yourself on WhatsApp and Telegram to see the preview.

If Preview deployments ask visitors to log in, that is Vercel's Deployment
Protection. Share links from the Production address.

### Use the real database locally (optional)

```bash
npx vercel link
```

```bash
npx vercel env pull .env.local
```

## Environment variables

See `.env.example`.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | On Vercel | Letter storage and rate limits. `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` also work. |
| `REPORT_EMAIL` | Recommended | Contact for "Report this letter" |
| `ADMIN_PASSWORD` | For `/admin` | Opens the admin page. Changing it signs everyone out. |
| `NEXT_PUBLIC_SITE_URL` | Optional | Fixed address for shared links |

## Admin page

`/admin` lists the letters (names, design, date and who sent them) and the people
who logged in (name, phone, number of letters). It can find a reported letter by
its link and delete it. It never shows the text of a letter. Signing in lasts 12
hours, and one address can try 10 times an hour. Letters saved before this page
existed are not listed.

## Change things

| To change | Edit |
| --- | --- |
| Name, character limits, expiry, letters per hour | `src/config/site.ts` |
| Any text, in English or Amharic | `src/i18n/translations.ts` |
| Handwriting fonts | `src/fonts/index.ts`, `src/components/handwriting.ts` |
| Colours, fonts, paper or music of a design | `src/designs/<id>/config.ts` |
| Artwork of a design | `src/designs/<id>/index.tsx` |
| The opening animation | `src/components/LetterExperience.tsx` |

If you change the expiry, also change the "12 months" sentences in the
translations file.

### Add a design

1. Copy a folder in `src/designs` and give it a new id.
2. Change its `config.ts`, and draw its scene, envelope, seal, paper and final
   effect in `index.tsx`. The parts are described in `src/designs/types.ts`.
3. Add the id to `designIds` in `src/lib/letter.ts`, the config to
   `src/designs/catalog.ts`, the artwork to `src/designs/kits.tsx`, and its name
   to both languages in the translations file. TypeScript lists anything missing.
4. Create its link preview picture. With `npm run dev` running:

```bash
npm install --no-save playwright && npx playwright install chromium
```

```bash
node scripts/make-previews.mjs
```

### Music

Each design has its own track in `public/audio`. They are original recordings,
generated by `scripts/make-music.mjs` from melodies that are out of copyright
(the Genna piece is an original composition). To use other music, replace the
file and keep its name. If a file is missing, the letter opens in silence.

## Privacy

- Letters are only reachable through a random 16-character id. Letter and share
  pages are `noindex` and send no referrer.
- Link previews and page metadata contain the names, never the message.
- Letters are deleted by Redis after 365 days and cannot be edited.
- The sender's name and phone number are stored apart from the letter, shown only on
  the admin page, and deleted 12 months after that person's last letter.
- Letter text and phone numbers are never logged. IP addresses are only stored as a hash, for rate
  limiting.

To remove a reported letter, paste its link on the admin page and delete it. The id
in the subject of the report email works too. A copy of
the preview picture can stay in Vercel's cache for up to a day.

## Fonts and licences

All fonts are open source: SIL Open Font License 1.1, except Special Elite
(Apache 2.0). They are stored in `src/fonts/files` and `assets/fonts`. The
artwork, textures and music are original to this project.

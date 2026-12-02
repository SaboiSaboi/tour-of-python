# Analytics

Our own usage counts for tourofpython.dev: a Cloudflare Worker with a D1
(SQLite) database. The site sends a count for each page view and for a few
events. The Worker keeps **daily totals only**: no row per visit, no IP
address, no user agent, no ID. See `schema.sql`.

- `POST /e` takes one count from the site (`navigator.sendBeacon`). Counts
  from other origins are refused, bots are skipped, and anything that doesn't
  match the format in `src/validate.js` is dropped.
- `GET /stats` shows the numbers. Any user name, and the `STATS_PASSWORD`
  secret as the password. Add `?days=7` (up to 400) for another range.
- A daily cron deletes counts older than about 13 months.

What the site sends, and when, is in
`client/app/composables/useAnalytics.ts`. It sends nothing in local dev, in
forks without `NUXT_PUBLIC_ANALYTICS_URL`, in automated browsers, or when the
browser sends Do Not Track or Global Privacy Control.

## Tag the links you share

Apps (Slack, Discord, email, most Hacker News readers) open links without a
referrer, so those visits show up as "Direct or unknown". Add `?ref=<tag>` to
a link you post, like `https://tourofpython.dev/?ref=hn`, and the visit counts
under that tag. The site removes the tag from the address bar after reading
it, so a copied link doesn't carry it on.

Only tags in `TAGS` in `src/validate.js` are kept: hn, reddit, lobsters, x,
bluesky, mastodon, linkedin, devto, producthunt, github, youtube, discord,
slack, email, newsletter. To add one, add it there and deploy the Worker
before posting the link.

## Set it up

You need a Cloudflare account. The domain doesn't have to move to Cloudflare.

```sh
cd analytics
npm install
npx wrangler login
npx wrangler d1 create analytics      # copy database_id into wrangler.toml
npm run schema                        # create the table
npx wrangler secret put STATS_PASSWORD
npm run deploy                        # prints https://tour-of-python-analytics.<you>.workers.dev
```

Then in the GitHub repo, add an Actions variable (Settings > Secrets and
variables > Actions > Variables): `ANALYTICS_URL` set to the Worker URL plus
`/e`. The next deploy of the site turns counting on.

## Work on it

```sh
npm test       # validation and stats page
npm run dev    # local Worker on http://localhost:8787 with a local database
```

Locally, pass the site's origin and a password:
`npx wrangler dev --var ALLOWED_ORIGINS:http://localhost:3000 --var STATS_PASSWORD:test`.

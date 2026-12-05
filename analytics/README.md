# Analytics

Our own usage counts for tourofpython.dev: a Cloudflare Worker with a D1
(SQLite) database. The site sends a count for each page view and for a few
events. The Worker keeps **daily totals only**: no row per visit, no IP
address, no user agent, no ID. See `schema.sql`.

For **Online now**, each visible tab sends a bare `{"k":"ping"}` about once a
minute. The Worker keeps one total per minute in the `live` table, and a cron
deletes rows older than 10 minutes every 5 minutes. `/stats` shows the last
full minute's total: roughly the number of open tabs, not people. Pings count
toward the Workers free tier (100,000 requests a day): each open tab adds about
60 an hour.

- `POST /e` takes one count from the site (`navigator.sendBeacon`). Counts
  from other origins are refused, bots are skipped, and anything that doesn't
  match the format in `src/validate.js` is dropped.
- `GET /stats` shows the numbers. Any user name, and the `STATS_PASSWORD`
  secret as the password. Add `?days=7` (up to 400) for another range.
- **Recent sources** on `/stats` shows where visits came from today,
  yesterday and over the last 7 days. Click a column header to sort by it
  (`?sort=today|yesterday|week|source`).
- Filter the page by source and device with the form at the top, or click a
  source name. In the link: `?source=tag:hn`, `?source=direct`,
  `?source=https://www.google.com`, `?device=mobile|tablet|desktop|unknown`.
  Page views and events aren't stored with a source or device, so those
  sections are hidden while a filter is on.
- A daily cron deletes counts older than about 13 months.

After pulling a change to `schema.sql`, run `npm run schema` again before
`npm run deploy`. It only creates tables that don't exist yet.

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
slack, email, newsletter. A visit with any other tag still counts, as "Direct
or unknown". To see a new tag by name, add it there and deploy the Worker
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

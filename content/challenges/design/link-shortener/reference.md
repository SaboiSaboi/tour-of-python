# Reference design

One good answer, not the only one. Compare reasoning, not wording.

## Requirements

- Create a short link for a long URL. Redirect a short link to its long URL.
- Optional: custom codes, expiry dates, click counts.
- Out of scope: user accounts, editing links.
- Non-functional: redirects must be fast (under about 50 ms) and highly
  available, because a broken redirect is a broken link everywhere it was
  shared. Creating links can be a little slower.

## Estimates

- 1 million new links a day, about 12 per second, with peaks of about 50.
- 100 redirects per link created: 100 million a day, about 1,200 per second,
  with peaks of about 5,000. **Reads outnumber writes 100 to 1**, so design for
  reads.
- Each row is about 500 bytes. 1M a day × 365 × 5 years is about 1.8 billion
  rows, about 1 TB. That fits on one database with replicas.

## API

- `POST /links` with `{"url": "...", "custom_code"?: "..."}` returns
  `201 {"code": "aZ3k9Q", "short_url": "..."}`. 400 for a bad URL, 409 if the
  custom code is taken.
- `GET /{code}` returns a redirect to the long URL, or 404.
- **302 (temporary) vs 301 (permanent):** browsers cache a 301 and may skip
  your server for a long time after. That is cheaper, but you lose click counts
  and can't take a bad link down for people who already followed it. Choose 302
  if analytics or disabling links matter.

## Data model

`links(code PRIMARY KEY, long_url, created_at, expires_at)`. Every lookup is by
code, a key-value access pattern. Postgres is fine at this size. A key-value
store like DynamoDB also fits and scales out more easily.

## Components and flow

Clients go to a load balancer, then stateless app servers, then a cache
(Redis), then the database (a primary with read replicas).

- **Redirect:** look in the cache. If it's there, redirect. If not, read a
  replica, fill the cache, then redirect. A small share of links get most of
  the clicks, so the cache absorbs most reads.
- **Create:** make a code, insert it into the primary, return it.

## Short codes

- 62 characters (a-z, A-Z, 0-9). 62^6 is about 57 billion, so 6 characters
  covers 1.8 billion links with plenty of room. 7 gives 3.5 trillion.
- **Counter plus base-62:** each new link takes the next number from a
  counter, written in base 62. No collisions are possible. To avoid one counter
  being a bottleneck, each app server reserves a block of 1,000 numbers at a
  time. The downside is that codes are guessable in order. Shuffle the bits if
  that matters.
- **Random code plus a uniqueness check:** insert with the code as the primary
  key, and retry on conflict. Simple, but collisions become more common as the
  table fills.
- **Hash of the URL:** the same URL gives the same code, but you still have to
  handle collisions after cutting the hash short.

## Bottlenecks and tradeoffs

- Reads hit the cache first, then replicas. Add replicas for read scale.
- If the cache goes down, every read lands on the database. Keep enough
  replicas to survive that for a while.
- If the primary goes down, creating links stops but redirects keep working
  from replicas and cache. That is the right way round for this product.
- Abuse: rate-limit creation per IP or API key, and check URLs against a
  malware blocklist.
- **Tradeoff:** a 302 costs more server load than a 301, in exchange for
  analytics and the ability to change or disable a link.

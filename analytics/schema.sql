-- Daily counts only. There is no row per visit, and nothing that identifies
-- a person: no IP address, no user agent, no ID.
CREATE TABLE IF NOT EXISTS counts (
  day TEXT NOT NULL,          -- UTC date, YYYY-MM-DD
  kind TEXT NOT NULL,         -- visit | page | event
  name TEXT NOT NULL,         -- page path, or event name with its detail
  ref TEXT NOT NULL DEFAULT '',     -- referring site, for visits only
  device TEXT NOT NULL DEFAULT '',  -- mobile | tablet | desktop, for visits only
  n INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, kind, name, ref, device)
);

-- Open tabs right now, for "Online now" on /stats. Each visible tab sends a
-- ping about once a minute; this keeps one total per minute and nothing else.
-- A cron deletes rows older than 10 minutes, every 5 minutes.
CREATE TABLE IF NOT EXISTS live (
  minute INTEGER PRIMARY KEY, -- minutes since 1970-01-01, UTC
  n INTEGER NOT NULL DEFAULT 0
);

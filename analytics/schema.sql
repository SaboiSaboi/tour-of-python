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

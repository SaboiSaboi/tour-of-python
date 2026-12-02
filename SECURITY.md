# Security policy

## Reporting a problem

Please don't open a public issue for a security problem.

Report it privately with GitHub's
[private vulnerability reporting](https://github.com/SaboiSaboi/tour-of-python/security/advisories/new).
Say what you found, how to reproduce it, and what an attacker could do with it.
We aim to reply within a week.

Only the latest version on `main` (and the live site built from it) gets fixes.

## How the app is built, and what we worry about

Tour of Python is a static site. There is no server of ours that runs code,
stores accounts, or holds keys.

- **Learner code runs only in the browser.** Python runs in
  [Pyodide](https://pyodide.org) inside a Web Worker. It can't touch the page,
  and a stuck run is stopped by ending the worker. Ways to escape the worker,
  or to reach the page from Python, are in scope.
- **Shared links and AI output are untrusted.** A challenge opened from a
  share link (the challenge lives in the URL fragment) or written by an AI
  for a practice interview can contain anything. All Markdown is sanitized with
  [DOMPurify](https://github.com/cure53/DOMPurify) before it is shown. A way
  to run script in the page from a challenge, link, or AI answer is a bug we
  want to hear about. Every built page also carries a Content-Security-Policy
  that allows only our own scripts, Pyodide's path on jsDelivr, and the
  inline scripts Nuxt writes (by hash).
- **The optional AI key stays in your browser.** If you give the practice
  interview page your own Anthropic API key, it is kept only in this browser's storage
  and sent only to the provider (`api.anthropic.com`). A way for a page, a
  link, or a challenge to read or send that key anywhere else is in scope.
- **Progress and drafts** are kept in `localStorage` in your browser. The
  app doesn't send them anywhere.
- **Usage counts.** The live site counts page views and a few events (a
  lesson solved, Python failing to load, a share link opened) with our own
  Cloudflare Worker (`analytics/`). A count carries the page path or a fixed
  event name, and for the first page of a visit, the referring site's name (or a link tag from a
  fixed list, like `?ref=hn`, or "this site" for a reload or new tab) and
  a device size (mobile, tablet or desktop). When a tab closes, it sends the
  number of pages seen and the time spent, as ranges ("2-3", "1-5m"). Visits
  are marked new or returning by whether the browser already had progress,
  drafts or a theme saved; nothing extra is stored for this. Script errors
  are counted by area of the site, without the error text. It never carries code, answers,
  AI replies, keys, or anything from a share link. The Worker checks each
  count against a strict format and stores daily totals only: no IP address,
  user agent or ID. No cookies, and nothing is counted when the browser sends
  Do Not Track or Global Privacy Control. A way to make the site send more,
  to store anything else, or to read `/stats` without the password is in
  scope.

Out of scope: problems that need an already compromised browser or device,
and the cost of calls made with your own AI key.

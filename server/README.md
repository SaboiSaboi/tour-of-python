# Server (not built yet)

Version 1 runs entirely in the browser: Python runs in Pyodide, and progress is
saved in localStorage. Nothing here is needed to use the site.

Django comes in for the features a browser can't do on its own:

- **Accounts and synced progress**, so progress follows you between devices.
- **AI feedback on system design worksheets.** The API key has to stay on a
  server, never in the browser.

The server should never run learners' code. All code runs in Pyodide in the
browser, which keeps the server simple and safe.

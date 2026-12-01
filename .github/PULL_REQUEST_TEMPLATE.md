## What this changes

<!-- One or two sentences. Link the issue if there is one. -->

## Checklist

- [ ] One thing per pull request.
- [ ] `python3 runner/check_all.py` passes (or `make check-all`).

For new or changed exercises:

- [ ] The starter fails and the solution passes (`make check EX=...`).
- [ ] Every function has type hints and a doctest that shows the input shape.
- [ ] Tests are plain `test_*` functions using `checks.py`. Speed tests use `grows_like` with a worst-case input.
- [ ] Plain, short sentences. No em dashes.
- [ ] This is my own work, not copied from a paid site or book.

For app changes:

- [ ] `cd client && npx nuxi typecheck` is clean.
- [ ] Untrusted Markdown goes through the sanitizing helper.
- [ ] Checked in light and dark mode, and at phone width.

# Contributing to Tour of Python

Thanks for helping. This project is free for everyone, and it gets better one
lesson and one challenge at a time. New challenges are the most useful thing
you can add.

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Write a challenge.** Use the Challenge Builder in the app, or write the
  files by hand. See below.
- **Fix or improve a lesson.** Typos, clearer wording, better examples.
- **Report a bug** or **suggest a challenge** with an
  [issue](https://github.com/SaboiSaboi/tour-of-python/issues/new/choose).
- **Improve the app.** Check open issues first, and open one before a big change
  so we can agree on the approach.

## Running it

You need Node 22 (see `.nvmrc`) and, to check exercises, Python 3.14 (the version the browser runs).

```sh
cd client
npm install
npm run dev        # http://localhost:3000
```

Or with Docker, from the repo root:

```sh
make build         # build the dev image and install deps in a volume
make up            # http://localhost:3000
make help          # every target
```

`npm run dev` first runs `npm run content`, which turns `content/` and
`runner/` into JSON under `client/public/content/`. After you edit content, run
`npm run content` (or `make content`) and reload the page.

## Adding a challenge

### The easy way: the Challenge Builder

Open `/create` in the app. Pick a track (debugging, performance or
algorithms), then write the ticket, starter code, tests and solution. The
builder runs them in your browser with the same runner the site uses. It checks
that the starter fails and the solution passes.

When both checks are green, download the zip. Unzip it into
`content/challenges/<track>/`, so you get `content/challenges/<track>/<slug>/`.
Then run the checks below and open a pull request.

### By hand

```
content/challenges/<track>/<slug>/
  meta.json          title, difficulty (1-3), minutes, concepts, files, test
  TICKET.md          the problem, as the learner sees it
  *.py               starter code and the test file
  hints.json         optional: list of hints, shown one at a time
  solution/*.py      the fixed or finished code
  solution/WHY.md    what each bug was, or why the solution works
  reference.md       design track only: the reference design
```

1. Make a folder under `content/challenges/<track>/`.
2. Write the starter code, a test file, `TICKET.md` and `meta.json`.
   `meta.json` lists the editable `files` and the `test` file. For debugging,
   set `bugs` to the number of planted bugs.
3. Put the fixed code in `solution/`, with a `WHY.md`.
4. Check that the starter fails and the solution passes.

For the design track, `meta.json` also has `worksheet` (the steps of the
walkthrough, each with `id`, `title` and the question to think about as
`prompt`) and `checklist` (what interviewers listen for, written as advice).
`reference.md` holds the strong answer, with one `## ` heading per step in the
same order: the app opens each part under its step. If the count doesn't
match, it shows the reference as one block instead. There is no code to run.

Tour lessons live in `content/tour/<NN-chapter>/<NN-lesson>/` with
`lesson.md` and `main.py`. Add `test_main.py` and `solution/main.py` to make
the lesson an exercise.

### Checking your work

Every new or changed exercise must fail as a starter and pass as a solution.

```sh
python3 runner/runner.py content/challenges/debugging/wont-run
python3 runner/runner.py content/challenges/debugging/wont-run --solution

python3 runner/check_all.py      # every exercise in content/
```

With Docker, no local Python needed:

```sh
make check EX=content/challenges/debugging/wont-run
make check-all
```

CI runs `check_all.py` on every pull request.

## Content style

- Every function in exercise code has type hints and a doctest example that
  shows the input shape.
- Tests are plain `test_*` functions that use `assert` or the helpers in
  `runner/checks.py` (`eq`, `close`, `raises`, `grows_like`). No pytest.
- Speed tests use `grows_like` with a worst-case `make_input`, or slow code can
  pass by luck. Pick `n` so the slow version takes a second or two at `8 * n`,
  not minutes.

  ```python
  from checks import grows_like
  grows_like("O(n)", find_duplicates, lambda size: [f"S{i}" for i in range(size)], n=1500)
  ```

- Plain, short sentences in lessons and tickets. No em dashes.
- Write tickets like a real work ticket: what is wrong or what is needed, not
  how to fix it. Save the how for hints and `WHY.md`.
- Your own work only. Don't copy problems from paid sites or books.
- A challenge from a real interview is welcome. Rewrite it in your own words,
  and don't share questions you agreed to keep private.

## Changing the app

- The client is Nuxt 4 with `ssr: false`, Tailwind CSS 4 and CodeMirror 6.
- All Python runs in the browser via Pyodide in a Web Worker. Never add a server
  that runs learners' code.
- Markdown from share links and AI output is untrusted. Always render Markdown
  through the sanitizing helper, never with raw `v-html` on unsanitized text.
- Dependency versions are pinned on purpose. CodeMirror packages must stay on a
  single copy of `@codemirror/state` and `@codemirror/view`.
- Typecheck must stay clean: `cd client && npx nuxi typecheck` (or
  `make typecheck`).
- The end-to-end test must pass. It drives every main flow in your installed
  Chrome, with real Pyodide:

  ```sh
  cd client
  npm run generate
  node e2e/serve.mjs .output/public 8099 &
  npm run e2e -- http://localhost:8099
  ```

  It also runs against the dev server: `npm run e2e -- http://localhost:3000`.
- New or changed content must also pass in the browser's Python (Pyodide),
  where threads and `input()` don't exist:
  `npm run e2e:content -- http://localhost:8099` (same server as above).

## Pull requests

- Keep each pull request to one thing: one challenge, one fix, one feature.
- Write commit messages in the imperative, with a short first line:
  `Add performance challenge: slow-report`, `Fix hint order in merge-bookings`.
- Fill in the pull request checklist.
- A maintainer reviews every pull request before it merges. For challenges we
  check that the ticket is clear, the tests are fair, the solution is right, and
  the content is original. This review is how we keep community challenges
  good.

## License

By contributing, you agree that your code (including `.py` files under
`content/`) is released under the [MIT License](LICENSE), and your writing
under `content/` (`.md` and `.json` files) under
[CC BY 4.0](content/LICENSE.md).

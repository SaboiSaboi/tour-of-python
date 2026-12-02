# Tour of Python

**Free, open-source Python interview practice that runs entirely in your browser.**

[![CI](https://github.com/SaboiSaboi/tour-of-python/actions/workflows/ci.yml/badge.svg)](https://github.com/SaboiSaboi/tour-of-python/actions/workflows/ci.yml)
[![Code: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Lessons: CC BY 4.0](https://img.shields.io/badge/lessons-CC%20BY%204.0-lightgrey.svg)](content/LICENSE.md)

**Try it: <https://tourofpython.dev>**

A tour of Python in the style of the Go tour, plus interview practice: fix
bugs, speed up slow code, solve algorithm problems and work through a system
design. It's for job seekers who want to brush up on fundamentals and get
ready for technical interviews.

<a href="https://tourofpython.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/landing-dark.png">
    <img src="docs/images/landing-light.png" alt="The Tour of Python home page: the name, what the tour is, and a two sum lesson with its output and 5 of 5 tests passed." width="100%">
  </picture>
</a>

Every lesson runs real Python in your browser. Exercises check your answer:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/lesson-dark.png">
  <img src="docs/images/lesson-light.png" alt="A lesson page: the tour contents on the left, the lesson text in the middle, and the editor on the right with 5 of 5 tests passed." width="100%">
</picture>

## Why

- **Free and open source.** No ads. The code is MIT and the lessons are CC BY.
- **No account.** Open the page and start. Progress is saved in your browser.
- **Your code runs in your browser.** Python runs in
  [Pyodide](https://pyodide.org) inside a Web Worker. There is no server that
  runs your code, and you can stop an endless loop with the Stop button.
- **Written by the community.** Anyone can write a challenge, in the app or by
  hand, and send it as a pull request.
- **Practice for the real interview.** Debugging and performance rounds are
  common in interviews and rare on practice sites. Here they are first-class.

## What's in it

**The tour.** Short lessons with code on the right that you can run and change.
Some lessons end in a small exercise with a **Check** button.

**Challenges**, in four tracks:

| Track | You get | It's checked by |
|---|---|---|
| Debugging | Code with planted bugs, and tests that are correct | Tests pass. It also warns if you changed far more lines than there were bugs |
| Performance | Code that's right but too slow | Tests pass, plus a speed test: the code is timed on an input and on one 8 times bigger, and fails if it slows down faster than the target complexity |
| Algorithms | A problem and an empty function | Tests, including a speed test. You must write your approach and complexity before the solution unlocks |
| System design | A walkthrough of one design question, step by step | How a strong answer handles each step, and what interviewers listen for |

Every challenge has a target time. **Interview mode** starts a clock and hides
hints and solutions.

**Challenge Builder** (`/create`). Write a debugging, performance or
algorithms challenge in the browser. It checks that the starter fails and the
solution passes, using the same runner as the site. Then you can play it, share
it as a link, or download a zip to submit as a pull request. A share link holds
the whole challenge, compressed into the URL fragment (the part after `#`), which
browsers don't send to the server when they load the page.

**My challenges.** Challenges you built, opened from a link, or generated are
kept in your browser.

**Practice interview** (`/interview`). Paste a job description. An AI writes
the coding rounds that job's interviewers would likely set, in that job's
world: debugging, performance and algorithms rounds. Every round is checked in
your browser (starter fails, solution passes), then you take them one after
another against the clock. No account or key is needed:

- Copy the prompt into any AI chat you like (free plans work), and paste the
  reply back.
- Or, optionally, use your own Anthropic API key to skip the copy and paste.
  It is stored only in your browser and sent only to `api.anthropic.com`.

## Quick start

```sh
cd client
npm install
npm run dev        # http://localhost:3000
```

Or with Docker, from the repo root:

```sh
make build         # build the dev image and install deps in a volume
make up            # http://localhost:3000, source is bind-mounted
make content       # after editing content/ or runner/
make check EX=content/challenges/debugging/wont-run
make check-all     # every exercise in content/
make typecheck
make prod          # static build served by nginx on http://localhost:8080
```

`npm run dev` first runs `npm run content`, which turns `content/` and
`runner/` into JSON under `client/public/content/`. After editing content, run
`npm run content` again and reload the page.

`npm run generate` builds a static site in `client/.output/public` that can be
hosted anywhere. The live site is deployed to GitHub Pages on every push to
`main`.

## Contributing

New challenges are the most useful thing you can add. Read
[CONTRIBUTING.md](CONTRIBUTING.md) for how to write one, how to check it, and
the content style. In short:

1. Write it in the Challenge Builder, or make a folder under
   `content/challenges/<track>/` by hand.
2. Check that the starter fails and the solution passes:

   ```sh
   python3 runner/runner.py content/challenges/debugging/wont-run
   python3 runner/runner.py content/challenges/debugging/wont-run --solution
   python3 runner/check_all.py
   ```

3. Open a pull request. A maintainer reviews every one.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). Report security
problems privately, as described in [SECURITY.md](SECURITY.md).

## Layout

```
content/
  tour/<NN-chapter>/chapter.json        {"title": "..."}
  tour/<NN-chapter>/<NN-lesson>/
    lesson.md                           first "# heading" is the title
    main.py                             the code shown and run
    test_main.py                        optional: makes it an exercise
    solution/main.py                    optional
  challenges/<track>/<slug>/
    meta.json                           title, difficulty (1-3), minutes, concepts, files, test
    TICKET.md                           the problem, as the learner sees it
    *.py                                starter code and the test file
    hints.json                          optional: list of hints, shown one at a time
    solution/*.py, solution/WHY.md      the fix, and why
    reference.md                        design track: the reference design
runner/
  runner.py                             runs code and tests (browser and command line)
  checks.py                             helpers tests import: eq, close, raises, grows_like
  check_all.py                          checks every exercise in content/
client/                                 Nuxt app (SPA, no server rendering)
analytics/                              usage counts: Cloudflare Worker + D1
server/                                 Django, later; see server/README.md
```

Built with Nuxt 4 (SPA), Tailwind CSS 4, CodeMirror 6 and Pyodide.

## Roadmap

- More content. About 10 challenges per track is the first goal.
- Hidden tests for the algorithms track, so the learner sees only the examples.
- Community ratings for challenges.
- Spaced review: bring back concepts that were slow or failed.
- Optional accounts and synced progress (Django, later).

## License

- Code: [MIT](LICENSE).
- Lessons and other writing under `content/` (`.md` and `.json` files): [CC BY 4.0](content/LICENSE.md).
- Python files under `content/` (starters, tests, solutions): MIT, like the rest of the code.
- Third-party software (font and libraries): [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Copyright (c) 2026 The Tour of Python Authors.

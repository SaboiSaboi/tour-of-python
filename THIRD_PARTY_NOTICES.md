# Third-party notices

Tour of Python's own code is MIT (`LICENSE`) and its lessons are CC BY 4.0
(`content/LICENSE.md`). The site also includes work by others, under their
own licenses.

## Font

JetBrains Mono, copyright 2020 The JetBrains Mono Project Authors, under the
SIL Open Font License 1.1. The license text ships with the site at
`/licenses/JetBrainsMono-OFL.txt` (source: `client/public/licenses/`).

## npm packages

Every build writes `/licenses/third-party.txt`: the name, version and full
license text of each npm package in the browser bundle (CodeMirror, Vue,
Nuxt's runtime, DOMPurify, marked, fflate, zod, the Anthropic SDK and their
dependencies). The list comes from the modules the bundler included
(`client/scripts/license-notices.ts`), so it stays current when dependencies
change.

## Loaded, not redistributed

Pyodide (MPL 2.0) and the Python packages it provides load from the
jsDelivr CDN at run time. The site does not copy them.

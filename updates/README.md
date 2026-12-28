# Portfolio content updates

The deployed `gh-pages` branch contains newer content than `main`. This update
starts from published commit `6ee42faebfdba7d38e4dcc712a82ebe6babc6135` to preserve
the current biography, projects, resume, and featured Singapore talk.

`october-2026.json` contains the featured talk and four workshop papers.
The two local PDFs are in `/pdf/`.

`autosim.json` adds the [December preprint](https://arxiv.org/abs/2612.11280)
to New Papers and Publications and the [AutoSim project](https://pub.sakana.ai/autosim/)
to Projects. New Papers shows the first three entries. Publications keeps all
five 2026 papers, including the separate SimBioChem workshop paper and its PDF.
There is no conference section or conference navigation item.
The [logo and viewer demo](https://github.com/SakanaAI/AutoSim/tree/52c3e9ace566c3cdad1a31a5daac601fb571c0de/docs/assets)
come from SakanaAI/AutoSim. The logo is unchanged. The demo was converted from
GIF to MP4 and loops automatically, muted and inline. Its first frame
is stored as a lossless WebP poster. See
[`autosim-LICENSE.txt`](../assets/autosim-LICENSE.txt).

`apply-update.cjs` applies narrowly scoped AST edits to the original
published bundle, parses the result, and gives it a new content hash. It retains
the original bundle so existing cached HTML continues to work. Run the following
from the Pages checkout with dependencies installed in the main checkout.

```sh
node updates/apply-update.cjs "$PWD" ../stefania11.github.io
../stefania11.github.io/node_modules/.bin/vite preview --outDir . --host 127.0.0.1 --port 4173 --strictPort
```

The dependency directory must contain a package.json and installed
`@babel/parser` and `@babel/traverse` (available in the existing main-branch
project's npm dependencies). The script reads the fixed base commit and does
not publish. Deployment is a regular fast-forward commit to `gh-pages`.

Before switching publication back to the `main` workflow, reconcile the
pre-existing source/deployment differences to avoid reverting live content.

The homepage puts project images above the text on narrow screens.

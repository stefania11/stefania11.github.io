# Portfolio content updates

The deployed `gh-pages` branch contains newer content than `main`. This update
starts from published commit `6ee42faebfdba7d38e4dcc712a82ebe6babc6135` to preserve
the current biography, projects, resume, and featured Singapore talk.

`october-2026.json` contains the featured talk and four workshop papers.
The two local PDFs are in `/pdf/`.

`autosim.json` adds the [December preprint](https://arxiv.org/abs/2612.11280)
to New Papers and Publications and the [AutoSim project](https://pub.sakana.ai/autosim/)
to Projects. Publications keeps all five 2026 papers, including the separate
SimBioChem workshop paper and its PDF.

`cmm-iclr-2027.json` lists [Continuous Memory Machines](https://openreview.net/forum?id=cKscm6ONRj)
as an ICLR 2027 full paper. Its [arXiv entry](https://arxiv.org/abs/2610.07907)
also identifies the 2026 PALM workshop version. Publications lists both
versions under their respective years. New Papers features the ICLR version
alongside the AutoSim preprint and Neural Fields Encode Adaptation Geometry.

`agentic-making-chi-2027.json` lists [Agentic Making](https://agentic-making.github.io/Workshop/)
under 2027 on Publications. The title and ten authors follow the proposal’s
ACM reference. The [CHI 2027 program](https://chi2027.acm.org/authors/workshops/accepted-workshops/)
lists it as workshop W3. The entry links to the workshop site and appears
under Creative Computing and Multimodal AI.

The hero arrow leads to New Papers. The sections that follow are Projects,
Talks, About and Contact. Projects contains AutoSim and Self-Improving Research
Agents, with media above the text on narrow screens.

The [logo and viewer demo](https://github.com/SakanaAI/AutoSim/tree/52c3e9ace566c3cdad1a31a5daac601fb571c0de/docs/assets)
come from SakanaAI/AutoSim. The logo is unchanged. The project card loops the
first four side-by-side comparisons as animated WebP. The first frame appears
while the animation loads, when paused, and when reduced motion is requested.
Selecting the preview opens the complete 9.6-second MP4, including the
simulator, code and equation views. See [`autosim-LICENSE.txt`](../assets/autosim-LICENSE.txt).

To regenerate the loop, use the original `docs/assets/autosim-overview.gif`
from the linked revision. Keep frames 0–38 and slow playback for readability.
The short opening shear-flow example has a longer hold per frame.

```sh
work=$(mktemp -d)
magick "${AUTOSIM_REPO}/docs/assets/autosim-overview.gif[0-38]" -loop 0 "$work/comparisons.gif"
gif2webp -lossy -q 80 -sharp_yuv -m 5 -mt "$work/comparisons.gif" -o "$work/demo.webp"
webpmux -duration 180 -duration 360,1,3 "$work/demo.webp" -o assets/autosim-comparisons.webp
```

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

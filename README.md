# Yao (Marc) Wang — personal homepage

Source of <https://marcwong.github.io/>, built with [Astro](https://astro.build/)
on the Orbit résumé design by Xiaoying Riley at
[3rd Wave Media](http://themes.3rdwavemedia.com/) (originally ported to Jekyll as
[online-cv](https://github.com/sharu725/online-cv)).

## Layout

| Path | What |
| --- | --- |
| `src/data/data.yml` | English content (`/`, `/memories/`, `/print`) |
| `src/data/data_zh.yml` | Chinese content (`/zh/`, `/zh/memories/`) |
| `src/data/pool.yml` | Billiard matches; `/pool/` is computed from it |
| `src/pages/` | One `.astro` file per URL |
| `src/components/` | Page sections (sidebar, publications, memories, pool, …) |
| `src/styles/` | Orbit-based SCSS; colour and type tokens in `src/styles/skins/_turquoise.scss` |
| `public/` | Served as-is: images, CV PDF, Bootstrap/Font Awesome, `assets/js/main.js` |

Most edits only touch the YAML files.

## Local development

Requires Node.js 22.23 or newer.

```bash
npm install
npm run dev       # http://localhost:4000, reloads on save
npm run build     # static site in dist/
npm run preview   # serve dist/ locally
```

## Deployment

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds the site
and publishes it to GitHub Pages on every push to `master`. In the repository
settings, **Settings → Pages → Build and deployment → Source** must be
**GitHub Actions**.

## Google Scholar citation counts

Two kinds of numbers come from Scholar:

- **Per-paper counts**: each entry under `publications.papers` has a
  `citations:` field; above 10 the page shows "Cited by N".
- **Total citations**: the shields.io badge above the paper list reads
  `gs_data_shieldsio.json` from the `google-scholar-stats` branch.

Both are refreshed by one script, `scripts/fetch_scholar_citations.py`, from a
single Scholar request.

### Daily automatic update

[`.github/workflows/scholar_citations.yml`](.github/workflows/scholar_citations.yml)
runs every day at 04:23 UTC (and on demand from the Actions tab):

1. reads the profile through [SerpAPI](https://serpapi.com/)'s Google Scholar
   Author API. Google blocks GitHub's servers (HTTP 403), which is why the
   page is not scraped directly here;
2. commits changed per-paper counts in `src/data/data.yml` / `data_zh.yml`
   to `master` and redeploys the site;
3. commits the new total to the `google-scholar-stats` branch if it changed.

Days with no change produce no commits.

**One-time setup:** create a SerpAPI account (the free plan covers one request
a day), copy its API key, and add it under **Settings → Secrets and variables
→ Actions** as a repository secret named `SERPAPI_KEY`. Then run the workflow
once from the Actions tab to check it. Without the secret the run fails with
"--source serpapi needs the SERPAPI_KEY environment variable."

### Running it by hand

```bash
bash scripts/publish_scholar_badge.sh
```

does both updates from your machine: it edits the data files (review and
commit them) and pushes the badge data. It uses SerpAPI when `SERPAPI_KEY` is
set in your shell, otherwise it scrapes the profile page, which works from a
home IP but should be run sparingly.

The data script on its own:

```bash
python3 scripts/fetch_scholar_citations.py --dry-run   # show changes, write nothing
python3 scripts/fetch_scholar_citations.py             # update both data files
```

What a run does:

1. Copies the whole `publications.papers` block from `data.yml` into
   `data_zh.yml`, so a paper added, removed or reworded in English shows up
   on the Chinese page too (paper entries are untranslated English). Edit
   paper entries in `data.yml` only.
2. Rewrites the `citations:` lines in **both** files. Titles are matched
   fuzzily; papers with no Scholar match (e.g. very new ones) and
   commented-out entries are left untouched. Counts at or below `--min`
   (default 10) are not written.
3. Warns if the translated parts of `data_zh.yml` have fallen out of step with
   English, e.g. a new memories photo that still needs a Chinese `desp`.

Other flags: `--source serpapi|scrape|auto`, `--badge-dir DIR` (write the badge
JSON), `--no-sync`, `--no-fetch`, `--data PATH`, `--match-ratio R`. See
`python3 scripts/fetch_scholar_citations.py --help`.

## Design tokens

Colours, the font stack (self-hosted Hanken Grotesk via
`@fontsource-variable/hanken-grotesk`) and the three body font sizes are set in
`src/styles/skins/_turquoise.scss`. Use px rather than rem there: Bootstrap 3
sets the root font size to 10px.

## Acknowledgements

The layout is based on the
[Orbit résumé template](http://themes.3rdwavemedia.com/) by Xiaoying Riley,
released under the
[Creative Commons Attribution 3.0 License](https://creativecommons.org/licenses/by/3.0/).
Thank you!

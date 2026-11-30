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
| `src/styles/` | Orbit SCSS; the skin is chosen in `src/styles/main.scss` |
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

## Updating Google Scholar citation counts

Each entry under `publications.papers` carries a `citations:` field. When the
value is `> 10`, `src/components/Publications.astro` renders a small "Cited by N"
badge linking to the Scholar profile defined by `publications.scholar_url`.

The site has two data files, and the script keeps both in step:

| File | Page | Role |
| --- | --- | --- |
| `src/data/data.yml` | English (`/`) | source of truth |
| `src/data/data_zh.yml` | Chinese (`/zh/`) | mirrors the English papers |

```bash
# Dry run first: shows what would change in both files, writes nothing
python3 scripts/fetch_scholar_citations.py --dry-run

# Apply (Scholar user id defaults to the one in the script)
python3 scripts/fetch_scholar_citations.py
```

What a run does:

1. Copies the whole `publications.papers` block from `data.yml` into
   `data_zh.yml`, so a paper added, removed or reworded in English shows up
   on the Chinese page too (paper entries are untranslated English).
2. Scrapes Scholar once and rewrites the `citations:` lines in **both** files.
3. Warns if the translated parts of `data_zh.yml` have fallen out of step with
   English, e.g. a new memories photo that still needs a Chinese `desp`, or a
   different number of education entries. These need translating by hand.

Useful flags: `--no-sync` (only update counts, don't copy papers),
`--no-fetch` (only sync and check for drift, no Scholar request),
`--min N` (badge threshold), `--data PATH` (repeatable; first file is the
source of truth). Run `python3 scripts/fetch_scholar_citations.py --help`.

Edit paper entries in `data.yml` only; the next run overwrites the papers
block in `data_zh.yml`.

**Caveats**

- Scholar rate-limits and serves a CAPTCHA after repeated scrapes: run
  sparingly (e.g. once a month) and from a residential IP.
- Titles are matched fuzzily; papers with no Scholar match (e.g. very new
  ones) are listed and left untouched.
- Counts at or below `--min` are not written, so a stale larger number is
  never lowered by this script.
- Set `publications.scholar_url` to the profile the badge should link to.

### Total-citations badge

Besides the per-paper badges above, the Publications section also shows a
single **total citations** badge (the shields.io "Cited by N" pill seen on
sites like [taohu.me](https://taohu.me/)) that is refreshed with a single
command instead of manual copy-pasting.

It works like this:

1. [`.github/workflows/google_scholar_crawler.yml`](.github/workflows/google_scholar_crawler.yml)
   can be triggered manually via "Run workflow" in the Actions tab. It has no
   schedule, because Google blocks GitHub's servers (see Troubleshooting).
2. It runs [`google_scholar_crawler/main.py`](google_scholar_crawler/main.py),
   which requests the public Scholar profile of the user in the
   `GOOGLE_SCHOLAR_ID` secret and reads the total citation count (standard
   library only, no dependencies). Requests have hard timeouts, and the job
   itself is capped at 5 minutes: if Google blocks GitHub's servers the run
   fails fast with a CAPTCHA/network message and the last good badge data is
   kept.
3. The result is written as a [shields.io endpoint JSON](https://shields.io/badges/endpoint-badge)
   file and force-pushed to an orphan branch named `google-scholar-stats`
   in this same repo.
4. `src/data/data.yml`'s `publications.scholar_badge_url` points a shields.io
   badge at that JSON file on GitHub's raw content CDN, so the badge always
   reflects the last successful crawl.

**One-time setup** (only needed once per fork/repo):

1. Go to **Settings → Secrets and variables → Actions** and add a repository
   secret named `GOOGLE_SCHOLAR_ID` with your Scholar profile's user id
   (the `user=` parameter in your Scholar profile URL, e.g. `X8je0QsAAAAJ`).
2. Go to **Settings → Actions → General → Workflow permissions** and select
   "Read and write permissions" so the workflow's `GITHUB_TOKEN` is allowed
   to push the `google-scholar-stats` branch.
3. Trigger the workflow once manually (Actions tab → "Update Google Scholar
   citation badge" → Run workflow).
4. Update `publications.scholar_badge_url` in `src/data/data.yml` to point at
   your own `<owner>/<repo>` on the `google-scholar-stats` branch, e.g.:
   ```
   https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2F<owner>%2F<repo>%2Fgoogle-scholar-stats%2Fgs_data_shieldsio.json&logo=Google%20Scholar&labelColor=f6f6f6&color=9cf&style=flat&label=citations
   ```

Until the workflow has run at least once, the badge URL returns a 404 and
shields.io shows an "invalid" pill — that's expected and resolves itself
after the first successful run.

**Troubleshooting.** Google blocks GitHub-hosted runners (the fetch step fails
with `HTTP 403`), so in practice the badge data is published from your own
machine, where home IPs are normally not blocked:

```bash
bash scripts/publish_scholar_badge.sh
```

This is the one command that refreshes **every** Scholar number on the site:

1. `scripts/fetch_scholar_citations.py` updates the per-paper counts in
   `src/data/data.yml` and `src/data/data_zh.yml` (see the section above). It only
   edits the files; review and commit them to update the pages.
2. `google_scholar_crawler/main.py` fetches the total, and the script adds a
   commit to the `google-scholar-stats` branch (created on the first run, never
   force-pushed) that the badge reads.

The two steps are independent: if one fails the other still runs and the exit
code is non-zero. Re-run it whenever you like, or schedule it with
`cron`/`launchd`. The Action's daily schedule was removed because it could only
fail while Google blocks it; it is now manual-only.

Do not use the `scholarly` package for this job: when blocked it retries
forever and hangs the workflow.

## Skins

Six colour schemes ship in `src/styles/skins/`: blue, turquoise (current),
green, berry, orange and ceramic. Change the `@import "skins/…"` line in
`src/styles/main.scss` to switch.

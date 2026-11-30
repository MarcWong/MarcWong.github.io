#!/usr/bin/env bash
# Manual fallback for .github/workflows/scholar_citations.yml: refresh every
# Google Scholar number on the site from THIS machine, with one Scholar request.
#
#   1. per-paper citation counts in src/data/data.yml and src/data/data_zh.yml
#      (edits the files, does not commit)
#   2. the total-citations badge, published to the google-scholar-stats branch
#
# Uses SerpAPI if SERPAPI_KEY is set, otherwise scrapes the profile page
# directly (fine from a home IP, blocked from datacenters). Step 2 needs push
# access to `origin`; it adds a commit to the branch and never force-pushes.
#
#   bash scripts/publish_scholar_badge.sh
#
# Environment overrides: GOOGLE_SCHOLAR_ID, SCHOLAR_BADGE_REMOTE (default: origin)
set -euo pipefail

repo="$(cd "$(dirname "$0")/.." && pwd)"
branch="google-scholar-stats"
remote="${SCHOLAR_BADGE_REMOTE:-$(git -C "$repo" remote get-url origin)}"
user_id="${GOOGLE_SCHOLAR_ID:-X8je0QsAAAAJ}"
data_hash() { cat "$repo/src/data/data.yml" "$repo/src/data/data_zh.yml" | shasum; }
data_before="$(data_hash)"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

echo "==> Fetching citations"
python3 "$repo/scripts/fetch_scholar_citations.py" "$user_id" --badge-dir "$work/badge"

echo
echo "==> Publishing the total-citations badge"
if git ls-remote --exit-code --heads "$remote" "$branch" >/dev/null 2>&1; then
  git clone -q --depth 1 --branch "$branch" "$remote" "$work/data"
else
  git init -q "$work/data"
  git -C "$work/data" symbolic-ref HEAD "refs/heads/$branch"
  git -C "$work/data" remote add origin "$remote"
fi

cp "$work/badge/gs_data.json" "$work/badge/gs_data_shieldsio.json" "$work/data/"
cd "$work/data"
git add gs_data.json gs_data_shieldsio.json

# Nothing to publish if the badge number did not change.
if git rev-parse -q --verify HEAD >/dev/null && git diff --cached --quiet -- gs_data_shieldsio.json; then
  echo "Badge already shows the current count; nothing to publish."
else
  count="$(python3 -c 'import json;print(json.load(open("gs_data_shieldsio.json"))["message"])')"
  git -c user.name="$(git -C "$repo" config user.name)" \
      -c user.email="$(git -C "$repo" config user.email)" \
      commit -q -m "Update citation data: $count"
  git push -q origin "HEAD:$branch"
  echo "Published $count citations to the $branch branch."
fi

echo
if [ "$(data_hash)" != "$data_before" ]; then
  echo "Citation counts changed in src/data/data.yml / data_zh.yml; commit them to update the pages."
fi

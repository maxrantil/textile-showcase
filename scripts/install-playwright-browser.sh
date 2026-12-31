#!/bin/bash
# ABOUTME: Installs one Playwright browser in CI; a stuck install is stopped and tried again
# The install takes under a minute, but its download has hung until the job was cancelled

set -u

browser="${1:?Usage: install-playwright-browser.sh <chromium|webkit>}"
limit="${INSTALL_LIMIT_SECONDS:-180}"
tries=3

for ((try = 1; try <= tries; try++)); do
  timeout --kill-after=10 "$limit" npx playwright install --with-deps "$browser" && exit 0
  echo "::warning::Installing $browser: try $try of $tries failed or took more than $limit s"
done

echo "::error::Could not install $browser in $tries tries"
exit 1

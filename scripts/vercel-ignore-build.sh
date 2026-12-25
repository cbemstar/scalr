#!/usr/bin/env bash
# Vercel "Ignored Build Step": exit 0 = skip this build, exit 1 = build.
# Keeps deployments (and build minutes) to commits that can change the live site.

# Bot branches never need their own deployment.
case "$VERCEL_GIT_COMMIT_REF" in
  test/* | imgbot | dependabot/* | renovate/*)
    echo "Skipping build for bot branch $VERCEL_GIT_COMMIT_REF"
    exit 0
    ;;
esac

# Without a previous deployment to compare against, build.
PREV="$VERCEL_GIT_PREVIOUS_SHA"
if [ -z "$PREV" ] || ! git cat-file -e "$PREV^{commit}" 2>/dev/null; then
  echo "No previous deployment to compare with — building"
  exit 1
fi

# Same commit as last time = a deliberate redeploy: build.
if [ "$(git rev-parse "$PREV")" = "$(git rev-parse HEAD)" ]; then
  echo "Redeploy of the same commit — building"
  exit 1
fi

# Skip when every changed file is documentation or tooling that never reaches the site.
# (content/articles/*.md is site content, so it always builds.)
CHANGED=$(git diff --name-only "$PREV" HEAD)
SITE_CHANGES=$(printf '%s\n' "$CHANGED" | grep -vE '^(docs/|scripts/|image-jobs/|\.github/|\.claude/|README\.md$|AGENTS\.md$|CLAUDE\.md$|LICENSE)' | grep -v '^$')
if [ -z "$SITE_CHANGES" ]; then
  echo "Only docs/tooling changed since $PREV — skipping build"
  exit 0
fi
echo "Site files changed — building"
exit 1

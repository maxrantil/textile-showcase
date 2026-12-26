#!/usr/bin/env bash
# ABOUTME: Promotes the rsync'd build (.next.incoming) on the VPS and reloads PM2, with rollback
# ABOUTME: Reinstalls production dependencies only when package-lock.json or the Node version changed

# Run by the "Deploy on VPS" step of production-deploy.yml from the site
# directory, after it checks out the commit the run built (Issues #467, #493).

APP=idaromme-website
# Kept inside node_modules so that removing node_modules also removes the stamp
STAMP=node_modules/.deploy-lock-hash
# The installed tree, set aside until the new one runs (Issue #494)
PREVIOUS_MODULES=node_modules.previous
# Changed dependencies are installed here while the site keeps running (Issue #565)
INSTALL_DIR=.install.incoming

# Rendered by the new server on each request and independent of Sanity, unlike
# /api/health, whose 503 during a Sanity outage would roll back a good build
CHECK_URL=http://127.0.0.1:3001/privacy

# PM2 reports success once the port is open, before Next.js has loaded the
# build, so ask the new server for a page (Issue #567)
new_build_answers() {
  for _ in $(seq 1 15); do
    if curl --silent --fail --max-time 5 --output /dev/null "$CHECK_URL"; then
      return 0
    fi
    sleep 1
  done
  echo "❌ The new build did not answer on $CHECK_URL"
  return 1
}

restore_previous_modules() {
  if [ -d "$PREVIOUS_MODULES" ]; then
    rm -rf node_modules
    mv "$PREVIOUS_MODULES" node_modules
    echo "↩️ Restored the previous node_modules"
  fi
}

if [ ! -d .next.incoming ]; then
  echo "❌ Build artifact (.next.incoming) not found — aborting"
  exit 1
fi

# The Node version is part of the hash: native modules (sharp) are built for it
WANT_HASH=$( { sha256sum package-lock.json; node --version; } | sha256sum | cut -d' ' -f1)

# An interrupted deploy may have left only the set-aside tree; keep it
if [ ! -d node_modules ] && [ -d "$PREVIOUS_MODULES" ]; then
  mv "$PREVIOUS_MODULES" node_modules
fi

NEW_MODULES=false
if [ -d node_modules ] && [ -f "$STAMP" ] && [ "$(cat "$STAMP")" = "$WANT_HASH" ]; then
  echo "⏭️ package-lock.json and Node $(node --version) unchanged, keeping node_modules"
else
  # Production dependencies only; the build happened on the GHA runner (Issue #320)
  # Installed beside the live node_modules, so the site stays up meanwhile and
  # a failed install changes nothing (Issues #494, #565)
  echo "📦 Installing production dependencies..."
  rm -rf "$INSTALL_DIR"
  mkdir "$INSTALL_DIR"
  cp package.json package-lock.json "$INSTALL_DIR/"
  # A throwaway cache: npm streams what it downloads (about 0.6 GB at peak) but
  # reads cached packages into memory (about 1.5 GB), too much for the 2 GB VPS
  # while the site is running (Issue #570)
  if ! (cd "$INSTALL_DIR" && npm ci --omit=dev --cache .npm-cache); then
    echo "❌ npm ci failed, the current build keeps running"
    rm -rf "$INSTALL_DIR"
    exit 1
  fi
  echo "$WANT_HASH" > "$INSTALL_DIR/$STAMP"
  NEW_MODULES=true
  echo "✅ Production dependencies installed"
fi

# Carry over the images the running server already optimised, so the new
# build does not re-optimise each one on its first request (Issue #525).
# Copied, not moved, so .next.backup stays whole for a rollback; a failed
# copy only costs the cache, never the deploy.
IMAGE_CACHE=cache/images
if [ -d ".next/$IMAGE_CACHE" ]; then
  rm -rf ".next.incoming/$IMAGE_CACHE"
  if mkdir -p .next.incoming/cache 2>/dev/null \
    && cp -a ".next/$IMAGE_CACHE" ".next.incoming/$IMAGE_CACHE" 2>/dev/null; then
    echo "🖼️ Kept the image cache ($(du -sh ".next.incoming/$IMAGE_CACHE" | cut -f1))"
  else
    rm -rf ".next.incoming/$IMAGE_CACHE" 2>/dev/null
    echo "⚠️ Could not keep the image cache, images will be optimised again"
  fi
fi

# Swap dependencies and builds with renames (instant) right before the reload
echo "🔁 Promoting build artifact..."
rm -rf .next.backup "$PREVIOUS_MODULES"
if [ "$NEW_MODULES" = true ]; then
  if [ -d node_modules ]; then
    mv node_modules "$PREVIOUS_MODULES"
  fi
  mv "$INSTALL_DIR/node_modules" node_modules
  rm -rf "$INSTALL_DIR"
fi
HAS_BACKUP=false
if [ -d .next ]; then
  mv .next .next.backup
  HAS_BACKUP=true
fi
mv .next.incoming .next

# In cluster mode (ecosystem.config.js) `pm2 reload` starts the new process
# before it stops the old one, so requests are always answered (Issue #565).
# Unlike `pm2 restart` by name, reloading from the file also applies changed
# ecosystem options (memory limits, node_args; Issue #467).
echo "🔄 Reloading application..."
# `pm2 reload` keeps the mode a process was first started in, so a fork-mode
# process is removed first; that one deploy still has a short gap
if pm2 describe "$APP" 2>/dev/null | grep -q fork_mode; then
  echo "ℹ️ Moving $APP from fork to cluster mode"
  pm2 delete "$APP" >/dev/null
fi
if ! pm2 reload ecosystem.config.js --only "$APP" || ! new_build_answers; then
  echo "❌ The new build is not running, rolling back..."
  rm -rf .next
  if [ "$HAS_BACKUP" = true ]; then
    mv .next.backup .next
  else
    echo "⚠️ No backup to restore"
  fi
  restore_previous_modules
  # Recreate it: the failed reload may have left a broken process behind
  pm2 delete "$APP" >/dev/null 2>&1 || echo "ℹ️ No PM2 process to replace"
  pm2 start ecosystem.config.js --only "$APP" || echo "⚠️ Could not restore PM2 process"
  exit 1
fi
# Persist the process list for `pm2 resurrect` after a reboot
pm2 save

rm -rf .next.backup "$PREVIOUS_MODULES"
echo "🎉 Deployment completed successfully!"

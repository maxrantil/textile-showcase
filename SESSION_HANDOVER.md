# Session Handoff: #645 photograph on About, uploaded in the Studio, the last part of the approved design plan (#624)

**Date**: 2026-12-31
**Issues**: #624 open (design plan); #645 open until its PR is merged; #643, #641, #635, #637, #632, #630, #628, #625, #622, #619, #616, #610, #609, #608, #605, #603, #601, #594, #596, #592, #589, #588, #586, #584, #576, #581, #578, #573, #570, #567, #565, #558, #560 and #562 closed
**PR**: #559 merged (`4ad9a42`), #561 merged (`89d9284`), both deployed; #563 merged (`fc97d89`), deployed; #564 (handover) merged (`be0756a`); #566 merged (`6cc285b`); #568 merged (`c3694eb`) and #569 (handover, `d9738b6`), deployed; #571 merged (`0dee049`), deployed; #572 (handover) merged (`f0a8916`); #574 merged (`a2f9757`), deployed; #575 (handover) merged (`8ac4546`); #579 merged (`bf31cef`), deployed; #580 (handover) merged (`b7d7528`); #582 merged (`923d53d`), deployed; #583 (handover) merged (`9afef63`); #577 merged (`5700be2`), deployed; #585 merged (`8770835`), deployed; #587 merged (`ca98602`), deployed; #590 merged (`2c70bea`), deployed; #591 merged (`d5beb42`), deployed; #593 (handover) merged (`c2c5c30`), deployed; #595 merged (`e8c32a8`), deployed; #597 merged (`45eec8e`), #598 (Dependabot, `codecov-action` 7.2.0) merged (`cd143ac`) and #599 merged (`22c0249`), all deployed; #600 (handover) merged (`bac1581`), deployed; #602 merged (`de98d43`), deployed; #604 merged (`873b008`), deployed; #606 merged (`deb60a3`), deployed; #611 merged (`748865b`), deployed; #612 merged (`cac3fb1`), deployed; #613 (handover) merged (`c3c57c0`), deployed; #614 merged (`1af3b54`), deployed; #617 merged (`120fd4b`), deployed; #615 (handover) merged (`a1b7bb6`), deployed; #620 merged (`796a2de`), deployed; #621 (handover) merged (`7866684`), deployed; #623 merged (`a599983`), deployed; #626 merged (`9b07ca0`), deployed; #629 merged (`c3529b3`), deployed; #631 merged (`dd4b9df`), deployed; #633 merged (`85bec18`), deployed; #638 merged (`35d2358`), deployed; #636 merged (`05deaa7`), deployed; #642 merged (`e70e53b`), deployed; #644 merged (`ac59d8c`), deployed
**Branch**: feat/issue-645-about-photo

---

## 🔄 #645: a photograph on About, uploaded in the Studio

- **What**: a single Studio entry "About page" (`src/sanity/schemas/aboutPage.ts`, listed by `sanity.config.ts`) with a photograph and its
  description. `src/components/about/AboutPhoto.tsx` shows it beside the statement from 900 px and above it on phones
  (styles in `styles/shared/about-photo.css`). Until one is published the page is unchanged.
- **For Ida**: Studio, "About page", upload, describe, publish. No deploy needed; it can take about ten minutes to show. For a wide
  photograph, set the hotspot: computers show a tall slice of it. The crop is not used.
- **Sanity slow or down**: one try of at most 3 s, then the page is shown without the photograph.
- **Token**: `SANITY_API_TOKEN` in `.env.local` can only read (write refused in a dry run, 2026-12-31).
- **Verified**: Jest 1501 passed; `tsc` clean; lint 0 errors; `sanity schema validate` 0 errors; on a local build with sample photographs
  at 1440, 1024 and 390 px; without one, the text sits exactly where it does on the live page. Design and accessibility browser specs:
  80 passed, 14 skipped (Desktop and Mobile Chrome). The entry was not tried in the Studio, which needs a login; WebKit was not tried. No agent validation.
- **Known, from before**: axe reports `heading-order` on About ("Recent Recognition" is an h3 right after the h1).

## ✅ #643: a stuck browser install is stopped and tried again (PR #644, merged and deployed 2026-12-31)

- **Problem**: "Install Playwright browsers" hung in the Safari Smoke job on two pull requests, 10 and 23 minutes before it was cancelled.
- **Fix**: `scripts/install-playwright-browser.sh`, used by both jobs in `e2e-tests.yml`: 3 minutes per try, three tries. A normal install
  took at most 55 s in the runs looked at.
- **Verified**: tests run the script with a stand-in for npx; a real WebKit download stopped after 4 s succeeded on the next try.
  No agent validation.

## ✅ #641: advisories for glob, minimatch, js-yaml and tar (PR #642, merged and deployed 2026-12-31)

- **Problem**: seven Dependabot alerts (307 to 313). Dependabot failed on glob, because our overrides held it at 14 for Jest.
- **Fix**: the overrides ask for glob 15 and minimatch 11.0.25 or later; js-yaml 3.15.3 and 4.3.3, tar 8.2.3. Replaces #634, #639 and #640.
- **Pitfall**: after a changed override, `npm update` keeps the old nested copies and `npm ls` calls them invalid. Delete their entries from
  `package-lock.json`, then run `npm install --package-lock-only` and `npm ci`.
- **Verified**: `npm audit` finds nothing, development packages included; Jest with coverage 1480 passed; `tsc` clean; lint 0 errors; build
  and `sanity schema validate` pass. No agent validation.

## ✅ #637: security advisories for ws (PR #638, merged and deployed 2026-12-31)

- **Problem**: four advisories for ws below 8.23.4, two published on 2026-12-31, make `scripts/audit-gate.js` fail on every pull request.
- **Fix**: ws 8.23.1 to 8.23.4 (override in `package.json`) and 7.5.14 to 7.5.16; nothing else in the lockfile changes.
- **Reach**: ws comes in through `@sanity/cli` and the bundle analyzer; the site itself does not load it.
- **Verified**: audit gate passes; Jest 1456 passed; `tsc` clean; `sanity schema validate` 0 errors. No agent validation.

## ✅ #635: the facts of a project before its text (PR #636, merged and deployed 2026-12-31)

- **What**: `src/components/shared/Project/ProjectFacts.tsx` (styles in `styles/shared/project-facts.css`): one line, then materials,
  technique, dimensions, exhibitions, credits and availability, then "Read the full text" (`<details>`, so the text stays in the HTML).
- **The switch is the new Studio field "In one line"** (`oneLine`). A Vivid World already has a technique, so letting any fact turn the
  layout on would have changed that page half-finished. No project has the line yet, so nothing changes until Ida writes one.
- **For Ida**: one line and facts per project. Drafts from the site's own texts are in `src/components/preview/facts.ts` on
  `feat/design-preview`. A change in the Studio can take about ten minutes to show.
- **Also**: `useKeyboardNavigation` leaves Enter and space to "Read the full text"; the desktop shortcuts had swallowed them.
- **Verified**: Jest 1480 passed; `tsc` clean; lint 0 errors; `sanity schema validate` 0 errors; looked at on desktop and phone, with axe
  and by keyboard, on a local build with sample content put into the Sanity answers. The field was not tried in the Studio itself, which
  needs a login. No agent validation.
- **This file**: the handoff edit in #633 deleted the history below by mistake; #638 restores it from `dd4b9df`. Update the startup
  prompt under its own heading, because "Read CLAUDE.md" also occurs in the sections above it.

## ✅ #632: project photographs close up (PR #633, merged and deployed 2026-12-30)

- **Seen on the live site**: Escape in the moment a 22 megapixel photograph arrives takes about a second in headless Chromium, which is
  still decoding it; 2.5 s later it closes at once. Lower `CLOSE_UP_WIDTH` in `DesktopImageCarousel.tsx` if visitors notice.
- **What**: `src/components/shared/Project/CloseUp.tsx` (styles in `styles/shared/close-up.css`) wraps a photograph in a button that opens a
  native `<dialog>` at the clicked spot. Used by `DesktopImageCarousel` (4000 px) and `ImageBlock` (2400 px, under 1 MB in the samples).
- **Size**: 2.6 times the window, at least 1600 px, but at most 1.25 times the original's own width; 842 px is the smallest in use.
- **Fetching**: straight from the Sanity CDN as WebP, only when opened, not warmed. The page's version shows until it arrives (0.7 to 4.7 s
  for a size nobody asked for before).
- **Without close-ups**: Lockdown Mode, a photograph that failed to load, and Safari before 15.4 (no modal dialogs).
- **Also**: `useKeyboardNavigation` lets left and right through on buttons, or the arrows would stop changing images after a close-up.
- **Verified**: Jest 1456 passed; `tsc` clean; lint 0 errors; `tests/e2e/project-close-up.spec.ts` on Desktop and Mobile Chrome, including axe;
  by script in WebKit at desktop and phone size. Not tried on a real phone. No agent validation.
- **Pitfall**: WebKit enforces `upgrade-insecure-requests` on localhost over plain http, so a local production build does not hydrate there; strip it
  from the response in the test.

## ✅ #630: end a project page on the next project (PR #631, merged and deployed 2026-12-30)

- **What**: `src/components/shared/Project/ProjectEnd.tsx` (styles in `styles/shared/project-end.css`) replaces the desktop and phone
  navigations. Full-width photograph, full title and year, all one link; the last project leads back to the first
  (`first` in `getProjectNavigation`). "Previous" and "All work" are plain links below. Umami event names are unchanged.
- **Crop**: wide windows show a slice of a portrait, 20 % from the top, chosen by looking at all five covers.
- **Also**: `data-scroll-behavior="smooth"` on `<html>`, so a new page opens at its top instead of rushing up to it (the live site did this
  too); the image warmer prepares the full-width photographs and, since #626 shows it, the cover for the desktop carousel.
- **Loading**: the photograph is lazy, but most project pages are short enough that Chromium fetches it soon after opening.
- **Verified**: Jest 1442 passed; `tsc` clean; lint 0 errors; browser specs (project, analytics, accessibility, design) 94 passed,
  32 skipped, Desktop and Mobile Chrome; all five page endings looked at on desktop and phone. No agent validation.
- **Known**: the Crimson Reed cover is small and looks soft at full width; it waits for a larger original (see #625).

## ✅ #628: Materials is text, not a list (PR #629, merged and deployed 2026-12-30)

- **Problem**: the Studio saves Materials as text; `ProjectDetails.tsx` and `project-helpers.ts` called `join` on it, which would have broken
  the page of any project with Materials filled in. None has it yet. The keywords would have split the text into single letters.
- **Fix**: `materials` is a string in `TextileDesign`, and is shown as written.
- **Verified**: 8 tests failed first; Jest 1457 passed; `tsc` clean; lint 0 errors. No agent validation.
- **Browser test corrected in the same PR**: `home-first-image.spec.ts` failed on every branch after the photographs were changed in the
  Studio. The second home image is now narrow, so at 1920 px it cannot reach the centre. The gallery itself works as designed; the test
  now allows an image left of the centre on an unscrolled track, and still fails when scrolling is broken.

## 🔄 #624: approved design plan

- **Decided by Doctor Hubert, 2026-12-30**, after looking at eight ideas on the real pages: **keep** facts first, end on the next project,
  close-ups, a photograph on About. **Drop** colour pairs, larger type, photo walk, bolder contact page, and the single contact form.
- **PRD, approved 2026-12-30**: `docs/implementation/PRD-project-pages-2026-12-30.md` (gitignored, on the development machine).
- **Order, one PR each**: Materials fix (#628, done), end on the next project (#630, done), close-ups (#632, done), facts first (#635, done), photograph on About.
- **Reference code**: branch `feat/design-preview`, never to be merged. It predates #626, so image lists there do not use `getProjectImages`.
- **Needed from Ida**: one line and facts per project, a text for *Crimson Reed meets Pine Green*, a photograph for About (1600 px or more).
- **Pitfall**: do not commit while a build runs; the hooks set unstaged files aside and webpack caches the wrong versions
  (`rm -rf .next/cache/webpack` cures it).

## ✅ #625: project page cover missing on desktop, repeated on phones (PR #626, merged and deployed 2026-12-30)

- **Problem**: the desktop carousel left the cover out when a project had gallery images; phones showed it twice when the gallery also held it.
- **Fix**: both layouts build their list with `getProjectImages` (`src/utils/project-images.ts`): the cover first, then the gallery, the cover once.
- **Verified**: Jest 1454 passed; `tsc` clean; lint 0 errors; a production build shows the right images in the right order for all 5 projects
  on desktop and phone; the browser specs that open project pages gave 110 passed, 32 skipped (Desktop Chrome and Mobile Chrome).
- **Deployed** (run 52750629147, `9b07ca0`): 36 polls of `/` and `/api/health`, all 200, slowest 1.0 s. On both `idaromme.dk` and
  `www.idaromme.dk` all 5 projects show the right images in the right order on desktop and phone, no page errors.
- **Not done**: crops set in Sanity are still ignored. No agent validation.
- **Photo edits, published in Sanity 2026-12-30**: 30 edited photographs for four projects, with new covers for Composing Tones (coral
  screen) and A Vivid World (swirling skirt), and a new project order: Composing Tones, SALT, A Vivid World, Embracing Light, Crimson Reed.
  Checked on `idaromme.dk` and `www.idaromme.dk`: all 5 projects right on desktop and phone.
- **Files**: `~/workspace/textile-images/<project>/`, `edited/` and `originals/`; the Sanity entries from before are in
  `sanity-backup-2026-12-30.json` there. The old pictures are still stored in Sanity.
- **Waiting for larger originals**: Crimson Reed, and in Composing Tones the thread close-up (842 px) and the red and orange close-up (546 px,
  taken out of the gallery).
- **Pitfall**: browser tests use the live Sanity content, so changing it during a run can fail them.
- **Next step for the photographs**: "Read CLAUDE.md to understand our workflow, then continue from Issue #625 (merged, live, photographs published).
  Immediate priority: ask Doctor Hubert for larger originals for Crimson Reed and Composing Tones, then edit and upload them."

## ✅ #622: audit sandbox passed on the caller's open files (PR #623, merged and deployed 2026-12-30)

- **Problem**: the nightly audit's unconfirmed lead was real. `run-sandboxed.sh` gave target code every open file of its caller.
- **Fix**: everything above descriptor 2 is closed just before target code starts. `escape-probe.sh` reports any that are left.
- **Verified**: a new test runs the script's own launch steps with a file open as 3 and 12; it fails without the fix. Jest 1445 passed;
  `tsc` clean; lint 0 errors.
- **Still to check**: the whole sandbox cannot run on the development machine (cgroup v2, the script needs v1). The first nightly run
  after the merge should report `open files besides fds 0-2: none`.
- **Agreed plan, in this order**: (1) this; (2) black out the old keys in the two gitignored launch documents
  (`PUBLIC-LAUNCH-PREPARATION-2025-11-02.md` and `SESSION-HANDOFF-PUBLIC-LAUNCH-2025-11-02.md`); (3) compare the design with the two
  reference sites, at most 8 suggestions, then a PRD for the ones Doctor Hubert picks; (4) one contact form for phone and desktop,
  placeholders on phone only.

## ✅ #619: Retry button size and spacing (PR #620, merged and deployed 2026-12-29)

- **Problem**: the Retry button on a failed project image (phone layout) was 47 x 26 px and touched the end of the error text.
- **Fix**: 67 x 44 px on its own line, 15 px below the text (inline in `ImageBlock.tsx`). `.mobile-image-error` keeps its text on
  one line, because the image container clips a message that is too tall.
- **Verified**: a new browser test fails without the fix; both image browser specs 40 passed, 4 skipped on Mobile and Desktop Chrome;
  Jest 1443 passed; `tsc` clean; lint 0 errors. On 5 projects (42 images) at 320 and 412 px wide no message is cut off.
- **Deployed** (run 52603747624, `796a2de`): 62 polls of `/` and `/api/health`, all 200, slowest 0.6 s. On both `idaromme.dk` and
  `www.idaromme.dk` the button is 67 x 44 px below the text and brings back a failed image, no page errors.
- **Not done**: no agent validation; the agents named in the development guidelines are not available in this setup.

## ✅ #616: visitors wait less for the first image (PR #617, merged and deployed 2026-12-29)

- **Problem**: about 1 s until a project's first image showed when the server had not made that image size yet. On production that was
  21 of about 40 images on two project pages.
- **Fix**: one `/_next/image` URL per picture size (`src/utils/image-loader.ts`), project pages fetched ahead, and a warmer that makes
  every size before a visitor asks (`src/lib/imageCacheWarmer.ts`, on with `WARM_IMAGE_CACHE` in `ecosystem.config.js`).
- **Result** (first visit, before to after): open a project 1079 to 344 ms on a phone and 1016 to 159 ms on desktop; home page 1032 to
  796 ms and 984 to 416 ms. Repeat with `scripts/visitor-benchmark.mjs`.
- **Also fixed**: the carousel's arrow buttons had no name for screen readers; the browser test passed only by chance.
- **Verified**: Jest 1443 passed; `tsc` clean; lint 0 errors; E2E 272 passed, 76 skipped on Desktop Chrome and Mobile Chrome.
- **Deployed** (run 52476314632, `120fd4b`): 106 polls of `/` and `/api/health`, all 200, slowest 0.6 s. About 90 s after the deploy
  all 87 images checked on `/` and two project pages were `x-nextjs-cache: HIT`. In Chromium on `idaromme.dk` and `www.idaromme.dk`,
  opening `/project/composing-tones` shows its image in 27 to 138 ms on phone and desktop, all 280 images HIT, no page errors.
- **Not checked**: the server's memory while it made the images. The local peak was 469 MB; PM2 restarts at 800 MB
  (`pm2 describe idaromme-website` shows the restart count).
- **Pitfall**: do not set `images.loaderFile` in `next.config.ts`. It turns `/_next/image` off, and a rollback restores the old build but
  not the old config, so every image would be missing.
- **Tried and dropped**: images straight from the Sanity CDN (284 ms against 146 ms from our cache), no early CDN connections, inlined
  CSS, low priority for later images.
- **Decided by Doctor Hubert, 2026-12-29: images stay WebP**, no AVIF. At the default quality (75) AVIF made the phone home page
  faster (about 930 to 560 ms) but smears the weave: SSIM 0.953 against WebP's 0.981, and 74% of the fine texture kept.
  - The first setting that matches WebP's SSIM is 95 (0.981, 91% of the texture; 123 KB against 160 KB per phone cover, mean of 12).
  - At 95, with images already made, waiting times are the same within noise (local builds, median of 5): phone home 776 against
    748 ms, opening a project 203 against 161 ms on a phone and 76 against 78 ms on desktop. A project page is 20 to 24% smaller.
  - Making an image takes about seven times longer (1.07 against 0.16 s locally).
  - To test again: Next multiplies the quality by 0.625 for AVIF, so 100 gives 63 at most. `formats` and `qualities` in
    `next.config.ts`, the quality in `image-loader.ts` and the warmer's `Accept` header must change together.

## ✅ #610: Retry button contrast (PR #614, merged and deployed 2026-12-28)

- **Problem**: the Retry button on a failed project image (phone layout) had white 12px text on `#007bff`, 3.97:1; WCAG AA asks for 4.5:1.
- **Fix**: `#333` on white, 12.6:1, set inline in `ImageBlock.tsx`. The contrast test no longer has its `test.fail` mark.
- **Verified**: the test fails on the old color and passes on the new one; both image browser specs pass on Mobile Chrome (21 passed);
  Jest 1425 passed; `tsc` clean; lint 0 errors.
- **Deployed** (run 52335741261, `1af3b54`): 42 polls of `/` and `/api/health`, all 200, slowest 0.7 s. On both `idaromme.dk` and
  `www.idaromme.dk` the button has the new colors and brings back a failed image.
- **Seen, not changed**: the button touches the end of the error text and is only 47 x 26 px.

## ✅ #609: Lockdown Mode images (PR #612, merged and deployed 2026-12-28)

- **Problem**: `LockdownImage` asked the CDN for images with CORS, which it refuses for `www.idaromme.dk` (403), and as originals.
- **Fix**: no `crossOrigin`, and `getSimpleImageUrl` asks for a JPEG of at most 1200px: 4.6 MB instead of about 75 MB for the 12 images
  checked on `/project/composing-tones`. Also used after Retry on a failed project image.
- **Verified**: a new browser test imitates Lockdown Mode (iPhone user agent, no WebGL) and the CDN's refusal; it and the Retry test
  fail without the fix. Jest 1425 passed.
- **Pitfall**: the CDN accepts CORS from `localhost:3000` but not from `localhost:3111`, so tests must imitate the refusal
  (`refuseCorsImageRequests`).
- **Deployed** (run 52329659176, `cac3fb1`): 48 polls of `/` and `/api/health`, all 200, slowest 0.7 s.
- **Checked on production** in Chromium imitating Lockdown Mode, on both `idaromme.dk` and `www.idaromme.dk`: all 13 visible images on
  `/project/composing-tones` load (0 on www before) and all 5 on `/`. Retry after a failed image also works on both.
- Doctor Hubert confirmed on 2026-12-28 that the images show on a real iPhone in Lockdown Mode.

## ✅ #608: browser tests that passed without checking anything (PR #611, merged and deployed 2026-12-28)

- **Deployed** (run 52326376546, `748865b`): 100 polls of `/` and `/api/health`, all 200, slowest 4.9 s.
- Eleven spec files changed: conditions and swallowed errors around checks are gone, listeners start before the page loads, and tests
  for things the site no longer has check today's behaviour instead. No change to the site.
- `bundle-loading.spec.ts` now needs a production build and runs in CI's `analytics-resilience` job. It recognises Studio code by two
  texts that survive minification, because chunk names are hashed.
- `helpers/failed-images.ts` opens a phone project page with failing images. It needs a phone project such as Mobile Chrome: the
  project page picks its layout by device, not by window width.
- **Safari in CI tested an unstyled page without scripts**: WebKit applies `upgrade-insecure-requests` to localhost, so all CSS and
  JavaScript was requested over https and failed. `setupTestPage` now leaves that directive out for WebKit on localhost. The live
  site is fine in WebKit. WebKit also runs on this machine: `npx playwright install webkit`, then `--project="Safari Smoke"`.
- **Checked by breaking the site on purpose** (dead menu, Retry and Next buttons, hidden form, no focus outline, links out of the Tab
  order, a script error): the matching test fails each time, and passes on the intact site.
- **Found, #609**: Lockdown Mode images do not load on `www.idaromme.dk` (0 of 13; the Sanity CDN answers 403 to that origin), and
  the originals are sent, about 75 MB for one project.
- **Found, #610**: the Retry button's contrast is 3.97:1. Its test is marked `test.fail`; remove that mark with the fix.

## ✅ #605: analytics hostnames and tests (PR #606, merged and deployed 2026-12-28)

- **Problem**: a local production build with the real `.env.local` recorded its visits in Umami, and most checks in
  `analytics-integration.spec.ts` were skipped silently when the script was missing.
- **Fix**: the script tag has `data-domains="idaromme.dk,www.idaromme.dk"`. The tracker compares hostnames exactly and www serves
  the site without redirecting, so a new public hostname must be added in `analytics-provider.tsx` or its visits are lost.
- **Tests**: the spec now requires the script and runs in CI's `analytics-resilience` job (production build). Without
  `ANALYTICS_BUILD=true` those tests show as skipped. The post-deploy smoke test also checks the hostname list.
- **Verified** in Chromium with the real tracker script and every request intercepted: localhost sends 0 requests (3 without the
  attribute); `idaromme.dk` and `www.idaromme.dk` send 3 each. Jest 1427 passed; `tsc` clean; lint 0 errors; both analytics specs
  40 passed, 2 skipped. With the script missing, 7 tests fail.
- **Deployed** (run 52251393186): 110 polls of `/` and `/api/health`, all 200, slowest 0.9 s. On production, with recording
  intercepted, the real tracker still sends 3 requests on both `idaromme.dk` and `www.idaromme.dk`, without page errors.
- Doctor Hubert confirmed on 2026-12-28 that Umami works.

## ✅ #603: `CLAUDE.md` formatting (PR #604, merged and deployed 2026-12-27)

- **Deployed** (run 52163074416): `deploy` and `production-validation` passed; `/` and `/api/health` 200.
- The templates and diagrams had lost their code blocks, so their headings counted as real ones. 11 code blocks are back; the rest is
  blank lines, list indentation and closing punctuation on eight bold lines. No wording or heading changed.
- **Pitfall**: do not run `rumdl fmt` on templates outside code blocks. It moved sections 6 to 9 under section 5 and flattened the
  folder tree.
- **Pitfall**: the commit-msg hook rejects any AI tool name, also in a file name; write "the development guidelines" instead.

## ✅ #601: files the pre-commit hooks blocked (PR #602, merged and deployed 2026-12-27)

- pre-commit 4.6.2 is now installed on the development machine (`~/.local/share/pre-commit-venv`, linked in `~/.local/bin`), with the
  `pre-commit` and `commit-msg` hooks active in this repository.
- The hooks check whole files, so old problems block any commit that touches a file. Fixed in `SESSION_HANDOVER.md`, `README.md`,
  `scripts/route-js-budget.mjs` (now executable), `scripts/security-audit/lo-up.py` (no longer executable; it is run with
  `python3`) and `escape-probe.sh` (ShellCheck SC2010; it counts processes with a glob now).
- **Deployed** (run 52159911132): 108 polls of `/` and `/api/health`, all 200, slowest 0.6 s.
- **Left as they are**: older documents. `detect-private-key` flags
  `SECURITY-AUDIT-2026-11-20-DeepSeek-V4.1-Flash.md`, which only quotes the phrase.
- **Pitfall**: `pre-commit run --all-files` rewrites whitespace in an old audit report; restore it afterwards.

## ✅ #594: one JavaScript size check (PR #599, merged and deployed 2026-12-27)

- `check-route-js` now also has a budget for chunks public pages load lazily: 10 KB gzip together, 3.1 KB today (only `web-vitals`).
  They come from `.next/react-loadable-manifest.json`: every dynamic import in `src/` except `app/studio/`. The 250 KB limit per
  route is unchanged. Override with `LAZY_JS_BUDGET_KB` and `ROUTE_JS_BUDGET_KB`.
- **Limitation**: a package on a public page that lazily loads its own chunk is not seen; there is none today.
- **Removed**: `check-bundle-size` (counted only startup files, gzip = raw x 0.3, always "PASSED" in CI),
  `scripts/bundle-size-check.js`, `scripts/compiled/`, `scripts/performance-regression-check.js` (crashed on start since #246) and
  `scripts/dist/`. The PR summary comment now shows the measured sizes and the real result.
- **Deployed** (run 52154122800): 120 polls of `/` and `/api/health`, all 200, slowest 0.9 s. The summary comment on #599 showed
  152 KB of 250 KB for the largest route and 3.1 KB of 10 KB loaded lazily.
- **Verified**: four new tests, red first; with the budget set to 2 KB the script exits 1; Jest 1426 passed; `tsc` clean; lint 0
  errors; build passes.

## ✅ #596: unused `webpack-bundle-analyzer` removed (PR #597, merged and deployed 2026-12-27)

- Nothing used it directly; `npm run build:analyze` goes through `@next/bundle-analyzer`, which brings its own version 4.
- **Deployed** (run 52152781880): 108 polls of `/` and `/api/health`, all 200, slowest 1.1 s.
- **Verified**: `build:analyze` still writes `client.html`, `edge.html` and `nodejs.html`; Jest 1422 passed; `tsc` clean; lint 0 errors;
  `npm audit` 0.

## ✅ #592: CLS sent with decimals (PR #595, merged and deployed 2026-12-27)

- Every metric was rounded to a whole number before it was sent, so a CLS below 0.5 reached Umami as 0. CLS now keeps three
  decimals; the others stay whole milliseconds. One function (`sendMetric`) serves both the direct and the queued path.
- Values collected before this fix are lost; their ratings are right.
- **Deployed** (run 52151103398): 96 polls of `/` and `/api/health`, all 200, slowest 1.1 s. A forced layout shift on production gives
  a CLS with decimals (every non-GET and analytics request blocked).
- **Verified**: two new tests, red first; Jest 1422 passed; `tsc` clean; lint 0 errors; E2E 136 passed, 10 skipped. In Chromium on a
  production build with a forced layout shift, CLS arrives as 0.116 to 0.248 on desktop and mobile.

## ✅ #589: `web-vitals` 6 (PR #591, merged and deployed 2026-12-27)

- 5.3.0 → 6.2.3, no code changes needed (we already use `import type` and the standard build). Three installed copies become one;
  Sanity and its Sentry dependency already used 6.2.3.
- **Verified in Chromium** on a production build with a stand-in for `window.umami`: LCP, FCP, TTFB, INP and CLS each sent once per
  visit, on desktop and mobile, on `/` and `/contact` with a client-side navigation to `/about`: 12 of 12 runs, same as with
  version 5, no page errors.
- Its lazily loaded chunk is about 0.9 KB gzip larger; route JS unchanged. Jest 1420 passed; `tsc` clean; lint 0 errors; E2E 136 passed,
  10 skipped; `npm audit` 0.
- **Deployed** (run 52147662525): 108 polls of `/` and `/api/health`, all 200, slowest 1.0 s. The same browser check on production, with
  every non-GET and analytics request blocked, gives all five metrics on desktop and mobile without page errors.
- **Found, now #592**: every value is rounded to a whole number before it is sent, so a CLS below 0.5 arrives as 0. The rating is
  right. Not caused by the update.

## ✅ #588: major versions of development and test packages (PR #590, merged and deployed 2026-12-27)

- `jsdom` 31.3, `@testing-library/jest-dom` 8, `jest-axe` 11, `glob` 15, `webpack-bundle-analyzer` 5.4, `@types/jest` 30, `@types/node` 24
  (matches production's Node, so not 26). No code changes needed.
- **Verified**: Jest 1420 passed; `tsc` clean; lint 0 errors; build within budget; E2E 136 passed, 10 skipped; `npm audit` 0.
- **Production install**: `@sanity/cli` still wants `jsdom` 29 and now brings its own copies, so `npm ci --omit=dev` grows by 23 MB
  (1006 → 1029 MB) and peaks at 639 MB locally (before: 522 MB; #570 measured 643 MB).
- **Deployed** (run 52146023479): 120 polls of `/` and `/api/health`, all 200, slowest 0.7 s.
- **`webpack-bundle-analyzer` is not used directly** by any script or config; `@next/bundle-analyzer` brings its own version 4. It
  could be removed.
- **Still blocked**: ESLint 10 (`eslint-plugin-react` 7.37.5 supports up to 9) and TypeScript 7 (`eslint-config-next` 16.5.3 and
  `typescript-eslint` 8.77 want `<6.1`).

## ✅ #586: audit sandbox output shown as text (PR #587, merged and deployed 2026-12-27)

- **Problem**: the relays from #576 passed escape sequences from target code on to the operator's terminal.
- **Fix**: an inline Python filter in `run-sandboxed.sh` replaces the two `cat` relays. Control characters (except newline and tab),
  bidirectional overrides and invalid UTF-8 are printed as text such as `\x1b`. No extra file to copy; colours show up as text too.
- **Verified**: Jest 1420 passed; `tsc` clean; lint 0 errors. The real wrapper with real namespaces (cgroup path faked, `find` failure
  tolerated): the new `escape-probe.sh` line shows text, the other lines are refused, exit codes are passed on.
- **Not tested**: the audit host itself (root, cgroup v1).
- **Deployed** (run 52144350263): 108 polls of `/` and `/api/health`, all 200, slowest 0.8 s. The audit host does not get the
  scripts from this deploy.
- **Remaining**: other invisible characters (zero-width spaces, for example) still pass through.
- **Pitfall**: `podman unshare` joins one long-lived namespace, so mounts made in it stay (one hid `/home` from podman until it was
  removed). Use `podman unshare unshare --mount`, and keep scratch outside `/tmp`, which the sandbox covers.

## ✅ #584: minor dependency updates (PR #585, merged and deployed 2026-12-27)

- Lockfile only, within the current ranges: `resend` 6.51.2, `webpack` 5.114.4, `prettier` 3.10.3, `@types/react` 19.3.4,
  `@axe-core/playwright` 4.14.1, `@testing-library/user-event` 14.6.15, plus ten of their dependencies.
- **Verified**: Jest 1414 passed on top of #577; `tsc` clean; lint 0 errors; build within budget; E2E 136
  passed, 10 skipped; `npm audit` 0.
- **`resend` is mocked in the unit tests.** To exercise the real client, start the build with `RESEND_BASE_URL` set to a local
  fake server and a dummy `RESEND_API_KEY`: one message arrived correctly, no real email sent.
- **Deployed** (run 52104910563): 120 polls of `/` and `/api/health`, all 200, slowest 1.0 s. Pages, `/studio` and `/api/projects` 200
  afterwards.
- **Majors left**: `jsdom` 31, `web-vitals` 6, `@testing-library/jest-dom` 8, `jest-axe` 11, `glob` 15, `webpack-bundle-analyzer` 5,
  `@types/jest` 30, `@types/node` (still 20; production runs Node 24). ESLint 10 and TypeScript 7 are blocked, see #581.

## ✅ #576: audit sandbox gets no terminal (PR #577, merged and deployed 2026-12-27)

- **Problem**: target code shared the operator's terminal and could queue input for the root shell (`TIOCSTI`).
- **Fix**: `setsid` and stdin from `/dev/null` (the PR's first commit), plus stdout and stderr relayed through pipes by
  `run-sandboxed.sh` (second commit). `setsid` alone opened a new hole: job control no longer stops reads, so target code
  could read what the operator typed through fd 1. `escape-probe.sh` has a line for each case.
- **Verified** with the real wrapper in a user namespace (`podman unshare`; cgroup path faked, `find` failure tolerated) on a
  throwaway terminal: `master` injects on fds 0-2, the first commit reads the typed text, both together do neither. Exit
  codes, Ctrl-C and a SIGKILLed wrapper behave as on `master`. Jest 1414 passed; `tsc` clean; lint 0 errors.
- **Not tested**: the audit host itself (root, cgroup v1). Run `escape-probe.sh` there from an interactive terminal.
- **Deployed** (run 52097899964): 140 polls of `/` and `/api/health`, all 200, slowest 0.6 s. The audit host is separate and
  does not get the scripts from this deploy.
- **Pitfall**: retargeting a PR to `master` does not start the Jest workflow (it ignores `edited`); close and reopen the PR.
- **Remaining**: unfiltered escape sequences in the output, see #586.

## ✅ #581: Sanity Studio 7 (PR #582, merged and deployed 2026-12-27)

- `sanity`, `@sanity/vision` 7.1.0, `styled-components` 6.7, `engines.node` `>=22.21` (both required by Sanity 7). The
  `exportsPresence` rule from #570 is gone: 7.1.0 reads `React.captureOwnerStack` only in development.
- **Studio checked past the login screen without an account**: a Playwright script answers `/users/me` and the `acl` request itself
  and blocks every write. Version 7 locally and version 6 on production behave the same: project list, 16 fields, title
  editable, same console errors (the `sanity-cdn.com` CSP error is Studio's update check and is not new).
- **Deployed** (run 52087958621): 300 polls of `/` and `/api/health`, all 200, slowest 1.3 s. The same Studio script passes on
  production with version 7.
- **Publishing works**: Doctor Hubert published an edit in `/studio` on 2026-12-27, and it is in the public dataset. Image
  upload is not tested.
- Public routes +2-3 KB gzip, all in webpack's chunk list. Page sizes equal production with a production-only install.
  `sanity schema validate` 0 errors; Jest 1407 passed (4 tests went with the rule); 42 E2E passed locally.
- **Blocked for now**: TypeScript 7 (`eslint-config-next` 16.5.3 wants `<6.1`) and ESLint 10 (`eslint-plugin-react` 7.37.5 declares
  support up to 9).

## ✅ #578: `@sanity/client` 8 (PR #579, merged and deployed 2026-12-27)

- `^7.3.0` → `^8.18.0`. Our code gets `createClient` from `next-sanity`, which has used version 8 since #571, so the API code in
  production does not change version. 20 installed copies (three versions) become one; 47 fewer packages in the lockfile.
- **What does change**: `serverExternalPackages` names `@sanity/client`, and Next.js only applies that when the top-level package is
  the one in use. The server now loads it from `node_modules` instead of bundling it (`.next/server` 13.2 → 11.1 MB). The
  package is ESM-only; that works on Node 24.
- **Verified** with a production-only install (`npm ci --omit=dev`): pages 200, `/api/projects` and `/api/projects/slugs`
  identical to production, `/api/health` healthy against the real API, page sizes and text as on production, `/studio` login
  screen without console errors. Route JS unchanged. Jest 1411 passed; `tsc` clean; lint 0 errors; 42 E2E passed locally.
- **Deployed** (run 52080913621): `npm ci` took 30 s beside the live app; 240 polls of `/` and `/api/health`, all 200, slowest 0.8 s.
  Pages and `/api/projects` 200 and no console errors afterwards. Studio still not checked logged in.
- **Pitfall**: `critical-css.tsx` needs `src/` at run time. A copied site without it silently loses the inline critical CSS.

## ✅ #573: Prettier enforced on JS, TS and CSS (PR #574, merged and deployed 2026-12-26)

- `npm run format` / `format:check`; the check runs in the unit test workflow after lint and as a pre-commit hook. 54 files
  formatted once. `.prettierignore` leaves out the vendored `.claude/` and `scripts/compiled/`.
- Not covered on purpose: Markdown (rumdl), YAML and JSON.
- **No behaviour change**: production build compared before and after: all 266 client files byte-identical; 264 server files
  the same apart from the build id, the sitemap timestamp and key order in the client-reference manifests.
- **Pitfall**: wrapping a line can move code away from its `eslint-disable-next-line` (happened once, in
  `matcher.test.ts`). Run lint after formatting.
- **Pre-commit is not installed on the machine used this session** (no `pre-commit` command, no git hooks), so none of this
  session's commits ran the hooks; CI did. The new hook's command was run by hand, not through pre-commit.

## ✅ #570: Next.js 16.5.3, Playwright 1.66.1, Sanity 6.28.2 (PR #571, merged and deployed 2026-12-26)

- Lockfile only (`package.json` ranges unchanged): `next`, `eslint-config-next`, `@next/bundle-analyzer` 16.5.3; `@playwright/test`
  1.66.1 with the production-validation image tag and digest; `sanity`, `@sanity/vision` 6.28.2; `next-sanity` 13.6.1. `sharp`
  0.35.6 comes with Next. `npm audit` 0.
- **Build failure fixed**: `sanity` >= 6.25 calls `React.captureOwnerStack?.()`, which only React's development build exports, and
  webpack fails the build on that. `next.config.ts` makes the missing-export check a warning for the `sanity` package only.
  Jest and `tsc` pass without this; only a build shows it.
- **`npm ci` memory**: the 612 MB in the #565 entry was with a mostly empty npm cache. With a filled cache it peaks at 1.45-1.67 GB (old
  and new lockfile alike), too much beside the live app on 2 GB. Node heap, socket and thread limits hardly help. The release
  script now uses a throwaway cache (`--cache .npm-cache`, inside `.install.incoming/`): 643 MB, about 10 s slower, 216 MB of
  temporary disk.
- **Verified locally**: build; route JS 1-2 KB gzip larger, within budget; pages 200; an optimised image has the same size as on
  production; `/studio` shows the login screen without console errors, as on production (use port 3000 locally, Sanity's CORS
  list refuses 3111). Smoke, bundle, image E2E: two tests failed once in a parallel run and passed 3 of 3 alone; CI runs the
  full suite (green on #571). Studio was not checked logged in.
- **Deployed** (run 51989823606): the first `npm ci` beside the live app (33 s on the VPS). 360 polls of `/` and `/api/health`, all
  200; slowest during the install and swap 1.0 s. One 5.4 s `/api/health` came 96 s before the install, so it was not the deploy.
  Pages 200 and `/studio` login screen without console errors afterwards. Server memory itself was not read.
- **Pitfall**: a Jest suite that crashes on load has no failing tests, so a filtered summary looked fine with 6 tests missing. Check
  the exit code.

## ✅ #567: a build that crashes on start is rolled back (PR #568, merged and deployed 2026-12-26)

- `next start` opens its port before it loads the build, so PM2 reports success for a build that then crashes; the script then
  deleted the backup. It now requests `/privacy` on `127.0.0.1:3001` up to 15 times, 1 s apart, and uses the existing
  rollback if no request succeeds. The backup is deleted only after a success.
- **Why `/privacy`**: it is rendered by the server on each request and needs nothing from Sanity. `/api/health` is 503 when
  Sanity is down, which would roll back a good build.
- **Verified** with the real script and PM2 7.0.4: a build without `routes-manifest.json` was rolled back in 17 s and the old
  build answered 200; a good build swapped with 0 of 344 requests failed. During a rollback the site is down, since the
  old process has already been stopped.
- **Deployed** (run 51984668828): the first overlapping swap in production. 240 polls of `/api/health` during the deploy, all
  200; pages 200 afterwards. The rollback itself has only been exercised locally.

## ✅ #565: deploys keep the site up (PR #566, merged 2026-12-26)

- **Two gaps, not one**: `pm2 delete` + `pm2 start` left nothing on 3001 for a moment on every deploy (the 502 in the #555
  entry). Worse, the script stopped PM2 before `npm ci`, so a dependency change took the site down for 31-35 s (5 of the last
  21 successful deploys, from their logs).
- **Fix** (`scripts/deploy/vps-release.sh`, `ecosystem.config.js`): cluster mode with one instance and `pm2 reload
  ecosystem.config.js`, which starts the new process before it stops the old one and still applies changed options (the #467
  reason for delete + start). Changed dependencies are installed in `.install.incoming/` and renamed into place next to the
  build swap. A failed install never touches PM2.
- **Pitfall**: `pm2 reload` never moves a fork-mode process to cluster mode, so the script deletes such a process first. The
  stubbed unit tests passed without this; only a run against real PM2 showed it.
- **Verified** with the real script, PM2 7.0.4 and two different builds, about 50 requests/s straight to the port (no nginx):
  0 of 369 and 0 of 379 failed on build swaps, 0 of 1999 across a real `npm ci`. `pm2 save` + `pm2 resurrect` comes back in
  cluster mode. Jest 1405 passed; `tsc` clean; lint 0 errors.
- **Deployed** (run 51983140564): the log shows the move from fork to cluster mode; polling `/api/health` twice a second gave
  one 502, the expected last gap (the old script gave two on #564's deploy). Pages and `/api/health` 200 afterwards. #568's
  deploy, the first that overlapped, had none.
- **Memory**: `npm ci` now runs beside the app (about 220-300 MB), and two app processes overlap briefly. The VPS has 2 GB plus
  2 GB swap; not measured there. See #570 for the peak and the cap on it. Watch the first dependency deploy.
- **Not covered**: the previous build's hashed chunks still go at the swap, so an already open page can request a missing chunk.

## ✅ #562: mobile form errors get AA contrast (PR #563, merged and deployed 2026-12-25)

- `.mobile-form-error` used `#ef4444` (3.76:1 on white, below AA's 4.5:1 for 16px text). Now `#b91c1c`, the same
  as desktop: 6.47:1 on white, 5.91:1 on the `#fef2f2` error field background. Doctor Hubert approved the visual change.
- Invalid-field borders (`#ef4444`, `#dc2626` on focus, both layouts) unchanged: as non-text UI they need 3:1 and
  have 3.76:1 / 4.83:1.
- **Tests (red first)**: `tests/unit/desktop-form-error-styles.test.ts` renamed to `form-error-styles.test.ts` and
  checks both layouts (mobile failed at 3.76). The contact-form E2E error-style test no longer skips mobile (failed on
  Mobile Chrome at 3.76). All 28 contact-form E2E pass on Desktop and Mobile Chrome; Jest 1403 passed; `tsc` clean;
  lint 0 errors.
- Merged as `fc97d89`; all seven master workflows green, including the deploy. Checked 2026-12-26 (GET only): `/`,
  `/contact`, `/projects`, `/api/health` 200; production `/contact` CSS has `.mobile-form-error` with `#b91c1c`.

## ✅ #560: desktop form errors styled (PR #561, merged and deployed 2026-12-25)

- `BaseFormField` renders `.desktop-form-error`, but `desktop/forms.css` only had `.desktop-form-error-text` (a class
  nothing rendered, removed as dead in #555), so desktop errors were plain body text.
- Added `.desktop-form-error`: block, 16px, line-height 1.4, 4px top margin, `#b91c1c`.
- Unit test on the rule's contrast; E2E checks block, 16px, not body text, and 4.5:1 against the first opaque
  ancestor. Both failed with the rule removed (E2E: `display` was `inline`). An earlier "revert" via
  `git stash push -- <file>` stashed nothing because the fix was already committed; to prove red on committed code,
  edit the working tree instead.
- Merged as `89d9284`; all checks green; deploy green; production `/contact` CSS contains the new rule.

## ✅ #558: unused Tailwind removed (PR #559, merged 2026-12-24)

- Doctor Hubert decided to remove it. Tailwind never ran: no PostCSS config, no `@import "tailwindcss"`.
- `npm uninstall tailwindcss @tailwindcss/postcss prettier-plugin-tailwindcss`. The lockfile drops only their tree (25
  entries, including private deps `@alloc/quick-lru` and `magic-string`); nothing added, no version changes. `postcss`
  8.5.35 stays as its own devDependency (the CSS guard test uses it). `.prettierrc` never loaded the plugin.
- `tailwind.config.ts` deleted. `<body>` lost `bg-white font-sans antialiased` (no CSS rule for any of them; no
  stylesheet selects body by class). LICENSE third-party list, CONTRIBUTING and README tech stacks, and README
  "Styling System" now say plain CSS. Historical `docs/implementation/*` were left as written.
- **Verified**: the local production build serves CSS byte-identical to production on 6 pages; the HTML differs only in
  the `<body>` tag; 12 viewport screenshots (desktop and Pixel 5) match production pixel for pixel. Jest 1401 passed;
  `tsc` clean; lint 0 errors; `npm audit` 0. `no-tailwind-variant-classes.test.ts` now also fails on Tailwind
  packages, a `tailwind.config.*`, or those body classes (3 new cases, red before).
- Merged as `4ad9a42` (#559), all checks green (the cancelled Bundle Size / Lighthouse Budget runs have later
  successes), deploy run green, production on 4ad9a42: `/`, `/about`, `/contact`, `/projects`, `/privacy`, `/api/health`
  all 200, `<body>` bare. #558 closed.
- **Prettier is not enforced**: `prettier --check` flags 47 source and test files on master (including files from
  before this session). Only files a PR touches get formatted.

## ✅ #557 merged (2026-12-24)

- Handover for #556; all checks green (the cancelled Bundle Size / Lighthouse Budget runs have later successes).
  Merged as `ab28f0e` (docs only).

## ✅ #556 merged and deployed (2026-12-24)

- All checks green (the cancelled Bundle Size / Lighthouse Budget runs from the ready race each have a later success).
  Merged as `e76e5ba`; #553 closed.
- Deploy run 51525060924: all 5 jobs green. Production (GET only): `/`, `/about`, `/contact`, `/projects`,
  `/api/health` 200; the phone menu opens. Tab on `/about` focuses the skip link: 191×44 px, `clip: auto`, white
  background, drawn above the header (screenshot checked). Bundled CSS on `/` 38,854 B (+223 B for `.skip-link:focus`).

## ✅ #553: skip link shown when focused (PR #556, 2026-12-24)

- **Cause**: `SkipNavigation` (`src/app/components/skip-navigation.tsx`) relied on Tailwind `focus:not-sr-only` etc.
  Tailwind is installed but never processed (no PostCSS config, no `@import "tailwindcss"`), so on production the
  focused link was a clipped 1×1 px box.
- **Fix**: `className="sr-only skip-link"` plus `.skip-link:focus` in `utilities/accessibility.css`. That rule undoes
  the clipping and shows a white box with a 2px black border at top 1rem / left 1rem, `z-index: 100` (the fixed
  header is 50). `sr-only` stays because it is also in the inlined critical CSS, which keeps the link hidden before the
  main stylesheet loads. Focused: 191×44 px, clip auto.
- **Tests**: the E2E "sufficient visibility" test passed on the broken link, because `toBeVisible()` accepts a 1×1 box.
  It now checks ≥100×24 px, no clip, an opaque background, and that the link is the topmost element at its centre
  (`elementFromPoint`). It fails without the fix on Desktop Chrome and Mobile Chrome (width 1); the spec passes 8/8.
  `tests/unit/no-tailwind-variant-classes.test.ts` fails on any `className` using `focus:`/`hover:`/`md:` etc.; the
  skip link was the only one. Jest 1398 passed with #555 included.
- **Doctor Hubert decides**: remove the unused `tailwindcss`, `@tailwindcss/postcss`, `prettier-plugin-tailwindcss`,
  `tailwind.config.ts`, and the no-op `bg-white font-sans antialiased` on `<body>`? `postcss` is now its own
  devDependency, so the CSS guard test does not depend on Tailwind.

## ✅ #555 merged and deployed (2026-12-24)

- All checks green. Two runs (Bundle Size, Lighthouse Budget) were cancelled by the ready-for-review race; each has a
  later success. Merged as `c9d1123`; #554 closed.
- Deploy run 51522544760: all 5 jobs green. Production (GET only): `/`, `/about`, `/contact`, `/projects`, `/privacy`,
  `/studio`, `/api/health` 200. Bundled CSS on `/` 38,631 B and `deferred.css` 2,486 B, matching the local build. The
  phone menu opens; mobile form errors are still `role="alert"` + `aria-invalid` (no POST).
- **Seen during #552's docs-only deploy** (run 51521156025): `/api/health` returned 502 once, at 05:51:5x, inside the
  deploy step's PM2 restart; 200 from the next request on. The release swap has a short window where requests fail.
  Worth an issue if it matters (zero-downtime reload: `pm2 reload` or start-then-swap).

## ✅ #554: unused global CSS removed (PR #555, 2026-12-23)

- **Method**: (1) static: every global stylesheet (`globals.css` `@import` graph + `critical.css` + both `deferred.css`
  copies) parsed with PostCSS. A class is used if it is a token in non-test `src/` code. `${p}-x`/`${classPrefix}-x`
  render both `mobile-x` and `desktop-x`, which keeps CMS-dependent `-info-list`, `-info-item`, `-care-instructions`
  (all current projects leave those fields empty, so no crawl can see them). (2) Runtime: a MutationObserver crawl of a
  local production build, covering 12 pages × 5 profiles plus menu, carousel, form and email-reveal states, found 185
  classes. The only runtime classes missing from source are CSS-module hashes and Tailwind `focus:*` names, so the
  static rule is safe. Scripts in the scratch dir: `css-audit.mjs`, `class-crawl.mjs`, `css-prune.mjs`.
- **Removed**: 143 classes, about 30.9 KB of 94.3 KB of source CSS. Bundled CSS on `/` 56,285 → 38,631 B;
  `deferred.css` 5,723 → 2,486 B. `debug.css` and `dark-mode.css` were empty afterwards and were deleted with their
  `@import`s. The empty dark-mode placeholder in `globals.css` stays (it was not part of this removal).
- **Tests**: `tests/unit/global-css-no-unused-classes.test.ts` fails on any styled class no source renders and keeps
  the two `deferred.css` copies identical; it failed in 23 stylesheets on master. `mobile-forms-css.test.tsx` (dead
  `.form-*` rules only) was deleted. `fcp-validation` now checks `deferred.css` for the type scale, not >3 KB plus `.btn`.
  `postcss` is an explicit devDependency (lockfile +1 line). Jest 1396 passed.
- **Visual**: 70 before/after screenshots pixel-identical. The one iPad project-page difference was a lazy image
  loading on one side only; identical once all images had loaded.
- **Adding a class from now on**: the guard test fails if a global stylesheet styles a class that no `src/` file
  mentions. Write the class name literally in code, or build it as `${p}-x` / `${classPrefix}-x`.

## ✅ #552 merged (2026-12-23)

- Handover for #551. Safari Smoke E2E hung on "Install Playwright browsers" (webkit `--with-deps`) twice, for 20 min
  and 20+ min. The first run was cancelled (`gh api -X POST …/runs/<id>/cancel`) and re-run
  (`…/rerun-failed-jobs`); the re-run then passed. Merged as `6fb4a47`.
- A merge started from a background-notification turn is blocked by Hermes (needs the user present, or
  `approvals.unattended_mode: approve`).

## ✅ #551 merged and deployed (2026-12-23)

- All checks green. Desktop Chrome E2E took ~15 min (4 min of it installing browsers on a slow runner; the job limit is
  40). Merged as `97e1304`; #549 closed.
- Deploy run 51421060289: all 5 jobs green (19:38–19:41:46Z).
- **Production (GET + client-side only, no POST; a route guard refused any `/api/contact` POST)**: `/`, `/about`,
  `/contact`, `/projects`, `/privacy`, `/api/health` 200; CSS 56,285 bytes; the phone menu opens. On `/contact`,
  typing `not-an-email` gives `#field-email-error` `role="alert"`, `aria-invalid="true"` and
  `aria-describedby="field-email-error"` on the field, the name field is not marked, and submit stays disabled. Checked on
  desktop (1280) and on Playwright's `devices['Pixel 5']`, which got the mobile form.
- **Pitfall**: a 390px viewport alone still renders the **desktop** form, because the layout switch keys on more than
  width. Use a device profile (`devices['Pixel 5']`) to exercise the mobile layout.

## ✅ #549: contact form errors and submit results announced (PR #551, 2026-12-23)

- **Fields** (`shared/Forms/BaseFormField.tsx`): every error is `role="alert"`. Before, desktop had no role and mobile
  opted in through `errorRole`, which is now removed. A field with an error gets `aria-invalid="true"` and
  `aria-describedby="field-<name>-error"` (the error span's id). Errors appear while typing (validation runs on each
  change), and submit stays disabled until the form is valid, so this is how errors reach people.
- **`/contact`** (`app/contact/page.tsx`): the thank-you panel replaces the form, so the focused submit button vanished
  and focus fell to `<body>`. Focus now moves to the "Thank You" `h3` (`tabIndex={-1}`), and to `#field-name` after "Send
  Another Message". The failure panel is `role="alert"`.
- **Not done, on purpose**: no `role="status"` on the thank-you panel. It is inserted together with its text, which
  screen readers often skip for live regions, and moving focus already announces it; both would risk reading it twice.
  The mobile `.mobile-form-success` block is left as is: on `/contact` the form unmounts on success, so it never
  shows.
- **Tests**: 8 unit tests failed before the fix (BaseFormField, a new DesktopFormField test, ContactPage focus/alert).
  E2E `contact-form.spec.ts`: "Validation errors are announced to screen readers" used to check only `validity.valid`;
  it now checks role, `aria-invalid` and `aria-describedby`. The mocked success test checks focus on the heading, and
  network failure checks the alert. With the 3 source files stashed, those 3 tests fail on Desktop Chrome and Mobile
  Chrome (6 failures); with the fix, the whole spec passes 26/26. Jest 1376 passed / 16 skipped / 0 failed; `tsc`
  clean; lint 0 errors.
- **E2E pitfall**: `getByRole('alert')` also matches Next's `#__next-route-announcer__` (empty, `role="alert"`), so filter
  by text.
- **`next dev` writes `AGENTS.md`** (Next 16, `node_modules/next/dist/server/lib/generate-agent-files.js`) and restores
  it while the dev server runs. Doctor Hubert chose to ignore it: `/AGENTS.md` is in `.gitignore` (separate commit on
  #551's branch).
- **Not checked**: what VoiceOver/NVDA actually read. Keyboard users see the global `*:focus-visible` ring on the heading
  after sending.

## ✅ #550 merged and deployed (2026-12-23)

- All checks green, including E2E ×3 and the handoff check. These finished while api.github.com was unreachable from
  here for ~10 min; `gh` calls now use `timeout 20`. Merged as `17f6e1e`; #548 closed.
- Deploy run 51411798400: all 5 jobs green. Production (GET only): `/`, `/about`, `/contact`, `/projects`, `/studio`,
  a project page and `/api/health` all 200; CSS 56,285 bytes; the phone menu opens with 3 links.

## ✅ #548: remaining unreachable modules removed (PR #550, 2026-12-23)

- **Method**: a resolved import walk from the app entry points (pages, layouts, routes, proxy, `globals.css` imports,
  `sanity.config.ts`, `next.config.ts`) listed 48 unreached `src/` modules. A reverse importer graph across
  `src/`, `tests/`, `__tests__/`, `scripts/` and the root configs, plus a search for path strings, sorted them.
  The scripts are `reach.mjs` and `rev.mjs` in the scratch dir (not committed). Always exclude `tsconfig.tsbuildinfo`
  from greps: it names every file.
- **Removed (45)**: everything in #548's groups A and B. **Kept (3)**: `styles/critical/{critical,deferred}.css` (read
  through `fs`), `lib/deployment/bundle-analyzer-util.js` (used by `analyze-bundle.js`). After the change the walk lists
  only those 3.
- **Tests**: `tests/accessibility/wcag-compliance.test.tsx` now renders the live form (`components/adaptive/Forms`) and
  asserts `#field-name/-email/-message` exist. Before, it rendered the removed form, so it never checked what users
  get. The desktop Gallery tests moved from `optimized-image-integration` to
  `tests/integration/desktop-gallery-integration.test.tsx`. "Lazy loads multiple images" was renamed to "renders every
  image with a src", which is all it checked. `FormStyling.test.tsx` tests classes in `mobile/forms.css`, not the old
  form; it moved to `src/styles/__tests__/mobile-forms-css.test.tsx`.
- **Verified**: guard test 41 new assertions red on master, 54/54 green after. Jest 106 suites, 1367 passed / 16
  skipped / 0 failed (was 1514). `tsc` clean; lint 0 errors; `npm run build` and `npx sanity build` OK. Before/after
  builds: CSS 56,285 bytes on both; all 13 screenshots pixel-identical.
- **JS comparison is not valid from a worktree**: the master worktree build (symlinked `node_modules`) had 466 chunks
  against 260, with a ~5 KB bigger webpack runtime, for unchanged source. The "~5 KB less JS" seen during #546 was the
  same artifact; no JS change was claimed there. Code nothing reaches isn't bundled, so this PR should not change JS.
- **Build OOM**: chaining both builds in one shell got the second one killed (137) twice. Run each build as its own
  command.
- **Follow-ups found**: (1) #549: on desktop, field errors have no role; the `/contact` success/error panels and the
  mobile success block have no live region; inputs lack `aria-invalid`/`aria-describedby`. (2) Unused CSS: the
  `.form-*-mobile`, `.form-help-text`, `.form-error-text` etc. rules in `mobile/forms.css` (and `themes/dark-mode.css`,
  `utilities/accessibility.css`) match no live component. A CSS-level audit is the next dead-code step.
- **Unchanged README count**: "421 mobile component tests" is stale.

## ✅ #547 merged (2026-12-23)

- Handover PR for #546: marked ready, then a no-op body edit to run the handoff check. All 18 checks passed; merged as
  `a0af506`.

## ✅ #546 merged and deployed (2026-12-23)

- **CI on #546** (`6e1c609`): all checks green, including Lighthouse audit + budgets (desktop, mobile), Jest, E2E
  (Desktop Chrome, Mobile Chrome, Safari Smoke), Umami isolation, and the session-handoff check.
- **Merge mechanics**: `gh pr ready 546` worked (no Projects-classic error). Marking ready does not run PR Validation, so
  the handoff check stayed "skipped" until a no-op body edit (`gh api -X PATCH …/pulls/546 -F body=@file`, trailing
  newline). `gh pr merge 546 --squash --delete-branch` then worked.
- **Deploy**: run 51388567130, all 5 jobs green (17:00–17:03:45Z).
- **Production (GET only)**: `/`, `/about`, `/contact`, `/projects`, `/api/health` all 200. The CSS on `/` is
  56,285 bytes, the same as the local branch build. `.mobile-header`, `.desktop-header`, `.hamburger-line`,
  `.mobile-menu-panel` and `.mobile-gallery-year` are gone; `.header__menu-button` and `.mobile-menu` are still there.
  At 390px the phone menu opens (`mobile-menu mobile-menu--open`) with 3 visible links.

## ✅ #545: unused adaptive header tree and unreachable modules removed (PR #546, 2026-12-23)

- **Removed**: `components/adaptive/Header` (imported by nothing), which was the only user of
  `components/desktop/Header`, `components/mobile/Header`, `hooks/desktop/useHeaderScrollEffects.ts`,
  `UmamiEvents.mobileMenu{Open,Close,Toggle}` and `styles/{desktop,mobile}/header.css`. Also `ui/ImageNoStyle.tsx`,
  `hooks/useHorizontalScroll.ts`, `hooks/gallery/useGalleryNavigation.ts` (+ its test), `.mobile-gallery-year`, the
  README line about the mobile header tests, and the `./Header` barrel re-exports.
- **The header CSS was live**: both `header.css` files were `@import`ed into `globals.css`. None of their selectors match
  the live header (`.header__*`, `.mobile-menu`, `.mobile-menu__nav`) or the project page's `.desktop-nav-*` buttons.
- **Verified**: `tests/unit/dead-code-removed.test.ts` failed 15/15 on master, then passed 15/15. Jest 1514 passed /
  16 skipped / 0 failed (−107 deleted tests, +15). Lint 0 errors; `tsc` clean; `npm run build` OK. Before/after
  builds (`--webpack`, Umami off) on :3112/:3111: CSS on `/` 62,136 → 56,285 bytes. All 13 screenshots were
  pixel-identical: 6 pages at 1280 and 390, plus the open phone menu.
- **CLAUDE.md**: the 👨‍💻 emoji's zero-width joiner made Hermes block the file as possible prompt injection, so it was
  never loaded. It is now 💻 (separate commit).
- **pre-commit is not installed in this clone**, and `pre-commit`/`uv` are not on PATH. It was run from a scratch venv
  (`python3 -m venv … && pip install pre-commit`): all hooks pass except `rumdl-check`, with the same 70 (CLAUDE.md) and
  11 (README.md) issues as master. Installing the hook as-is would block any commit touching those files.
- **Pitfalls**: build master and branch **one at a time**. A webpack build in parallel with other work was OOM-killed
  (exit 137; 6 GB RAM, no swap). Run `npm run build` in both trees, not bare `next build`, which uses Turbopack and fails
  on the webpack config.
- **Follow-up candidates**: an import-graph walk from the app entry points lists about 50 more unreached modules (in #545).
  Some are likely false positives (`styles/critical/*.css` read through `fs`, Sanity config), so each needs checking.
- **README** still says "421 mobile component tests"; that count was already stale and is now lower.

---

## ✅ #429 closed: home LCP in CI Lighthouse (2026-12-23)

Findings are in the closing comment on #429. In short:

- Local build of `b8519e4` without Umami, CI Lighthouse settings, 5 runs: `/` simulated LCP 2.9–4.4s (observed
  0.39–0.47s); project page 2.7–4.1s (observed 0.31–0.63s). LCP element: second desktop gallery image on `/`,
  first project image on the project page.
- Lighthouse 10 simulates LCP from everything started before the observed LCP: ~390KB on `/` (158KB JS, 167KB
  images, 32KB font, ~29KB HTML/CSS). At 1.6 Mbps that is ~2s of bytes; the spread comes from pre-LCP CPU work x4.
- Options not taken: drop the font preload; lazy-load the 3 low-priority in-view images; less framework JS.
- **How to rerun**: `npx -y @lhci/cli@0.12 collect` with a config that spreads `lighthouserc.js`'s `collect`,
  removes `startServerCommand`, points at :3111 and sets `chromePath` to Playwright's Chromium. Never bare
  `npx lhci`: that fetches an unrelated squatted npm package. Build with `NEXT_PUBLIC_UMAMI_URL=` and
  `NEXT_PUBLIC_UMAMI_WEBSITE_ID=` empty (they are inlined at build time). In LH 10.1 the
  `largest-contentful-paint-element` details are a table: `details.items[0].node`.
- This machine's benchmark index is ~450 (GitHub runners ~1500–2000), so local TBT and spread are worse than CI.
- The disk filled during the first build (ENOSPC); `.next` and the npm cache were cleared, and the volume now
  has 12G free of 36G.

## ✅ #543 and #539 merged and deployed (2026-12-23)

Doctor Hubert approved merging both without review comments (none were posted on either PR).

| Deploy | Run | Total | Result |
| --- | --- | --- | --- |
| #543 (`133a1ae`) | 51331621841 | 3m26s | all 5 jobs green; `test` job now on jsdom 29 |
| #539 (`7432d90`) | 51333686886 | 3m34s | all 5 jobs green |

- Both merged with `gh pr ready` + `gh pr merge --squash --delete-branch`; the Projects-classic error did not occur.
- Production GETs after each deploy: `/`, `/about`, `/contact` all 200. No POST to `/api/contact`.
- #539's stale red "PR Body" check did not block the merge (`mergeStateStatus` was CLEAN).
- **Audit host**: #539 only changes `scripts/security-audit/`, which the Production Deploy does not ship. The audit
  host copies the scripts into each run's output directory; whether it runs them from an up-to-date master checkout
  could not be checked from here. Doctor Hubert: confirm the host has `7432d90` before the next nightly audit.

## ✅ #542: Jest on jsdom 29, parse5 advisory cleared (draft PR #543, 2026-12-23)

- **Why no bump**: `jest-environment-jsdom@30.5.2`, the latest, pins `jsdom ^26` (parse5 7.3.0,
  GHSA-wp8c-jm64-5g84). `npm audit fix --dry-run` changed nothing.
- **Change**: `config/jest/jsdom-environment.js` extends `@jest/environment-jsdom-abstract` with the project's
  `jsdom@29.1.1`. It is the same wrapper `jest-environment-jsdom` uses, with the jsdom module swapped.
  `jest.config.ts` points `testEnvironment` at it. Devs: `-jest-environment-jsdom`,
  `+@jest/environment-jsdom-abstract ^30.5.2`, `+jsdom ^29.1.1`, `+@types/jsdom ^30`. The
  `@jest-environment jsdom` docblock in `tests/performance/resource-prioritization.test.ts` was removed (it named
  the removed package). The lockfile shrinks by ~1,200 lines because Sanity's nested jsdom 29 copies now dedupe;
  `isomorphic-dompurify` keeps its own jsdom 28.
- **jsdom 29 differences** (commit `bf797d3`, tests only, pass on both versions): jsdom 28+ drops
  `-webkit-tap-highlight-color` while parsing CSS (ButtonInteractions now reads the `.btn-mobile` source rule);
  computed `border` normalises `red` to `rgb(255, 0, 0)` (OptimizedImage checks inline style); jsdom 29 has no
  native `requestIdleCallback`, so a mock defined without `configurable: true` cannot be deleted
  (analytics-provider).
- **Verified**: `tests/unit/jest-jsdom-environment.test.ts` failed on master (jsdom 26, parse5 7.3.0) and passes
  after. Jest 1604 → 1606 passed / 16 skipped / 0 failed; `npm audit` (dev included) 4 high → 0; lint 0 errors;
  `tsc` clean apart from stale local `.next/dev/types`; `npm run build` OK; all PR #543 CI checks green.
- **Note**: a new jsdom-only test should not use an `@jest-environment jsdom` docblock; the default is already jsdom 29.
- **#539**: no review yet. CI is green on `582776d`; the red "PR Body" entry is the stale 09:36 run (10:13 passed).

## ✅ #538 and #541 deployed and verified (2026-12-23)

| Deploy | Run | Total | Result |
| --- | --- | --- | --- |
| #538 (`4c7dcbf`) | 51307602504 | 4m17s | all 5 jobs green; `npm ci` ran (lockfile changed); `Kept the image cache (4.6M)` |
| #541 (`88a20f4`) | 51309563860 | 3m54s | all 5 jobs green; `Kept the image cache (4.6M)`; smoke 24 passed (18.8s) |

- **security-scan on `88a20f4`**: `npm audit --omit=dev: 0 total` with `.github/audit-exceptions.json` = `[]`.
  The VPS `npm ci` also reports `found 0 vulnerabilities`. The 2027-01-22 expiry no longer applies.
- **Production GETs** after the #541 deploy: `/`, `/contact`, `/studio`, `/about`, `/api/health` all 200. No POST
  to `/api/contact`; the first real contact message (check Resend's dashboard) is still the end-to-end check of
  resend 6.
- **Merge mechanics**: #541 contained #538's commit, so after #538 was squashed the branch was rebased with
  `git rebase --onto origin/master fb610ce` (tree identical to the old head) and force-pushed with lease. Both
  PRs were marked ready through the GraphQL `markPullRequestReadyForReview` mutation and merged with
  `gh api -X PUT …/pulls/N/merge` (squash), since `gh pr ready/merge` hit the Projects-classic error before.
  The #541 squash body kept only `dd03ac3`'s message; the Resend SDK test commit (`fec82e6`) is described in the PR.
- **Stale red check on #538/#539**: "Block AI Attribution in PR Body" stayed red after the footer was removed,
  because the `opened` run (original body) finished after the `edited` runs. A re-run replays the old payload,
  so the fix was a no-op body edit (trailing newline) via `gh api -X PATCH`, which started a fresh `edited` run.
- **Dev-only audit**: `production-validation`'s full `npm ci` reports high vulnerabilities, 13 → 12 → 4 across
  #535/#538/#541. The 4 left are one advisory, parse5 7.0.0–8.1.0 (GHSA-wp8c-jm64-5g84, DoS), via
  `jest-environment-jsdom → jsdom/@types/jsdom`; `npm audit` lists a fix. Test-only, no issue opened yet.

## ✅ #540: resend 6 and @sanity/cli 8.43; domutils exception removed (PR #541, merged 2026-12-23)

- **Stacked on #538** (contains `fb610ce`). The PR targets master, so it can't be auto-closed like #533. Merge
  #538 first, then #541 (rebase if GitHub shows a conflict after the squash).
- `resend` ^4.5.2 → ^6.51.0: no `@react-email/render`/`html-to-text` any more. `@sanity/cli` ^8.28.0 → ^8.43.1, which
  requires `@sanity/cli-build` ^7.8.0 (no node-html-parser). `npm update @sanity/cli-build` alone does nothing
  (transitive). domutils and css-select are gone from the tree; `npm audit --omit=dev` reports 0. The exceptions file is
  `[]`, and the `css-select → css-what` override was removed.
- **Tests**: `tests/api/contact-resend-sdk.test.ts` runs the real SDK with `fetch` stubbed (URL, bearer, JSON body with
  `reply_to` and escaped `html`, 500 on API error). It passed on 4.8 before the bump and fails if `replyTo` is
  dropped. `tests/unit/lockfile-domutils.test.ts` failed before the upgrade and passes after. resend 6 imports
  postal-mime, which needs `TextEncoder` at load, so `jest.setup.ts` copies Node's TextEncoder/TextDecoder into JSDOM.
- **Verified**: Jest 1604 passed / 16 skipped; lint 0 errors; `next build` + route budget OK; GET `/`, `/contact`,
  `/studio`, `/api/health` 200; `npx sanity build` OK. Production lockfile: +12 entries (15 `@aws-sdk/*` via
  `@sanity/runtime-cli` 17.30); the ~690-entry diff is mostly re-nesting.
- **After deploy**: the contact form has not been exercised against the live Resend API (never POST in production).
  The first real message, checked in Resend's dashboard, is the end-to-end check.

## ✅ #537: optimizeCss and critters removed (PR #538, merged 2026-12-23)

- **Source check (Next 16.4.6)**: `critters` is only `require`d in `server/post-process.js`, called from the Pages
  Router renderer (`server/render.js`, `export/routes/pages.js`). Nothing in `server/app-render` refers to it.
- **Build diff**: `next build --webpack` with `optimizeCss: true` plus critters 0.0.23, and again without either.
  Each build was served twice on fresh `next start`s, and 7 pages were compared with nonces normalised (`/`,
  `/about`, `/contact`, `/privacy`, `/projects`, `/project/what-if-the-future-is-made-of-salt`, 404). Same build:
  byte-identical. With vs without: identical except the 21-character build ID in the RSC payload. CSS files are
  identical by md5.
- **Pitfalls hit while measuring** (relevant for any repeat): killing `npx next start` leaves the `next-server` child
  on :3111, so later snapshots silently hit the old build. Start `node_modules/.bin/next start` under `setsid`,
  kill the process group, and fail if the port is busy. A cold Sanity fetch cache also changes `/` and
  `/project/…` (streamed metadata and chunk order), so compare builds with a warm cache.
- **PR #538**: removes `optimizeCss` and `critters`. `tests/unit/next-config-no-critters.test.ts` (2 cases, both
  failed before the change) replaces `critters-css-pruning.test.ts`. `css-what` was dropped from Jest's
  `ESM_PACKAGES`, but the `css-select → css-what` override stays (node-html-parser still uses css-select). The
  domutils exception reason was rewritten; expiry is still 2027-01-22.
- **Verified**: Jest 1601 passed / 16 skipped / 0 failed; lint 0 errors; `next build` OK; audit gate passes.
- **Remaining domutils paths**: `resend 4.8 → @react-email/render → html-to-text → htmlparser2 8` and
  `@sanity/cli → @sanity/cli-build 7.2 → node-html-parser → css-select 5`. resend 6.51 has no
  `@react-email/render` dependency (major bump; check `/api/contact`, GET-only in production).
  `@sanity/cli-build` 7.8.0 is within `^7.2.0`, and `npm audit` puts > 7.7.3 outside the vulnerable range. Both
  together would retire the exception.
- **Attribution slip, fixed**: the first push of #538 had a Co-Authored-By trailer and a "Generated with" footer.
  The commit was amended (force-with-lease, own draft branch) and the body patched. `gh pr edit` fails here with
  the Projects-classic GraphQL error without applying the edit, so use
  `gh api -X PATCH repos/maxrantil/textile-showcase/pulls/N -F body=@file`.

## ✅ Audit triage (2026-12-23)

- **#532** (nightly audit 20261223 on `06c6b50`: sandbox `timeout` is ptraceable by target code; the sandbox
  outlives a killed wrapper). Its fix, PR #533, was **closed automatically** at 05:36 when its base branch
  `feat/issue-529-smoke-base-url` was deleted on merge. The same commit (`3ec390d`), cherry-picked cleanly onto master,
  is now **draft PR #539** (`fix/issue-532-sandbox-lifetime`). 31/31 `tests/unit/scripts` pass. The
  "Generated by" footer copied from #533's body was removed.
- **#534** (weekly audit gate failing, run on `ba36cce`) was raised before #535 merged. It was commented on and
  closed as completed.
- The audit host's raw 12-22 output was still not read (not reachable from here). #532 is that run's confirmed
  finding.

## ✅ #528 and #529 verified on deploy run 51260997455 (2026-12-23)

| Deploy | Run | Total | Change |
| --- | --- | --- | --- |
| #528 (`33098fd`) | 51130621631 | 3m16s | `Kept the image cache (224K)`; first GETs MISS |
| #531 (`ba36cce`) | 51257700993 | — | stopped at `security-scan` (domutils), not deployed |
| #535 (`2e04c4e`) | 51260997455 | 3m38s | `Kept the image cache (4.6M)`; smoke step 18s |

- **#528 confirmed**: deploy finished 05:59:27; from 06:00:34 all 64 cacheable homepage `/_next/image` variants
  (80 URLs from `src`/`srcset`, GET only) were HIT on their first request. The smoke tests (06:00:37–06:00:55)
  overlapped that pass, but a desktop browser at 1× fetches one width per image, and every width was HIT, so the
  hits came from the carried-over cache. A clean check needs the GETs before the smoke step starts (~70s window).
- **#529 measured**: smoke step 21s → 18s (24 passed in 17.4s on 3 workers); the 3m38s total includes the
  ~33s container start, which varies run to run. `/api/health` 200.
- **#535** (domutils exception, details below) unblocked the deploy; `security-scan` passed.

## ✅ Deploy of #531 blocked by domutils advisories (fixed by #535) (2026-12-23)

- Deploy run 51257700993 (`ba36cce`): `security-scan` failed, so `deploy` and `production-validation` were
  skipped. Production is still on `33098fd`, healthy. Cause: `npm audit --omit=dev` now reports domutils
  <=4.0.2 (GHSA-42h4-gpjh-8xhf, GHSA-67qx-9g9r-35qr high; 4 more domutils advisories in the same entry), published
  after the #528 deploy. Nothing in #531 changed dependencies.
- **Override tried and dropped**: the fix exists only in domutils 4.1.x (ESM-only). Overriding it under critters'
  css-select 5 and htmlparser2 8 cleared the audit, but critters then throws `adapter.isTag is not a function`
  in plain Node 24 (and Jest cannot load it). No 3.x fix exists.
- **Reachability** (why an exception, not a fix): domutils 3.2.2 is reached via critters (Next's `optimizeCss`),
  `resend → @react-email/render → html-to-text`, and `@sanity/cli-build → node-html-parser`. Next calls critters
  only from the Pages Router renderer (`next/dist/server/render.js`); every page is App Router and `src/pages` holds
  only the `health.js` API route; production `/`, `/contact`, `/about` show no critters output. resend loads
  `@react-email/render` only for a `react` payload; `/api/contact` sends a prebuilt escaped `html` string. The
  Sanity CLI build never runs on the server.
- `.github/audit-exceptions.json`: both blocking advisories, expiry **2027-01-22**. Gate passes locally; 8/8
  audit-gate tests pass.
- Follow-up worth an issue: `optimizeCss: true` appears to do nothing in the App Router, so removing it and the
  `critters` dependency (plus `tests/unit/critters-css-pruning.test.ts` and the css-what Jest exception) would
  drop most of this path. Needs a before/after build to confirm the HTML is unchanged.
- **#528 and #529 still unmeasured**: they need the deploy this PR unblocks. Right before it, all 64 cacheable
  homepage `/_next/image` variants were HIT on the running release.

## 🔄 #529: production smoke step sets E2E_BASE_URL (2026-12-22)

- `production-deploy.yml`: the smoke step's `env` sets `E2E_BASE_URL: https://idaromme.dk`, so
  `playwright.config.ts` starts no `npm run dev` webServer (the spec only uses absolute production URLs).
- Test `tests/unit/deploy-production-smoke.test.ts`: 2 new cases (the variable is set; it equals the spec's
  `PRODUCTION_URL`), both failed before the change; all 59 `deploy-*` tests pass.
- Local run against production with the step's env (GET only): 24 passed in 15.6s, 16.6s wall, nothing on :3000.
- PR #531: all checks green except the handoff check, which this entry satisfies (Safari smoke was still pending).
- **Not merged**: merging #530 was refused by the session's auto-mode permission check, so neither PR is merged
  and no deploy has run since #528. Doctor Hubert: merge #530, then #531 (or #531 alone; it carries #530's
  commit).
- **#528 still unproven**. Just before the attempted merge, all 64 cacheable homepage `/_next/image` variants
  (80 URLs from `src`/`srcset`, GET only) were HIT in the running release. So on the next deploy they should
  be HIT on the first GET; the log should show `Kept the image cache` well above 224K.

---

## ✅ Deploy verification (2026-12-22)

| Deploy | Run | Total | Change |
| --- | --- | --- | --- |
| before (`1409fe6`) | 50805849816 | 4m42s | smoke 87s, artifact upload 13s |
| #526 | 51125308495 | 4m19s | artifact 6.3 MiB; upload 3s, download 1s, rsync 3s |
| #527 | 51127979984 | 3m42s | smoke 21s (24 passed in 20.6s, 3 workers) |
| #528 | 51130621631 | 3m16s | log: `🖼️ Kept the image cache (224K)` |

- `/api/health` 200 after each deploy.
- **#528 is not proven yet.** On the first requests after its deploy, all 5 homepage `/_next/image` URLs returned
  `x-nextjs-cache: MISS`, then HIT on the second request. That fits: the release before had been up only ~10 min,
  and that deploy still wiped the cache, so 224K was all there was to keep. The real test is the **first deploy
  after #528**: the same 5 URLs (from the homepage HTML, GET only) should be HIT on their first request.

---

## ✅ #525: image optimisation cache kept across releases (2026-12-22)

- `vps-release.sh` copies `.next/cache/images` from the running build into `.next.incoming` before the swap, so the
  cache is in place when PM2 starts the new build. It **copies, not moves**, so `.next.backup` stays whole and the
  rollback path is unchanged. A cache shipped in the artifact is replaced by the server's own. A failed copy removes
  any partial copy and warns (`Could not keep the image cache`); it never fails the deploy.
- Disk: `images.maximumDiskCacheSize` caps the cache at 256 MB, so the copy costs at most that until
  `.next.backup` is removed at the end of the deploy.
- Tests: 6 new cases in `tests/unit/deploy-vps-release.test.ts` (the stub pm2 records whether the cache exists at
  `pm2 start`); 4 failed before the change (the rollback and no-cache cases already passed, as guards); 30/30
  pass, shellcheck clean.
- **Verify after the first deploy**: the log shows `🖼️ Kept the image cache (<size>)`; early `/_next/image`
  requests after the release return `x-nextjs-cache: HIT`.

## ✅ #524: production smoke tests without fixed sleeps (2026-12-22)

- **Verified in production** (PR #527 merged as `5fad83a`, deploy run 51127979984, 3m42s): 24 passed in 20.6s
  on 3 workers; smoke step 90s → 21s, production-validation job 75s; `/api/health` 200.
- The five `waitForTimeout` calls (3–5s after `networkidle`) are now one helper, `openAndWaitForAnalytics`: it waits
  for the analytics `<script>` tag to be attached and for the `script.js` response (15s cap). The CSP-violation test
  now also requires a `script.js` response. The deploy step runs with `--workers=3`. GET requests only, as before.
- Test `tests/unit/deploy-production-smoke.test.ts`: 3/5 failed before the change; all 46 `deploy-*` tests pass.
- **Measured locally against production**: 24 tests in 14.5s, against 1.2m for master's spec on 1 worker. The CI gain
  (smoke step was 84–92s) shows on the first master deploy after merge.
- Follow-up found: the smoke step sets no `E2E_BASE_URL`, so `playwright.config.ts` starts `npm run dev` in CI
  before tests that only hit absolute production URLs. In run 51127979984 the tests start ~6s into the step, so
  that is the most it can save.

## ✅ #523: build artifact leaves out .next/cache (2026-12-22)

- **Verified in production** (PR #526 merged as `98f2588`, deploy run 51125308495, 4m19s): artifact 6.3 MiB;
  upload 13s → 3s, download 5s → 1s, rsync 8s → 3s; smoke 90s (unchanged, #527 targets it); `/api/health` 200.
- **Measured** (deploy run 50805849816, 4m42s): build 83s → deploy 20s → site live at ~1m50s; then
  production-validation 145–160s (smoke tests 84–92s, about 40s of them fixed `waitForTimeout` sleeps on 1 worker).
- **Artifact**: downloaded `build-files`: 745 MB unpacked, 721 MB of it `.next/cache/webpack`, which `next start`
  never reads. The upload step now has `path: .next/`, `!.next/cache/**`, `!.next/trace`; the README of the pinned
  upload-artifact says exclusions don't change the root, so the deploy layout is unchanged.
- Test `tests/unit/deploy-build-artifact.test.ts`: 3/5 fail without the change; all 46 `deploy-*` tests pass.
- **Only runs on master**: after merge, check the artifact is ~25 MB, the deploy and smoke tests pass, and
  `/api/health` returns 200; on the VPS `du -sh /var/www/idaromme.dk/.next*`.
- Nightly audit: the 12-22 ~00:30 UTC run (the first with #520) opened no issue or PR. That fits no findings but
  also a refused run (exit 96); its escape-probe output is on the audit host and was not seen this session.

## ⏸ Not done this session

- **12-22 nightly audit run not reviewed**: its output is on the audit host, which this session cannot reach.

## ✅ PM2 log rotation (2026-12-21)

- **Gap**: PM2 writes `/home/deploy/.pm2/logs/*.log` and `pm2.log` without limit, and nothing rotated them, so a
  flood of logged requests (e.g. `/_next/image` failures, DS-18) could fill the disk.
- **Fix (vps-infra, nodejs role)**: `/etc/logrotate.d/pm2-deploy`: daily, early rotation past 10 MB at the daily
  run, 14 kept, compressed (`delaycompress`), `copytruncate` (PM2 keeps the files open), `su deploy deploy` so a
  symlink planted by the deploy user cannot make root truncate or chown another file. Ansible checks the file with
  `logrotate -d` before installing it; `apt` ensures logrotate is present. System logrotate, not the
  `pm2-logrotate` module: no extra PM2 process on the 2 GB box and nothing unpinned fetched from npm.
- **Tested locally**: the config rotated an 11 MB log on the first pass, left small logs alone, emptied the live
  file; `logrotate -d` exits 1 on a bad directive or unknown `su` user. The task renders and is idempotent
  (second run `changed=0`); the nodejs role passes `--syntax-check`.
- **This repo**: `ecosystem.config.js` notes the rotation; the deploy test now also requires `log_file` to stay
  unset (a custom path would escape the glob; checked red with one set). Triage DS-18 updated.
- **DS-18 closed (2026-12-28)**: vps-infra #12 is merged and live (Ansible reports no changes). On the VPS all three PM2 logs were
  rotated at 00:16 UTC on 2026-12-28, `logrotate -d` shows no errors and `logrotate.timer` is active.

## ✅ Security headers verified after vps-infra #11 (2026-12-21)

- **Why #11 seemed to do nothing**: Doctor Hubert's vps-infra checkout was on master (`b07457d`), so every run
  deployed the old templates; the snippet and site files on the VPS were dated Nov 10 and
  `idaromme-security-headers.conf` did not exist. `nginx -T` showed no conflicting `server_name`. Running
  `site.yml --tags nginx` from the PR branch: `changed=3`, `failed=0`.
- **Verified on production**: `/`, `/contact`, `/api/health`, `/robots.txt`, a 404, `/favicon.ico`,
  `/manifest.json`, `/_next/static/…css`, `/_next/image` each send `X-Frame-Options: DENY` and
  `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload` once, nosniff and Referrer-Policy
  once. analytics.idaromme.dk and rantil.xyz keep the shared snippet (`SAMEORIGIN`, bare HSTS) as intended.
- **Left as is**: `/fonts/` 308 (Next's trailing-slash redirect) carries HSTS only, no XFO (nothing to frame);
  nginx static files send two `Cache-Control` headers (`expires` + `add_header`), pre-existing and harmless.
- **vps-infra #11 merged** (`2f58a96`, squash; tree identical to the deployed branch). It also tags every role in
  `site.yml`, so `--tags <role>` works from master. Doctor Hubert: `git pull` the vps-infra checkout.
- **#520 deployed** (`981b30a`, run 50755501163 green, healthy); #519 closed. No open PRs before this one.

## ✅ #520: sandbox hides host unix sockets (2026-12-21)

- Opened by the nightly audit (draft). A read-only remount does not block `connect()` on a socket inode, so the
  sandbox now mounts empty read-only tmpfs over `/run`, `/var`, `/root`, `/mnt`, `/media`, `/srv` (skipping a
  directory that holds the workdir) and exits 96 if any socket outside `/proc`, `/sys`, scratch is still visible.
- **Changed in review**: the PR listed `/var/run`, `/var/tmp`, `/var/lib` only. Run for real here
  (`unshare --user --map-root-user --mount`), `/var/snap/lxd/common/lxd-user/unix.socket` stayed visible, so on
  any snapd host every sandbox run would be refused (fail-closed, but unusable). `/var` is now masked whole, with
  `/var/run|tmp|lib|snap` still listed for a workdir under `/var` (checked: no socket visible either way). Jest
  runs normally with `/run` and `/var` masked. README also lists the IPC namespace from #508.
- Tests: original 4 fail against master's script; the new `/var` assertion fails against the PR's first version;
  all 26 audit-script tests pass. Could not run `run-sandboxed.sh` itself here (needs root + cgroup v1).
- #510 merged (`f267507`, deploy run 50751711081 green, healthy), #509 closed.
- vps-infra #11: role tags added to `site.yml` (untagged roles made `--tags nginx` run nothing); applied and
  merged later the same day (see above).

## ✅ #510: sandbox fails closed on cgroup setup (2026-12-20)

- `run-sandboxed.sh` runs with `set -uo pipefail` (no `-e`), so a failed cgroup `mkdir`, limit write or
  `cgroup.procs` join was ignored and target code ran without the 3 GiB / 512-process caps. Each required step now
  ends in `|| cg_fail`, which leaves and removes the partial cgroup and exits 96 before `unshare`; memsw stays
  optional. Header comment now lists the IPC namespace from #508.
- #510 was based on #508's branch; retargeted to master before #508 merged, then master merged in. Diff: the
  script and `tests/unit/scripts/security-audit-sandbox-cgroup.test.ts` (stubs `findmnt`, `mkdir`, `unshare`;
  2/2 fail against the old script, pass with the fix). All 22 audit-script tests pass on the merged branch.
- PR body: attribution footer removed, base-branch note updated.

## ✅ Next server on loopback only (2026-12-20)

- `ecosystem.config.js`: `args: 'start -H 127.0.0.1'`. nginx proxies to `127.0.0.1:3001` and vps-infra's ufw role
  already blocks 3001 (why the outside probe failed); the bind keeps it closed if the firewall changes. Nothing else
  connects to 3001 (deploy validation uses the public URL). `vps-release.sh` recreates the PM2 process from
  `ecosystem.config.js` each deploy, so the first deploy after merge applies it: check `/api/health` after it.
- Test first: `tests/unit/deploy-vps-release.test.ts` (2 failed, then 24/24). Local build started with the same
  args listened on `127.0.0.1:3111` only; the LAN address got no connection.
- #508 merged (`1ebf714`), #507 closed; marking it ready **before** the last push avoided the cancelled runs.
  #510 was retargeted to master (REST `PATCH pulls/510 base=master`) before #508's branch was deleted.
- **vps-infra #11 is not live**: Doctor Hubert ran Ansible, but #11 is still unmerged and production headers are
  unchanged (`/` still has `DENY|SAMEORIGIN` and two HSTS; static files only nginx's `SAMEORIGIN` + bare HSTS).
  Needs a run from the PR branch or after merging #11, then re-check.

## ✅ #508: audit sandbox IPC namespace (2026-12-20)

- `run-sandboxed.sh` adds `--ipc` to `unshare`, so SysV queues and shared memory made by target code die with the
  sandbox instead of persisting for later `nobody` runs. `escape-probe.sh` prints the sandbox's IPC namespace.
- Branch was based on #506's pre-squash head; with master merged in the diff is only those 2 scripts and
  `tests/unit/scripts/security-audit-sandbox-ipc.test.ts` (2/2 fail against master's scripts, pass with the fix).
- Checked unprivileged here: `unshare --user --map-root-user --ipc` gives `ipc:[4026532334]` vs host
  `ipc:[4026531839]`; a queue made with `ipcmk -Q` inside does not show in the host's `ipcs -q`.
- PR body: attribution footer removed. Marked ready **before** the final push this time: pushing and then marking
  ready within seconds made E2E/Performance Budget cancel each other on #512 and #505, and PR Validation (no
  `ready_for_review` trigger) skipped the handoff check until the description was edited.
- #505 merged (`b923e77`), #504 closed.

## ✅ #505: audit sandbox prompt (2026-12-20)

- Draft from 2026-12-06. The SANDBOX block in `scripts/security-audit/build-prompts.py` told root-running agents
  to have target code write `--outputFile /tmp/<name>.json` into scratch and read it from the host path; target
  code could plant a symlink there. Agents now read results from stdout/stderr, never open target-written scratch
  entries from the host, keep files only via `promotion_requests` (no-follow `promote.py`), and put PoCs in a
  fresh scratch subdirectory. No other prompt or skill doc still says to read output files from scratch.
- Master merged into the branch (no force-push). `tests/unit/scripts/security-audit-sandbox-prompt.test.ts`:
  2 of 3 fail against master's `build-prompts.py`, 3/3 pass with the fix. Full Jest 1574 passed / 16 skipped.
- PR body's tool-attribution footer removed (it failed "Check PR Body for AI Attribution").
- This is a prompt-level mitigation: it relies on agents following the instruction. #508 (IPC namespace) and
  #510 (fail closed on cgroup setup) harden the sandbox itself.
- #517 deployed (`fbb2a0b`, run 50666792549 green, healthy).

## ✅ Host checks and nginx headers (2026-12-20)

- **#516 deployed** (`57a0abf`, run 50622246426 green): `/api/health` healthy, `/` 200, missing page 404;
  **0 open Dependabot alerts**.
- **V-10 → Info**: nginx's default 1 MB `client_max_body_size` applies (vps-infra sets none). POSTs to the
  GET-only `/api/health`: 0.9 MB → 405 from Next, 1.1 MB → 413 from nginx, with `Content-Length` and chunked.
- **DS-03 / DS-19 not exposed**: `70.34.205.18:3001` refuses from outside. `ss -lntp` on the host would say
  whether that is the bind address or the firewall; `-H 127.0.0.1` in `ecosystem.config.js` is still a free extra.
- **No nginx `limit_req`** anywhere in vps-infra (rate limits are the app's only).
- **Duplicate headers**: `idaromme.dk.j2` included the shared `security-headers.conf` at server level, so proxied
  responses got nginx's `SAMEORIGIN` + bare HSTS on top of the app's `DENY` + full HSTS; nginx-served static files
  got only nginx's weaker values; `/_next/image` and `/fonts/` get HSTS **only** from nginx (the app's proxy skips
  them). **vps-infra #11**: idaromme-only snippet with the app's values for static locations, nothing at server
  level, and `location /` hides the app's HSTS and sends one full HSTS itself. rantil.xyz and analytics untouched.
  Not run through `nginx -t` here (no nginx locally); the role validates before reloading.
- **vps-infra access**: global git config rewrites `https://github.com/` to SSH and the only SSH key is the
  textile deploy key. Clone/push with `GIT_CONFIG_GLOBAL=/dev/null git -c credential.helper='!/usr/bin/gh auth
  git-credential' ...` and set `user.name`/`user.email` in the clone (maxrantil / the repo's usual address).
- Triage doc updated: V-10 Info, DS-03/DS-19 closed, host-check table, suggested order item 4 done.

## ✅ Dependabot alerts: css-what, glob, minimatch (2026-12-20)

- **In-range updates**: `glob` devDependency 14.0.6 → 14.0.9 and its minimatch 11.0.8 → 11.0.19 (#296);
  typescript-eslint 8.72.2 → 8.76.0, whose typescript-estree moved to minimatch 11.
- **Overrides in `package.json`** (no patched release exists on the lines these packages pin):
  `jest-config`, `jest-runtime`, `@jest/reporters` → glob ^14.0.9 (was 13.0.7; Jest 30.5.2 latest still wants
  ^13); `test-exclude` → glob ^14.0.9 and minimatch ^11.0.19 (was glob 10.5.0, minimatch 9.0.9/10.2.6);
  `@oclif/core` (Sanity CLI) → minimatch ^11.0.19 (oclif 4 latest still wants ^10); `css-select` →
  css-what ^8.1.0 (was 6.2.2, via deprecated `critters`, which Next 16.4.6 still loads for `optimizeCss`).
  npm kept the old nested copies until their lockfile entries were removed; a clean `npm ci` reproduces the tree.
- **css-what 8 is ESM-only** and css-select 5 `require()`s it: fine on Node 24 (`require(esm)`; production, CI
  and the build all run 24). Jest's loader needs it transformed, so `css-what` joined `ESM_PACKAGES` in
  `jest.config.ts`. `tests/unit/critters-css-pruning.test.ts` checks critters keeps exactly the matching rules
  across 13 selector kinds; its output was byte-identical under css-what 6.2.2 (master) and 8.1.0.
  **If the deploy Node ever drops below 20.19/22.12, this override breaks `next build`.**
- **Verified**: `npm audit` 0 vulnerabilities (was 20 moderate in prod deps); Jest 1571 passed / 16 skipped;
  lint 0 errors; `next build` OK, 404/500 pages have inlined CSS; `npx sanity --version`/`help` work.
- **Remove the overrides** when Jest moves to glob 14+, oclif 4 to minimatch 11, or Next drops critters.

## ✅ #506 deployed, #512 unblocked (2026-12-20)

- **#515** (previous handoff) merged as `597f5c3`; deploy run 50603533843 green, healthy.
- **#506** setup-node v7.1.0 → v7.2.0 (`a5f36e7`). SHA `8fccf15` checked against the v7.2.0 tag; release notes
  have no breaking changes. Deploy run 50609201394 green on every job and healthy; the log shows the new SHA with
  Node 24.24.0 from the runner cache.
- **#512** had failed "Run Jest Unit Tests" on 2026-12-18 at the *Audit production dependencies* step (the
  expired picomatch exception), not in Jest. Master merged into the branch (a rebase needed a force-push, which
  was not allowed); diff against master is still 7 `node-version` lines, 22 → 24, with no conflict against #506.
  CI on `685d676`: Jest, Lighthouse (24), performance budget, bundle size all green. Local Node is 24.24.0.

## ✅ Dependabot #503 and #502 (2026-12-20)

- **#514 deployed**: Production Deployment run 50599764363 (`6e3f614`), every job green including the audit step;
  `/api/health` healthy, `/` 200. #513 closed with a pointer to #514, its branch deleted.
- **#503** cross-spawn 7.0.6 → 7.1.2 (`f179f95`, run 50600556072 green, healthy). Dev dependency only (eslint,
  jest's execa); all 7.1.x fixes and behaviour changes are Windows-only. Checked locally in a worktree: lint 0 errors
  (26 warnings), Jest 1488 passed / 16 skipped.
- **#502** terser 5.51.2 → 5.51.4 (`41a9309`, run 50601582933 green, healthy). terser reaches production deps only
  via `@sanity/cli` → vite, used only by a manual `sanity build`/`sanity dev`; nothing in CI or the deploy runs it.
  Rebased by Dependabot after #503 so CI ran on the combination; the merged commit changes only terser.
- **Lockfile note**: both PRs also dropped stale `esbuild`, `esbuild-register` and `@esbuild/*` entries (optional
  peers, never installed, not referenced). The merged lockfile already lacks them.

## ✅ Audit gate fix (PR #514, 2026-12-20)

- `.github/audit-exceptions.json` is now `[]`. The GHSA-fc5q-39xc-vjpf entry expired on 2026-12-15, and
  `npm audit --omit=dev` no longer reports picomatch at all, though `picomatch@4.0.7` is still installed (via
  `@sanity/cli`). It looks like the advisory data was revised, not that picomatch shipped a fix.
- `node scripts/audit-gate.js` → ✅ (critical 0, high 0, moderate 20); `npx jest scripts` 15/15.
- The first CI run of #514 failed only "Verify Session Handoff" (the PR must touch `SESSION_HANDOVER.md`), so the
  handoff commit from #513 was cherry-picked in and this section was added. Close #513 once #514 is merged.

## ✅ Production verification (2026-12-20, earlier the same day)

- **Merge state checked**: #496 (`2d3f6cc`, 11:09Z), #497 (`dcd76e7`, 11:23Z) and #499 (`bc27c7c`, 11:34Z) were
  already merged on 2026-12-05, in order. The previous handoff (2026-11-26 prompt) was stale.
- **Production Deployment green for all three**: runs 47512972777 (`2d3f6cc`), 47514268033 (`dcd76e7`),
  47515184747 (`bc27c7c`); every job including production-validation passed.
- **Deploy log (run 47515184747)**: `EXPECTED_SHA='bc27c7c4…'`, then `HEAD is now at bc27c7c`, so the #493
  exact-SHA reset works.
- **Production checks (GET/HEAD only)**: `/api/health` 200 `{"status":"healthy"}`; `/sitemap.xml` 200
  `application/xml`, 8 URLs; project page 200, its 4 `/_next/image` Sanity images 200 `image/jpeg`;
  `/api/projects/<slug>` 200; a repeated missing slug answers 404 in 0.22–0.39 s (page and API), below
  `/api/health` (0.57 s) from here.
- **`/studio/x.png` has no CSP on production, but the app isn't the cause**: any path ending in `.png` gets a
  plain nginx 404 (`content-type: text/html`, no Next headers), so it never reaches Next. `/studio` and unknown
  extensionless paths do get the CSP. #495's risk (Studio rendered without CSP) is closed; the proxy matcher fix is
  in place for when nginx does pass such paths through. Find the nginx image `location` in vps-infra.
- **Seen in passing (nginx, pre-existing)**: responses carry `X-Frame-Options` twice (`DENY` from the app,
  `SAMEORIGIN` from nginx) and HSTS twice (the app's with `preload`, nginx's bare `max-age`). Drop nginx's copies.
- **Audit gate fails on master now**: `node scripts/audit-gate.js` → `exception expired on 2026-12-15:
  GHSA-fc5q-39xc-vjpf`, while `npm audit --omit=dev` reports high 0 (20 moderate). The picomatch advisory no
  longer shows, so removing the expired entry from `.github/audit-exceptions.json` should be enough. **The next
  push to master will fail the deploy's audit step until this is done.**
- **Open Dependabot alerts**: cross-spawn critical/high (#290, #293, #294; PR #503, dev dependency), css-what,
  glob, minimatch, terser moderate/low (PR #502 for terser).

## Earlier: audit fixes #488–#495 (PR #497) and V-9 (#498/#499), 2026-11-21

- **#497: eight issues, one commit each, every fix test-first** (precedent #483; one PR avoids
  `SESSION_HANDOVER.md` conflicts between parallel PRs):
  - **#490** `/api/contact` requires the exact media type `application/json` (as `csp-report` does);
    `text/plain; application/json` → 415.
  - **#491** `images.remotePatterns` pinned to `/images/<NEXT_PUBLIC_SANITY_PROJECT_ID>/<dataset>/**`; no project
    ID → no remote images. `next start` reads the VPS `.env.local`, so the pattern holds at runtime too.
  - **#492** sitemap URL-encodes slugs (Next writes `<loc>` unescaped); new `src/lib/slug.ts` shared by the
    projects API and a Studio validation rule on `textileDesign.slug` (relative import: the Sanity CLI has no `@/`).
  - **#495** proxy matcher lists skipped assets by path (`_next/static/`, `_next/image`, `favicon.ico`, `images/`,
    `fonts/`, app icons) instead of by extension. `tests/unit/middleware/matcher.test.ts` runs it through Next's
    `getMiddlewareMatchers`.
  - **#489** `checkRateLimit(..., { pinned: true })` keeps a counter in `pinnedRateLimitStore`, never evicted;
    the contact global cap uses it.
  - **#494** `vps-release.sh` moves `node_modules` to `node_modules.previous` before `npm ci`, restores it when
    npm ci or the PM2 start fails, deletes it after a good start (needs disk for two trees briefly). The pm2
    stub now refuses `start idaromme-website` without `node_modules/next/dist/bin/next`.
  - **#493** the deploy resets the VPS to `github.sha`, checks `HEAD`, and stops before writing `.env.local` if
    fetch, commit lookup or reset fails.
  - **#488** each client may send `CONTACT_PER_CLIENT_HOURLY_LIMIT` = 3 messages an hour (counted only for
    messages that would be sent, before the global cap); `clientRateLimitKey` in `src/lib/clientIp.ts` groups
    IPv6 by /64 and maps `::ffff:a.b.c.d` to the IPv4. Doctor Hubert first chose proof-of-work, then the
    per-client cap after I showed PoW costs an attacker under a second for 30 messages. The old per-minute tests
    now use unsent (400) requests. Multi-IP attackers can still drain the global 30/h; Turnstile is the next step
    if that ever happens.
- **#498 (V-9)** `src/sanity/dataFetcher.ts`: a successful `null` answer is cached for `NEGATIVE_CACHE_TTL_MS`
  (60 s; failures still uncached); `QueryCache` holds at most `QUERY_CACHE_MAX_ENTRIES` (1,000; expired first,
  then oldest insertion); identical concurrent fetches share one in-flight request. First test suite for the
  file: `src/sanity/__tests__/dataFetcher.test.ts` (11). Local build: missing slug 250 ms first, 6–8 ms after;
  50 concurrent requests for one missing slug 0.25 s; real project 200.
- **Verified**: Jest 1543 passed / 16 skipped (110 suites); lint 0 errors; local build on :3111: `/studio/x.png`
  now has a CSP, `text/plain; application/json` → 415, own Sanity image 200, foreign project 400, sitemap renders;
  Playwright Desktop Chrome: production-smoke, project-browsing, optimized-image-a11y, contact-form and
  alignment-and-contact, 42 passed / 5 skipped.
- **Seen in passing**: production sends HSTS twice (`...; preload, max-age=31536000`), presumably nginx and the
  proxy both set it. Harmless; drop one.
- **Triaged three model audits** of `62272db` (DeepSeek V4.1 Flash, GLM-5.3, Kimi K3.1 Pro; ~60 findings) in
  `docs/guides/SECURITY-AUDIT-TRIAGE-2026-11-21.md`. Every claim re-checked against source and installed Next 16.4.6.
  **No High/Critical survives**: 1 Medium, 9 Low, rest discarded with reasons.
- **Claims disproved**: GLM's quality-axis multiplication (Next 16 default `qualities: [75]`); GLM's 300 MB bodies
  (Next caps proxied bodies at 10 MB, `proxyClientMaxBodySize`); DeepSeek's "Next escapes sitemap XML" (it doesn't,
  `resolve-route-data.js:112`); DeepSeek's "PM2 gives up after 10 OOMs" (`min_uptime: 10s`); Kimi's deploy "gate
  bypass" High (master writers already deploy; kept as a Low reliability bug).
- **Old launch-prep doc credentials** (`docs/implementation/PUBLIC-LAUNCH-PREPARATION-2025-11-02.md`, gitignored,
  never committed): its Resend key differs from the current `.env.local` (hash compare), so likely rotated.
  Sanity/Cloudinary revocation not verified.
- **Issues opened**: #488 V-1 Medium (one IP exhausts the 30/h global contact cap in ~6 min, form locked for
  everyone), #489 V-2 rate-limit eviction resets the global counter, #490 V-3 `text/plain; application/json`
  passes the content-type check, #491 V-4 image optimizer accepts any Sanity project, #492 V-5 sitemap slug
  not encoded, #493 V-6 deploy resets to `origin/master` not `github.sha`, #494 V-7 failed `npm ci` leaves no
  `node_modules`, #495 V-8 proxy matcher skips CSP on `/studio/x.png`. V-9 (no negative cache on missing slugs)
  and V-10 (body read before size check) have no issue yet.
- **#487 deployed**: Production Deployment run 44143304443 for `62272db` succeeded (first runs of
  download-artifact v8 and ssh-action v1.2.5). #486 (weekly audit gate failing, 2026-11-17) predates the
  exception and can likely be closed after re-running the scan.

### Earlier sessions

- **#485 and #464 merged** by Doctor Hubert. Dependabot never acted on `@dependabot recreate`, but #464 still
  covered all `uses:` lines on master and merged cleanly. Release notes checked against our workflows: no
  `require('@actions/github')`/`getOctokit` redeclaration in github-script steps, no `pull_request_target` or
  `workflow_run` triggers (checkout v6+), no `packageManager` field (setup-node v5+ auto-cache), GitHub-hosted
  runners only (node24 actions need runner >= 2.327.1).
- **Both deploys failed** (runs 44136530750 for #485, 44136548548 for #464) at "Audit production dependencies":
  new high advisory **GHSA-fc5q-39xc-vjpf** (picomatch ReDoS, `<= 4.0.7`, no patched release). npm reports 23
  high, all from this one advisory. In production deps picomatch comes only via `@sanity/cli`. Production stayed
  on `654aaa5` and healthy. In run 44136548548 upload-artifact v7 worked; **download-artifact v8 and
  ssh-action v1.2.5 have not run yet**.
- **#487 (this PR)**: dated exception in `.github/audit-exceptions.json` (expires **2026-12-15**), approved by
  Doctor Hubert. `node scripts/audit-gate.js` passes locally (1 excepted, 0 blocking).
- **#484 deployed** (run 44044235230, `654aaa5`): `/privacy` 200 with `#english` and `#dansk` (`lang="da"`);
  `/contact` links to it. Deploy on VPS 3 s; live ~3 min 21 s after the workflow started.
- **Dependabot #464** (github-actions group, 37 `uses:` lines) is SHA-pinned already but was built on an old
  master; `@dependabot recreate` was posted 2026-11-17. The bumps are **majors**: checkout v7.0.1, setup-node
  v7.1.0, upload-artifact v7.0.2, download-artifact v8.0.2, github-script v9.0.0, codecov-action v7.1.1,
  appleboy/ssh-action v1.2.5. Review the release notes (artifact v7/v8 must interoperate; ssh-action runs the
  production deploy) and watch the first production deploy after merging.
- **#482 (this PR)**: `/privacy` (`src/app/privacy/page.tsx`), English then Danish (`lang="da"` section, anchors
  `#english`/`#dansk`). Doctor Hubert's decisions (2026-11-17): controller Ida Romme; contact emails kept until
  the conversation is finished; English and Danish; a `/privacy` page. No cookies: checked live, the site sends
  no `Set-Cookie` and Umami's script only reads `localStorage["umami.disabled"]`. The email address is not printed
  (it stays behind "Show email"); requests go through the contact page. Linked under the contact form. New
  `.nordic-link-inline` (always underlined) in `src/styles/utilities/nordic-buttons.css`; `.nordic-link` only
  underlines on hover. 9 page tests + 1 contact-page test; checked at 1280 and 390 px (no overflow).
  **Not verified from the repo**: Nginx log retention ("kept only as long as that requires") and that the VPS is
  in Stockholm (hostname `vps-sto-1`). A Danish native speaker should read the Danish text once.
- **#483 deployed** (run 43922686727): `/api/health` → `{"status":"healthy"}`; CSP report with `text/plain` → 415;
  no Google Analytics hints on `/` or in the CSP.
- **This PR, three commits, one per finding**:
  - **SEC-06** (#479): `/api/csp-report` returns 415 unless the media type is `application/csp-report`,
    `application/reports+json` or `application/json`; logged document/blocked/source URIs lose `?query` and
    `#fragment` (CSP keywords such as `inline` stay). The live CSP has no `report-uri` (`CSP_REPORT_URI` unset), so
    no browser posts reports today. 4 new tests in `tests/api/csp-report.test.ts`.
  - **SEC-13** (#480): `/api/health` answers only `{"status":"healthy"}` (200) or `{"status":"unhealthy"}` (503) from
    the cached Sanity check. Version, environment, uptime, response time and the security/SSE "statuses" (they
    only reported env vars) are gone. Nothing in the repo read them.
  - **SEC-15 part 1** (#481): removed `<link rel="preconnect" href="https://www.google-analytics.com">` and the
    `googletagmanager` dns-prefetch from `src/app/layout.tsx` (live on every page: each visitor's browser
    connected to Google though the site has no Google Analytics) and the two Google Analytics hosts from the CSP.
    `*.googleusercontent.com` stays (Studio editor avatars). `tests/unit/no-unused-third-parties.test.ts`.
- **SEC-15 part 2** (#482): the privacy notice needs Doctor Hubert's decisions (controller and contact, email
  retention, Umami cookie/IP settings, language, placement); the issue lists the facts from the code.
- **#478 deployed** (run 43919729313): honeypot live on `/contact`; a filled one gets the success body, no email.
  First CI run failed: the design E2E test reads the form's first input/label, and the honeypot was first; it is
  now last in the form. Local E2E needed `npx playwright install chromium` after `npm ci` moved Playwright to 1.65.1.
- **Audit status on master** (docs/guides/SECURITY-AUDIT-2026-11-15.md): fixed SEC-01–04, 07–12, SEC-05 with this
  PR; **SEC-14 was already fixed** (control characters stripped from the subject, `tests/api/contact.test.ts`
  "should strip control characters"). Remaining: SEC-06 (partly done), SEC-13, SEC-15. Doctor Hubert asked to work
  through them one by one without waiting for input (2026-11-16).
- **SEC-05 (this PR)**: hidden `website` honeypot in both contact-form layouts
  (`src/components/shared/Forms/HoneypotField.tsx`, name in `src/lib/honeypot.ts`; off-screen, `aria-hidden`,
  `tabIndex=-1`, `autocomplete=off`), placed **last** in the form: the design E2E test reads the form's first
  input and label. The hook sends it only when filled; the API answers a filled one with the
  normal success body, sends nothing and does not count it against the global cap. The Resend send is raced
  against `RESEND_TIMEOUT_MS` (10 s, in `src/lib/rateLimit.ts`: route files may only export handlers). Tests: 4 in
  `tests/api/contact.test.ts`, 4 in `AdaptiveContactForm.test.tsx`; 275/275 across the contact-form suites;
  local build checked (markup present, honeypot POST → success, no email).
- **SEC-05 proxy trust verified live**: 25 POSTs of `{}` to `/api/csp-report` (same `getClientIp`, 20/min), each
  with a different forged `X-Forwarded-For`/`X-Real-IP`, gave 20× 204 then 429: Nginx appends the real address.
- **#476 deployed** (run 43913955413): `/` is `private, no-cache, no-store`; 19 nonced scripts, none missing.
  production-validation **2 min 31 s** (npm cache restored: `npm ci` 22 s; image pull 36 s; smoke tests 85 s).
- **SEC-10 (this PR)**: the catch-all Cache-Control was already gone, but production served `/` with
  `public, max-age=31536000, immutable`. Cause: the icon rule `source: '/(favicon|apple-touch-icon|icon)*'` in
  `next.config.ts`; with Next's matcher `(…)*` is zero-or-more, so it matched `/` and `/favicon` and none of the
  icon files. It now names the files (`favicon.ico`, `apple-touch-icon.(png|webp)`, `icon-NxN.(png|webp)`).
  `tests/unit/next-config-cache-headers.test.ts` runs every Cache-Control rule through Next's `getPathMatch`:
  none may match a page, API route, `sw.js` or `manifest.json`; each icon file in `public/` must match once.
  Checked on a local production build: `/` is `private, no-cache, no-store`, icons `public, max-age=31536000, immutable`.
- **SEC-11 (this PR)**: production already had a fresh nonce per request on all 19 nonced scripts, so it worked,
  but `src/proxy.ts` set `x-nonce` only on the response while `layout.tsx` reads `headers()` (the request). The
  proxy now forwards `x-nonce` and `Content-Security-Policy` with `NextResponse.next({ request: { headers } })`
  (CSP building moved to `buildContentSecurityPolicy`). `tests/unit/middleware/csp-nonce-forwarding.test.ts` runs
  the real proxy with real `next/server` classes. The older proxy suites' request mocks are now real `Headers`.
  The home page's 2 project JSON-LD blocks have no nonce: they are data blocks, which CSP does not govern.
- **Not in the repo**: `/favicon.ico`, `/apple-touch-icon.png` and `/manifest.json` also get
  `max-age=31536000` + `public, immutable` from a second source on the VPS (likely Nginx `expires`). For
  `manifest.json` that means changes reach browsers only after a year; check the Nginx site config.
- **#474 deployed** (run 43906909396, `c78516d`): production-validation in the Playwright container passed.
  "Initialize containers" (image pull) 21 s vs 25–69 s for the old install; smoke tests 79 s; total 3 min 13 s,
  because `npm ci` took 74 s: `npm cache is not found` (the cache path is `/root/.npm` in the container, a
  different Actions cache). That run saved the new cache; the next deploy should restore it (~2 min 15 s total).
- **#473 (this PR)**: production-validation runs in `mcr.microsoft.com/playwright:v1.65.1-noble` (pinned by digest,
  `--ipc=host`, `HOME=/root` for Firefox as root); the "Install Playwright" step is gone. Reason: that step took
  25 s, 49 s, 69 s on runs 43883724418, 43888666218, 43892053247; browser downloads stayed ~10 s, apt system
  packages went ~16.5 s → ~38 s → ~57 s (Ubuntu mirror at 4 MB/s vs 13–18 MB/s). The image is ~1 GB compressed
  and ships Node 26, curl and git; setup-node still installs Node 24 for `npm ci`.
  `tests/unit/deploy-playwright-container.test.ts` (5) fails when the image tag differs from `@playwright/test` in
  package-lock.json (a Dependabot Playwright bump needs the tag and digest updated too; the test has the curl
  command for the digest). **Not yet run**: production-validation only runs on master, so the PR's CI cannot
  exercise it.
- **#470** (#471, `4f1649c`): production-validation's fixed `sleep 30` ("Wait for deployment to stabilize") is replaced by
  "Wait for production to answer": `curl --fail --max-time 10` on `https://idaromme.dk/` every 2 s, up to 30
  attempts, then `::error::` and exit 1. The deploy job only ends after PM2 has started the new build, and the
  poll runs after `npm ci` and the Playwright install (~45 s later), so it should answer on attempt 1 and save
  ~30 s per deploy. `tests/unit/deploy-production-readiness.test.ts` (6) runs the step with stub `curl`/`sleep`.
- **First deploy with the poll** (run 43888666218, `4f1649c`): all jobs green. "Wait for production to answer"
  took **1 s** ("answered on attempt 1"; the `sleep 30` step took 31 s). "Deploy on VPS" 4 s. production-validation
  was still **3 min 12 s** (2 min 44 s on run 43883724418) because the runner was slower on everything else:
  Install Playwright 49 s (was 25 s), setup + checkout + Node + `npm ci` 39 s (was 23 s), smoke tests 93 s (was 85 s).
- **#471 CI**: the first Lighthouse Performance Budget (mobile) run failed with `NO_NAVSTART` (Lighthouse could not
  record the trace; it says to run again) and cancelled desktop. A re-run of the whole run (attempt 2) passed both.
- **Playwright browser cache considered and dropped**: of the 25 s "Install Playwright" step (run 43883724418),
  ~16.5 s is apt system deps (`--with-deps`, not cacheable) and ~8 s browser downloads, about what an Actions
  cache restore of the same files costs.
- **#466 merged first** (`8bd0d79`), then **#468 rebased on it** and merged (`1344370`). Only
  `SESSION_HANDOVER.md` conflicted; `production-deploy.yml` keeps #466's `permissions: contents: read`.
  Lighthouse Performance CI does not run on PRs that only touch deploy files (path filter).
- **"Deploy on VPS" timings**: ~40 s before #468 (run 43861604493); **36 s** on the first deploy of
  `scripts/deploy/vps-release.sh` (run 43878817878, `npm ci` ran: no stamp yet); **3 s** on the second
  (run 43883724418, `ed70168`, `npm ci` skipped). All jobs green on all three.
- **VPS checked** (Doctor Hubert, after the first deploy): `pm2 describe idaromme-website` (as `deploy`) runs
  `node_modules/next/dist/bin/next start` with `--max-old-space-size=1024`, max memory restart 800M, fork mode,
  Node 24.22.2, ~55 MiB heap at idle. `free -m`: 1968 MB total, 1414 available; swap 374 of 5399 MB used.
  `pm2-deploy` is enabled in systemd. `/etc/hosts` now has the `vps-sto-1` hostname.

## 🎯 Current Project State

**Tests**: ✅ Jest 1484 passed / 16 skipped with #643
**Branch**: `ci/issue-643-browser-install-limit`, #643 and #624 open
**CI/CD**: ✅ production on `e70e53b`, pages and `/api/health` 200; the PR for #643 waits for Doctor Hubert's merge

### Agent Validation Status

The named validation agents are not available in this environment and were not run.

## 🚀 Next Session Priorities

1. Go on with the approved design plan (#624 above). Check that the next nightly audit reports `open files besides fds 0-2: none`.
   Then follow up on the photo review (#625 above).
   Doctor Hubert can check the server's memory and restart count with `pm2 describe idaromme-website` (see #616 above).
   All old branches (local and GitHub) and the `textile-sec08` worktree were deleted on 2026-12-27. The restore list and a bundle
   of the eight without a matching PR are in `.git/deleted-branches-2026-12-27.*` on the development machine.
   TypeScript 7 and ESLint 10 are still blocked, see #588.
2. Possible later tasks, none urgent:
   - Done 2026-12-30: the old keys are redacted in the gitignored launch documents.

**Old keys (DS-02), 2026-12-28**: Doctor Hubert deleted the exposed Resend key, found no Sanity token as old as the exposed one, and
disabled the Cloudinary key from 2025-11-02. The site does not use Cloudinary, and the deploy sets no Sanity token. Afterwards a test
message Doctor Hubert sent through the live contact form showed up in Resend, which is also the end-to-end check of resend 6 (#541).
The three old values were redacted in the gitignored launch documents on 2026-12-30.

**The "audit host" needs no manual updates**: the nightly audit is a cloud scheduled task that takes `scripts/security-audit/` from
`origin/master` on every run. The 2026-12-28 run had the #539, #577, #587 and #602 scripts and reported that every escape was refused.
Its log can be read with the scheduled-task tools.

## 📝 Startup Prompt for Next Session

Read CLAUDE.md to understand our workflow, then continue from Issue #645 (photograph on About, uploaded in the Studio) and the approved design plan in #624.

**Immediate priority**: merge and deploy the PR for #645, then publish Ida's photograph under "About page" in the Studio
**Context**: the page is unchanged until a photograph is published; "In one line" and the facts are still empty for all five projects
**Reference docs**: docs/implementation/PRD-project-pages-2026-12-30.md, SESSION_HANDOVER.md (sections #645, #635 and #624)
**Ready state**: the local Sanity token can only read; never POST to /api/contact on production

**Expected scope**: the About photograph live, then delete `feat/design-preview` and close #624

## 🔍 Security review prompt

Used on 2026-11-20/21 for DeepSeek, GLM and Kimi; results triaged in `docs/guides/SECURITY-AUDIT-TRIAGE-2026-11-21.md`.
The prompt text is in git history (`513a34e`).

### Possible follow-up

- One contact form styled per breakpoint would remove the swap altogether, so focus would never have to be moved. It
  means replacing `MobileContactForm`, `DesktopContactForm` and about 1,700 lines of their tests, so it was left out
  of #426. Same root cause as #397.

### Known behaviour, not changed

- Left/right arrow keys move focus to the new image only when the index did not change: the keydown effect's cleanup
  cancels the pending focus timer on every index change. Same on master.
- When two images share the end of the track, the "Next image" arrow hides at the first of them; the keyboard still
  steps to the last one.

### Carry-forward notes

- CI's Lighthouse runs Chrome with `--disable-web-security`, so a preload that fails on CORS in a normal browser
  succeeds there and its bytes are counted.
- `next start` processes from earlier sessions may still be listening on ports 3001, 3100 and 3101. After a rebuild
  they serve the old page HTML, so check the port before measuring (this session used 3111).
- A rebuild keeps `.next/cache/images`, but an image width that was never requested is generated on first request
  (1.3s to 1.5s here). Request each page once before measuring, or the first Lighthouse run is an outlier.
- The CI Lighthouse figures per run are in the bot's "Lighthouse Performance Report" comment on the PR. GitHub's
  storage host for artifacts and job logs timed out from this machine on 2026-11-14.
- `gh` here is 2.4.0: no `gh pr checks --watch`, no `gh run list --branch`. Use `gh api repos/.../actions/runs`.
- Pushing and marking a PR ready close together races: the push run passes the draft gate, then the "ready" run
  cancels it and itself skips as draft. Re-run the cancelled push run (`gh run rerun <id>`).
- Production Deploy runs on every push to master. Check it after a merge: a failed `test` job skips `deploy` silently
  (that is how #403–#453 went undeployed). Its test step passes its own `--testPathIgnorePatterns`, which replaces
  jest.config's list; a new ignore entry in jest.config must also go into `production-deploy.yml`.
- Local Jest runs with many suites can time out the contact-form suites (17–34 s each); they pass alone and in CI.
- The carousel's `sizes` in `DesktopImageCarousel.tsx` repeats the 200px and 280px from `.desktop-project-img` in
  `src/styles/desktop/project.css`; they must stay in step.
- CI workflows only run on PRs that target master. For a stacked PR: merge master into its branch, retarget it to master,
  then mark it ready. A retarget of an already-ready PR without a new push skips Jest and the Lighthouse audit.
- The session-handoff check fails a PR that does not change `SESSION_HANDOVER.md`.
- Italics for work titles are not used: only Inter 400 and 500 upright are loaded, so italics would be synthesised.
- The email address stays behind "Show email" (above the form, not plain text).
- Type tokens are defined in three places that must stay in step: `src/styles/base/typography.css`,
  `src/styles/critical/deferred.css` and `public/styles/critical/deferred.css`
- `src/styles/mobile/navigation.css` duplicates rules from `mobile/project.css` and loads after it
- A caption whose title ends in a question mark reads "...SALT?, 2022"
- On the phone project page the "Next" button ends 32px from the right edge, not at the gutter
- The live header is `src/components/Header` (the old desktop/mobile/adaptive header trees were removed in #545)
- Layout (desktop or phone) is chosen after hydration, so E2E tests should target `.mobile-*` / `.desktop-*`
  containers by viewport rather than `:visible`
- The contact form's state lives in `src/components/adaptive/Forms/index.tsx`; the desktop and mobile forms are views
  over it (`DesktopContactFormView`, `MobileContactFormView`). The two layouts are still separate elements, so the
  wrapper moves focus to the replacement field after a swap. Both layouts must keep the field ids `field-name`,
  `field-email`, `field-message`
- E2E tests that use the contact form should go through `ContactPage.goto()`, which waits for hydration and the
  layout swap. `#field-name` being visible does not mean the page is hydrated
- Both home galleries are always in the HTML. Their image URLs, sizes and layout media queries live in
  `src/utils/gallery-images.ts`; the page preloads (`src/components/server/GalleryImagePreloads.tsx`, used by `/` and
  `/projects`) and both gallery components read from it. The breakpoint there
  mirrors `src/components/adaptive/Gallery/index.module.css` (768px)
- Eager gallery images sit in a `<picture>` with an empty `<source>` for the hidden layout. Do not swap this for
  `loading="lazy"`: Lighthouse's `lcp-lazy-loaded` audit fails on a lazy LCP image
- Weights 400 and 500 of Inter are both served from `public/fonts/inter-400.woff2`, a variable font whose weight
  axis runs from 400 to 500 only (PR #437). Text set at 600 is the 500 face with synthetic bold, and 300 is the 400
  face, as before. A third weight needs a wider axis and a third `@font-face` rule
- To rebuild the font: `pip install fonttools brotli` in a venv, `fonttools varLib.instancer <file> wght=400:500`,
  then `pyftsubset <out> --unicodes='*' --layout-features='*' --flavor=woff2`
- A local production build with the real `.env.local` loads Umami, but `data-domains` keeps it from recording visits (#605)
- Measuring locally with the CI Lighthouse settings: build, `npx next start -p 3100`, then `lhci collect` (0.12.x) with a
  config that reuses `lighthouserc.js` without `startServerCommand`, and `CHROME_PATH` set to Playwright's Chromium
- Running E2E locally: start `npx next dev --webpack -p 3000` first; the Playwright config reuses it
- Desktop gallery scroll positions are defined twice and must stay in step: the snap rules in
  `src/styles/desktop/gallery.css` and `src/components/desktop/Gallery/scrollTargets.ts`
- The gallery margin (24px) repeats the header's desktop side padding (`1.5rem` in `src/components/Header/Header.css`)
- Both galleries are always in the page and share the `galleryFocusIndex` session key; only the visible one can take focus

## 📚 Key Reference Documents

- `docs/guides/SECURITY-AUDIT-TRIAGE-2026-11-21.md` (current security state; issues #488–#495) and the three model reports beside it
- Issue #395, issue #429, PRs #434 and #436 (merged), PRs #437 and #438 (draft), issue #397 (layout swap on project pages)
- `src/components/server/GalleryImagePreloads.tsx`, `src/utils/gallery-images.ts`, `src/app/page.tsx`, `src/app/projects/page.tsx`
- `public/fonts/inter-400.woff2`, `src/styles/critical/critical.css` (the two `@font-face` rules)
- `src/components/desktop/Project/DesktopImageCarousel.tsx`, `src/styles/desktop/project.css`
- `lighthouserc.js`, `.github/workflows/lighthouse-ci.yml`
- #435 (Umami back on, merged in #436): `tests/e2e/analytics-resilience.spec.ts`, issue #263. The two points left open there are
  done in #605

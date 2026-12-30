# Session Handoff: #632 close-ups, third step of the approved design plan (#624)

**Date**: 2026-12-30
**Issues**: #624 open (design plan); #632 open until its PR is merged; #630, #628, #625, #622, #619, #616, #610, #609, #608, #605, #603, #601, #594, #596, #592, #589, #588, #586, #584, #576, #581, #578, #573, #570, #567, #565, #558, #560 and #562 closed
**PR**: #559 merged (`4ad9a42`), #561 merged (`89d9284`), both deployed; #563 merged (`fc97d89`), deployed; #564 (handover) merged (`be0756a`); #566 merged (`6cc285b`); #568 merged (`c3694eb`) and #569 (handover, `d9738b6`), deployed; #571 merged (`0dee049`), deployed; #572 (handover) merged (`f0a8916`); #574 merged (`a2f9757`), deployed; #575 (handover) merged (`8ac4546`); #579 merged (`bf31cef`), deployed; #580 (handover) merged (`b7d7528`); #582 merged (`923d53d`), deployed; #583 (handover) merged (`9afef63`); #577 merged (`5700be2`), deployed; #585 merged (`8770835`), deployed; #587 merged (`ca98602`), deployed; #590 merged (`2c70bea`), deployed; #591 merged (`d5beb42`), deployed; #593 (handover) merged (`c2c5c30`), deployed; #595 merged (`e8c32a8`), deployed; #597 merged (`45eec8e`), #598 (Dependabot, `codecov-action` 7.2.0) merged (`cd143ac`) and #599 merged (`22c0249`), all deployed; #600 (handover) merged (`bac1581`), deployed; #602 merged (`de98d43`), deployed; #604 merged (`873b008`), deployed; #606 merged (`deb60a3`), deployed; #611 merged (`748865b`), deployed; #612 merged (`cac3fb1`), deployed; #613 (handover) merged (`c3c57c0`), deployed; #614 merged (`1af3b54`), deployed; #617 merged (`120fd4b`), deployed; #615 (handover) merged (`a1b7bb6`), deployed; #620 merged (`796a2de`), deployed; #621 (handover) merged (`7866684`), deployed; #623 merged (`a599983`), deployed; #626 merged (`9b07ca0`), deployed; #629 merged (`c3529b3`), deployed; #631 merged (`dd4b9df`), deployed
**Branch**: feat/issue-632-close-ups

---

## 🔄 #632: project photographs close up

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
- **Order, one PR each**: Materials fix (#628, done), end on the next project (#630, done), close-ups (#632), facts first, photograph on About.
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
- **Next step for the photographs**: "Read CLAUDE.md to understand our workflow, then continue from Issue #632 (close-ups) and the approved design plan in #624.

**Immediate priority**: facts first, in its own issue, branch and PR, with the new Studio field "In one line"
**Context**: PRD approved; one PR per idea; `feat/design-preview` is reference only and must not be merged
**Reference docs**: docs/implementation/PRD-project-pages-2026-12-30.md, SESSION_HANDOVER.md (sections #632 and #624)
**Ready state**: check that the PR for #632 is merged and deployed; never POST to /api/contact on production

**Expected scope**: facts and one line from the Studio above the full text; projects without them look as they do today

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

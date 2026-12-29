# Growth TODO (SEO, directories, GEO, adoption)

## 2026-12-29

Sources checked: the repo (`README.md`, `docs/`, `site/`), the live site with curl, the GitHub API (repo, releases, 14-day traffic), GitHub repository search, Homebrew formulae API and docs, Product Hunt, AlternativeTo, Unikorn, Hacker News search, Apple's iTunes search API, and a web search tool (US only, not Google).

Not verified: Google Search Console and Bing (indexing, queries, clicks), Cloudflare Web Analytics numbers, ChatGPT / Perplexity / AI Overviews answers, real Google ranking, the Product Hunt vote count, GitHub Sponsors income, page speed scores (no Lighthouse run), Reddit posts behind the referrer. MemStats is not in app-metrics, so there are no install numbers from there.

### Current state

| Item | Value (2026-12-29) |
| --- | --- |
| GitHub | 14 stars, 0 forks, 1 watcher, 1 open issue (#14). MIT. 9 topics. No custom social preview image. Sponsors on |
| Release zip downloads | 100 in total. 1.4.0: 5, 1.3.2: 20, 1.3.1: 42, older: 33. Includes our own and bot downloads |
| Repo traffic, 2026-12-14 to 12-27 | 112 views, 34 unique. 253 clones (143 unique, likely includes bots, not verified) |
| Referrers, same window | own site 14 views, reddit (3 hosts) 10, Google 3, GitHub 1 |
| Releases page | 14 views, 7 unique |
| Site | `/`, `/compare`, `/guides`, three guides, privacy, terms, robots, sitemap, llms.txt return 200. Unknown path returns 404. `/` and `/compare` equal the repo. Cloudflare Web Analytics beacon present |
| GitHub search "memory monitor macos menu bar" by stars | #20 of 462. Not in the top 30 for four other phrases tried |
| Topics `menu-bar-app` + `memory` | #4 of 26 by stars |
| Homebrew | No cask. 30-day installs of others: Stats 51,027, iStat Menus 1,177, MenuMeters 166 |
| Competitor | exelban/stats: 44,306 stars, popups and menu screenshots at the top of the README, DMG and `brew install stats` |
| Listed on | awesome-mac (merged 2026-10-09), awesome-swift-macos-apps (seen 2026-12-29, old `chungxon/MemStats` link, which redirects), open-source-mac-os-apps (merged 2026-10-09), Product Hunt (0 reviews), AlternativeTo (1 like, no screenshots seen), Unikorn, YouTube |
| Not found on | Hacker News (no MemStats story in Algolia search), iCHAIT/awesome-macOS |

What already works: title and description, canonical, sitemap, real 404, `SoftwareApplication` + `FAQPage` JSON-LD, `sameAs`, llms.txt with a `Link` header, content signals, a compare page, three guides, WebM/MP4 hero instead of a GIF.

## Do first

- [x] 1. (Text saved 2026-12-29. Image 06 still shows ~35 MB.) Fix the live Unikorn listing. It said the app is not notarized and needs "Open Anyway" (https://unikorn.vn/p/memstats, seen 2026-12-29). This is wrong since 1.3.2 and scares users. Already open in `docs/DEVELOPER_ID_TODO.md:52`. New text is in `docs/promo/unikorn/listing.md:61`. Impact high, effort S, owner.
- [x] 2. (Live 2026-12-29) Add MemStats to the owner's tap, `chungxon/homebrew-tap` (`brew install --cask chungxon/tap/memstats`, approved 2026-12-29, https://github.com/chungxon/homebrew-tap/pull/1). The blocker (no notarization) is gone. `homebrew/cask` is not possible yet: a self-submission needs 90 forks, 90 watchers or 225 stars ([Package Acceptance Policy](https://docs.brew.sh/Package-Acceptance-Policy), read 2026-12-29). Open in `docs/DEVELOPER_ID_TODO.md:53`. Impact high, effort M, owner decides, dev.
- [ ] 3. (The owner posts it.) Show HN, then r/macapps once the account has 200 karma. Story and drafts exist (`docs/PROMO_TODO.md:25`). Reddit already sends visits. Put the 2-user screenshot first. Do item 4 before posting. Impact high, effort S, owner.
- [x] 4. (Done 2026-12-29. The demo GIF stays, owner's decision.) Rework the top of the README: one line with "free, open source RAM monitor", a static screenshot of Top Users with 2 or 3 users, a download link, `brew` line (after item 2), a short "vs Stats and iStat Menus" table linking to `/compare`, and a "Star / Sponsor" line. Today it opens with a lead that has no "free" or "open source" (`README.md:3`), has no comparison, and the only image is a 1.6 MB GIF showing the 1.3 Top Users (`README.md:9`). Impact high, effort S, dev.
- [x] 5. (Four sent 2026-12-29, waiting for their admin.) AlternativeTo: add screenshots from `docs/promo/unikorn/`. Open in `docs/PROMO_TODO.md:49`. An AlternativeTo page fed one web search answer about MemStats (2026-12-29). Impact med, effort S, owner.

## SEO

- [x] (2026-12-29) Add a download button to `/compare`. The page has no download button, only a small footer "Releases" link (`site/compare.html:310`). This is the page a visitor with buying intent lands on. Impact med, effort S, dev.
- [x] (2026-12-29, also a step in `docs/RELEASING.md`) Refresh `/compare` for 1.4.0: it says "MemStats 1.3.2" (`site/compare.html:255`). Recheck Stats and iStat Menus, then update `dateModified` and `sitemap.xml`. Do this at each release (add to `docs/RELEASING.md`). Impact med, effort S, dev.
- [x] (2026-12-29) `/guides` index page, the WindowServer guide (`/guides/windowserver-memory`), copy buttons on the commands, and "Guides" in every footer in place of "RAM by user" and GitHub.
- [x] (2026-12-29) New guide "Why is my Mac using so much RAM": `/guides/mac-using-so-much-ram`. A web search for that phrase mostly returned Apple forum threads, plus Apple Support and MacPaw. Next ideas go in `docs/GUIDES_TODO.md`.
- [ ] (Search Console, 2026-12-29: sitemap submitted since 2026-10-10, last read 2026-12-14. Both pages were "Crawled - currently not indexed", indexing requested for both. Recheck after 2027-01-12. Bing: under `chungxon.dev`, last crawl 2026-12-26, Success, 5 URLs.) Submit the sitemap in Search Console and Bing, request indexing of `/compare` and the guide (both new 2026-12-23). Status not verified. A brand search in the US web search tool did not return the site. Impact high if not done, effort S, owner.
- [ ] Request indexing in Search Console (property `memstats.chungxon.dev`, URL inspection) for `/guides`, `/guides/windowserver-memory` and `/guides/mac-using-so-much-ram`, all live since 2026-12-29. They are in the sitemap, but no request was sent. Impact med, effort S, owner or dev in the owner's Chrome.
- [ ] Redraw `og.png` with the new Top Users and keep its source (`docs/PROMO_TODO.md:75`). Use the same image as the GitHub social preview (none set today). Impact low, effort S, dev and owner.
- [x] (2026-12-29) Add footer links to Compare and the guide on `compare.html`, the guide and legal pages. The home footer has them, `compare.html` does not. Impact low, effort S, dev.

## Directory and store

- [x] (Done 2026-12-29, without `macos-menubar`) GitHub description: "Free macOS menu bar RAM monitor: memory per user and per app, pressure and swap". The old text had no "RAM". Add topics `ram-monitor`, `memory-monitor`, `system-monitor`, `menubar`, `macos-menubar`. Impact med, effort S, owner.
- [ ] Ask for likes on AlternativeTo and a first review on Product Hunt from real users. Both have almost none. Never write them ourselves. Impact low, effort S, owner.
- [ ] Blocked: PR to `iCHAIT/awesome-macOS`. Since late October 2026 only its collaborators can open PRs (checked 2026-12-29). The entry is ready on branch `add-memstats` of the fork `chungxon/awesome-macOS`; open the PR if they allow it again. Read each `CONTRIBUTING.md` first. Impact low to med, effort S, dev drafts, owner approves.
- [ ] MacUpdate listing (current state not checked). Impact low, effort S, owner.
- [ ] Vietnamese communities (`docs/PROMO_TODO.md:51`). J2TEAM Launch is one more place to check. Impact med, effort S, owner.
- [ ] Mac App Store: not possible with the current design (sandbox off, `docs/archived/PLAN_RELEASE.md`). No action. Setapp not researched.

## GEO

What a user might type into an AI assistant: "how to see which user is using RAM on a Mac", "menu bar RAM monitor for Mac free", "Stats alternative only for memory", "Activity Monitor alternative RAM per user", "Mac shared by two users is slow". The web search tool found no other app that splits RAM by user for the first one (2026-12-29, not proof that none exists). That is the phrase to own.

- [ ] Get third-party pages to say "splits RAM by user": Show HN, Reddit, AlternativeTo comments, Apple and Stack Exchange answers where it truly helps, with "I am the developer". Our own pages already say it. Impact high, effort M, owner.
- [x] (2026-12-29) Add FAQ entries, visible and in JSON-LD: "How do I see which user is using RAM on a Mac?", "Is MemStats free and open source?", "How is it different from Stats?". The 8 current questions are mostly support ones (`site/index.html:69`). Impact med, effort S, dev.
- [x] (2026-12-29, Unikorn and StoicRank: `sameAs` is for pages about the app itself, a video is not one) Add the Unikorn and YouTube URLs to `sameAs` (`site/index.html:63`) after item 1. Impact low, effort S, dev.
- [x] (2026-12-29: now ~50 MB) Keep the "~35 MB" claim true. It was measured on 1.3.1, and 1.4.0 showed 50 MB after 3 days (`docs/RESOURCE_USAGE_TODO.md`). AI answers quote such numbers. Finish that TODO, then update site, llms.txt, README. Impact med, effort M, dev.

## Adoption and revenue

The app is free and MIT. The only money path is donations (`.github/FUNDING.yml`, site "Support us", app "Support Us"). With 100 downloads, reach matters more than payment changes. Do not add a paid tier now.

- [x] (2026-12-29, one link to chungxon.dev/#support) Add a "Support" section to the README with Sponsor, Buy Me a Coffee and MoMo links, and a star request. It has none today. Impact low, effort S, dev.
- [ ] Offer a direct zip download from the site, so one click downloads instead of opening GitHub. Needs a stable asset name such as `MemStats.zip` in `scripts/release.sh` and the release steps (proposal). Count stays visible in GitHub downloads. Impact med, effort S, dev.
- [ ] Update notice. (Owner, 2026-12-29: later. Users can watch the repo for releases. If it comes back: one daily request to GitHub's latest release, a row in Settings and a menu item, no popup, download still opens GitHub. It ends the "0 network requests" claim on the site and in Privacy, FAQ, README and `llms.txt`.) There is no auto-update, so users stay on old versions. 1.3.1 and earlier are still not notarized. Options: Homebrew tap (item 2), or Sparkle. Sparkle adds network requests and breaks the "0 network requests" claim, so ask the owner first. Impact med, effort M.
- [ ] Per-app growth alert (issue #14, `docs/LEFT_OUT_OF_1.4.0_TODO.md`). Compare says Stats and iStat Menus have memory notifications and MemStats does not. Wait for user votes. Impact low for now, effort M, owner decides.

## How to measure

- Every Monday, or at least every 2 weeks: save GitHub traffic (only 14 days are kept), stars and release downloads in a table here. `gh api repos/sown-oss/MemStats/traffic/popular/referrers` and `.../releases`.
- Read channels by referrer: Cloudflare Web Analytics does not log query strings, so `?utm_source=` measures nothing today. Posts that link to GitHub show up in GitHub referrers.
- Homebrew tap: it has no public install counter for third-party taps (not verified). Use release download counts.
- Search Console: impressions and clicks for `/compare` and the guide after 4 weeks.
- GEO: once a month, ask the 5 questions above in ChatGPT, Perplexity and Google, and note whether MemStats is named and which source is cited. Baseline not taken yet.
- README change: compare unique views to release downloads before and after.

## Options to recheck later

- `homebrew/cask` once stars reach 225.
- A second compare row set against Activity Monitor.
- A docs site: not needed, the README and the guide are enough (owner, 2026-12-29).
- Localized pages (the app has 8 languages, the site is English only). Only after English pages get impressions.

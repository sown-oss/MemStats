# Promo TODO

Open items for the launch posts and the promo video. Started 2026-12-12.

## Background music for the promo video

The renders in `docs/promo/out/` (wide, tall, square) have no audio track. The goal is soft, calm music.

- [ ] Pick a track. Candidates from the Mixkit ambient list (picked by title and mood, not listened to yet):
  - Ambient (1:54): <https://assets.mixkit.co/music/442/442.mp3>
  - Nap Time (1:43): <https://assets.mixkit.co/music/156/156.mp3>
  - Relax Beat, lo-fi (1:48): <https://assets.mixkit.co/music/588/588.mp3>
  - Valley Sunset (2:14): <https://assets.mixkit.co/music/184/184.mp3>
  - Feedback Dreams (2:29): <https://assets.mixkit.co/music/749/749.mp3>
- [ ] Read the Mixkit music license before use. It opens in a JS modal on the track page (`data-license="musicFree"`), so curl does not show it; open it in a browser. Check use in promo videos on YouTube and Facebook, and whether credit is needed.
- [ ] Mix with ffmpeg: low volume, about 2 s fade-out, cut to the video length (43 s).
- [ ] Keep the track, its license note and the exact command in `docs/promo/` with a README entry.

## Facebook 4:5 render (optional)

The square render was the best of the 3 existing sizes for a Facebook feed. Meta's suggested feed size is 4:5 (1080x1350), not checked again. A 4:5 render needs a new format in `docs/promo/src/stage.ts` and a composition for it.

## Reddit

- [ ] r/macapps needs 200+ karma to post (seen 2026-12-16). Post there once the account has it, after checking the sub's current rules (megathread or own post).
- [ ] Then r/SideProject and r/opensource, a few days apart, each with its own title and opening.

Draft for r/macapps, with a screenshot of two users:

```
[Dev] MemStats: I built a menu bar app because a second user on my Mac Studio kept eating RAM

Problem: My Mac Studio has two accounts logged in: mine, and another one that runs in the background as a build server for mobile apps. Now and then the whole machine got laggy, and I had no idea why. Activity Monitor shows hundreds of processes, but it doesn't add them up and tell you "the other user is using most of your RAM right now". So I made MemStats.

Comparison: It adds up RAM per user and per app, and groups helper processes (Chrome, Electron apps...) under the app that started them. There's a history chart so you can see when memory went up and which user caused it, plus memory pressure and swap. You can quit your own apps right from their row (not the other user's, macOS needs admin rights for that). It only does memory, no CPU, network, or disk.

Pricing: Free, MIT license. macOS 14 Sonoma or later, signed and notarized.

Site: https://memstats.chungxon.dev
Source: https://github.com/sown-oss/MemStats

I'm the developer. Happy to hear feedback, especially if you also share a Mac with other users.
```

## Other channels

Already listed: Unikorn, YouTube, Product Hunt, AlternativeTo.

- [ ] AlternativeTo: images 01, 03, 04 and 05 of `docs/promo/unikorn/` sent on 2026-12-29. Check that they were approved.
- [ ] Show HN, with the Mac Studio story and the GitHub link.
- [ ] Vietnamese communities (Facebook groups, Tinhte, Voz), the same story in Vietnamese. Check each one's posting rules first.

## StoicRank listing

- After publishing, the listing cannot be edited by the owner, so review it before publishing.
- Ownership is verified with a DNS TXT record on `_stoicrank.memstats.chungxon.dev`. Keep it while the listing exists; delete it if the listing is removed.

## Dependabot alert on the promo video tools

- [x] Alerts 2 (`ws`) and 3 (`semver`) in `docs/promo/package-lock.json`: fixed on 2026-12-28 by Remotion 4.0.551. Only the promo tooling uses them, the app does not ship them. On 2026-12-29 all three videos rendered the same as before, frame by frame.

## Drive link in the promo README

- [ ] Ask the owner: remove the Drive folder link from `docs/promo/README.md`? The repo is public and the folder asks for a sign-in (checked 2026-12-29), so the link is of no use to others.

## Feedback

- Per-app RAM alert request: <https://github.com/sown-oss/MemStats/issues/14>. Waiting for comments before deciding.

## Demo video, README GIF and `og.png` show the Top Users of 1.3

Seen at the 1.4.0 release (2026-12-25). They show the donut alone in the middle, with no user list and no Bar button. Nothing in them is wrong, only older.

- [ ] In the same pass, change ~35 MB to ~50 MB (owner, 2026-12-29: fix them all at once): `docs/promo/src/scenes/Light.tsx`, the table in `docs/promo/README.md`, `docs/promo/unikorn/06-wide-1094.jpg`, then replace image 6 on the live Unikorn listing and the video on YouTube.
- [ ] `docs/promo/src/ui/Users.tsx`: move the donut to the left (`DONUT`), add the user list and the style button. The pointer path in `src/scenes/Features.tsx` follows `DONUT`. Then render as in `docs/promo/README.md` (video, poster, GIF).
- [ ] `site/assets/og.png`: draw it again with the new Top Users and made-up numbers. It has no source in the repo, so keep one this time.

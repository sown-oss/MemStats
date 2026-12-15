# Promo TODO

Open items from the launch posts (Unikorn, YouTube, Facebook). Written 2026-12-12.

## Background music for the promo video

The renders in `docs/promo/out/` (wide, tall, square) have no audio track. Anh asked for soft, calm music.

- [ ] Pick a track. Candidates from the Mixkit ambient list (titles picked by mood, not listened to yet):
  - Ambient (1:54): <https://assets.mixkit.co/music/442/442.mp3>
  - Nap Time (1:43): <https://assets.mixkit.co/music/156/156.mp3>
  - Relax Beat, lo-fi (1:48): <https://assets.mixkit.co/music/588/588.mp3>
  - Valley Sunset (2:14): <https://assets.mixkit.co/music/184/184.mp3>
  - Feedback Dreams (2:29): <https://assets.mixkit.co/music/749/749.mp3>
- [ ] Read the Mixkit music license before use. It opens in a JS modal on the track page (`data-license="musicFree"`), so curl does not show it; open it in a browser. Check use in promo videos on YouTube and Facebook, and whether credit is needed.
- [ ] Ask anh before downloading the MP3 (name, source, size).
- [ ] Mix with ffmpeg: low volume, about 2 s fade-out, cut to the video length (43 s).
- [ ] Keep the track, its license note and the exact command in `docs/promo/` with a README entry.

## Facebook 4:5 render (optional, waiting for anh)

The square render was the best of the 3 existing sizes for a Facebook feed. Meta's suggested feed size is 4:5 (1080x1350), not checked again. A 4:5 render needs a new format in `docs/promo/src/stage.ts` and a composition for it.

## StoicRank listing

- Draft filled on 2026-12-12 (Productivity, Open source). Anh publishes it. After publishing, the listing cannot be edited by the owner.
- Ownership was verified with a Cloudflare TXT record in the `chungxon.dev` zone: name `_stoicrank.memstats`. Keep it while the listing exists; delete it if the listing is removed.

## Dependabot alert on the promo video tools

- [ ] Alert 2 (high, open on 2026-12-15): `ws` in `docs/promo/package-lock.json`, "Memory exhaustion DoS via unbounded automatic pong responses", fixed in `8.23.0`. Only the Remotion tooling uses it, the app does not ship it. Update the lock file (`npm update ws` or bump the Remotion packages), check that a render still works, then close the alert: <https://github.com/sown-oss/MemStats/security/dependabot/2>

## Feedback

- Per-app RAM alert request: <https://github.com/sown-oss/MemStats/issues/14>. Waiting for comments before deciding.

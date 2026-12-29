# Recheck the "~35 MB" memory claim

The site (home, FAQ and its JSON-LD, `llms.txt`), the README and `docs/promo` say about 35 MB with the popover closed. That was 30 minutes of MemStats 1.3.1 on 2026-11-13.

Seen on 2026-12-23, same Mac (M1, 16 GB, macOS 26.6), 1.3.1 running for 40 days: `footprint` 114 MB, peak 150 MB. About 58 MB is `MALLOC_SMALL` and 33 MB "owned unmapped", mostly swapped out. `leaks` found only 93 KB, so no large leak is shown. The cause of the growth is unknown.

Seen on 2026-12-25, unreleased Release build (`dc9c1c2`), a few minutes only: `footprint` 18 MB before the popover was first opened, 58 MB closed after opening it several times, still 58 MB after 6 more open and close cycles (68 MB at one point). So opening the popover leaves memory behind once, not on every open. It does not explain the growth over days.

1.4.0 was installed on that Mac on 2026-12-25: `footprint` 17 MB just after launch. The 1.3.1 it replaced was at 120 MB after 42 days.

Same 1.4.0 process after 3 days and 10 hours of normal use (2026-12-29): `footprint` 50 MB, peak 78 MB. A reading an hour and a half earlier was 49 MB. Whether the popover was open was not noted. That is below the 58 MB of the 2026-12-25 test, so no growth is shown yet, but it is above 35 MB.

Same process after 4 days (2026-12-29): `footprint` 49 to 50 MB, peak still 78 MB. `heap` counts 25 MB of live objects, and `MALLOC_SMALL` holds about 34 MB, so part of it is free space the allocator keeps. CPU time 4:29 in 96 hours, sleep included.

- [ ] Use 1.4.0 normally for a few days, and note `footprint MemStats` daily, plus before and after opening the popover 20 times.
- [ ] If it grows: find what is kept (Instruments Allocations, or `heap` before and after).
- [x] It settled above 35 MB: the site, README, `llms.txt` and Unikorn copy say about 50 MB since 2026-12-29. The promo video still shows ~35 MB.
- [ ] Check again after 30 days: 1.3.1 only showed its growth (114 MB) after 40 days.

## Lower the memory use (later, noted 2026-12-29)

Goal: closer to the 17 MB seen at launch. Not urgent: on the same Mac, Stats used 141 MB, Hidden Bar 116 MB and MonitorControl 22 MB.

- [ ] Find what stays after the popover first opens (17 MB to about 50 MB). `heap -s` lists 16 MB as "non-object": run once with `MallocStackLogging=1` to see who allocated it.
- [ ] Measure before and after each idea, popover closed: free the popover's SwiftUI view and hosting controller on close, drop cached app icons or keep them small, and call `malloc_zone_pressure_relief` after closing (about 9 MB of `MALLOC_SMALL` is not live data). None is tested, and part may already be done: read the code first.

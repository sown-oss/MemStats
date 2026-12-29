# Guide ideas

Notes for later posts on the site (`site/guides/`). Started 2026-12-29. Start one only after Google has indexed `/compare` and the per-user guide (recheck after 2027-01-12, see `docs/GROWTH_TODO.md`).

## WindowServer: what it is and why it uses so much memory

Idea from a Vietnamese post the owner collected on 2026-12-29 (author and link unknown). Write it in our own words, do not copy or translate the post.

Why it fits: people see WindowServer near the top of a memory list and want to quit it. MemStats shows it and says why it cannot be quit.

Outline:

- [ ] What it is: the macOS process that puts every window on the screen. Nothing to do with Microsoft Windows.
- [ ] Why it grows: more or larger displays, many open windows, apps that draw a lot.
- [ ] Do not kill it. What to do instead: close windows and apps you do not need, unplug a display you do not use, turn on Reduce Motion and Reduce Transparency, update macOS and apps, log out or restart.
- [ ] How to read its number in Activity Monitor and in MemStats, with a real capture.

Check before writing, the post is not a source:

- [ ] What killing it does. The post says the screen goes black until it restarts. We expect it to end the login session and lose unsaved work. Confirm from Apple docs or a reliable source, not by trying it on a Mac in use.
- [ ] The history part (QuickDraw, Mac OS X 10.0, Metal). It mixes a drawing library with a window server. Probably leave it out.
- [ ] Which of the fixes lower its memory and not only its CPU or GPU use. Measure before and after.
- [ ] Who ranks for "WindowServer high memory Mac", and whether a page from us can add anything.

## Why is my Mac using so much RAM

- [ ] The broad guide from `docs/GROWTH_TODO.md`: cached files, pressure against used memory, swap, which app or user. Link to the WindowServer page instead of repeating it.

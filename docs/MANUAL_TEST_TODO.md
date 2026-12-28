# Manual tests still to do

Checks that need a person, a clean Mac or another macOS version. Collected on 2026-12-29 from the
plan docs, now closed in `archived/`. Write the date, macOS version and app version when ticking one.

Memory use over several days is in `RESOURCE_USAGE_TODO.md`. Open at Login after an update is in
`DEVELOPER_ID_TODO.md`.

## Install and macOS versions

- [ ] Clean Mac, zip downloaded from GitHub: follow `RELEASING.md` section 5.
- [ ] macOS 14, the minimum (a virtual machine is fine), and macOS 27: Top Users, Top Apps and Top
  Processes show data (`top` output is parsed), memory pressure, Open at Login, system controls,
  menu bar colors.

## Look

- [ ] Menu bar text and icon colors on the active and the inactive display, in Light and Dark.
- [ ] Theme System, Light and Dark: controls, charts, menus and alerts are readable.
- [ ] Glass on: what is behind the popover and the Settings window shows through, and text stays
  readable.

## Quit and Force Quit

- [ ] Right-click menu in Top Apps and Top Processes, in List and Treemap.
- [ ] The confirmation bar replaces the row (List) or covers the treemap. Return confirms, Esc
  cancels it and the popover stays open.
- [ ] Quit and Force Quit work on a GUI app and on a command line process.
- [ ] The row shows `Quitting…`, then an error after 10 s when the app asks to save.
- [ ] Both items are disabled for another user's process.

## CPU

- [ ] On a Mac with several users, measure CPU with the popover open and closed. The estimate for
  closed is about 3% of one core, down from 13%, from `top` taking about 1.9 s of CPU per run.

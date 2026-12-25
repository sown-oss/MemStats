# Left out of 1.4.0

Proposed for 1.4.0 with mockups, then not built. The owner has not decided on either one, so ask before coding.

- [ ] Growth hint per app in Top Apps ([issue #14](https://github.com/sown-oss/MemStats/issues/14)): a gray line under an app whose memory keeps growing or jumps, for example "Grew by 1.20 GB in the last 12 samples". Same rules as the hint per user in History (`docs/DESCRIPTION.md` 14.3).
  - List mockup: `docs/design/v1.4.0/boards/AppHint.dc.html`. The treemap has no mockup: its tiles are too small for the line, one idea is to show it below the chart.
  - It shows only while the popover is open. A macOS notification would change `docs/DESCRIPTION.md`, which says there are none.
- [ ] App / Wired / Compressed memory: one gray text line in History, next to Swap and Pressure. Wired and Compressed are already sampled but not shown. Mockups (`MemoryA`, `MemoryB` in the same folder) show older ideas: a line in Top Users and a colored bar. Concern: the popover already has a lot of text.

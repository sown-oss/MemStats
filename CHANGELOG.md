# Changelog

All notable changes to MemStats are documented here.

## [1.4.0] - 25/12/2026

Top Users now lists every user and has a bar style, and the menu bar item comes in 5 styles.

### Added

- Top Users lists everyone with their memory and share, next to the chart. Click a name to filter, as with a slice.
- Top Users has a bar style. Switch with the button in its header or in Settings, like the other sections.
- The menu bar item has 5 styles, from the icon alone to icon and size. Pick one in Settings or in the right-click menu.

### Fixed

- The Settings title and menu bar tooltip kept the previous language after switching languages.
- User totals now count every process. Macs running more than 500 processes left the smallest ones out.
- History could show a false "jumped" hint after a slow process update on a busy Mac.
- Two users in Top Users could share a color, such as `root` and `_windowserver`.
- The pink user color looked like the red of critical pressure. It is now closer to purple.
- The Settings window no longer keeps updating after it is closed.

## [1.3.2] - 15/12/2026

MemStats is now notarized by Apple, with shorter text and the right Login Items path on macOS 15 and later.

### Changed

- MemStats is now notarized by Apple, so it opens without Open Anyway. If Open at Login turns off after the update, turn it on again.
- Shorter text in Settings and the popover.
- Chinese (Simplified) names the Top sections as rankings (用户排行, 应用排行, 进程排行).

### Fixed

- Open at Login now points to System Settings > General > Login Items & Extensions, the pane name since macOS 15.

## [1.3.1] - 13/11/2026

Fixes a crash in four languages and MemStats' own memory growth on macOS 27, and adds a bug report form.

### Changed

- Report a Bug opens a bug report form that also fills in your language and main settings, and asks for a crash report when MemStats crashed.

### Fixed

- MemStats could crash in German, Japanese, Korean or Simplified Chinese when History showed a hint that a user's memory kept growing.
- MemStats' own memory could keep growing while the popover was closed, after it was opened once (seen on macOS 27). The popover now frees its content when it closes.

## [1.3.0] - 28/10/2026

Quit and Force Quit apps and processes from the popover.

### Added

- Quit and Force Quit from the popover: right-click an app in Top Apps or a process in Top Processes, in the list or the treemap. Quit of an app runs right away, like the Dock; Force Quit and Quit of a background process ask first, right at the row (press Return to confirm). The row shows Quitting… until it exits, and an error if it is still running after 10 seconds. Only your own processes can be quit; other users' processes and protected system processes are shown with the reason instead. Top Processes also has Copy PID.

### Fixed

- Top Apps grouped an app that updated itself while running apart from its helpers, listed under a shortened name. It is now grouped with them again.

## [1.2.0] - 19/10/2026

Customizable popover sections. All sections stay shown in the original order by default.

### Added

- Popover sections in Settings: show or hide Top Users, History, Top Apps and Top Processes, and move them up or down. At least one section stays shown, and Reset to Default restores the original layout. Hiding Top Users clears its user filter, and hiding Top Processes moves the sampling error below the last section.

### Changed

- Moved Refresh Now from Top Processes to an icon button in the popover header, next to the gear, so it stays reachable without scrolling.
- Moved the History, Top apps and Top processes style pickers into the matching rows of Popover sections in Settings, so each section is set up in one place.

### Fixed

- Labels that did not follow the language chosen in Settings now do: update intervals, the Settings window title, the right-click menu, popover legends, tooltips and VoiceOver labels showed the macOS language instead.
- About, Settings and bug reports now show the real build number. Earlier releases always showed build 1.

## [1.1.0] - 11/10/2026

New chart styles and app icons. The line chart and the lists stay the defaults.

### Added

- Optional GitHub-style heatmap for the History section. Green intensity shows how much RAM was used compared with the visible samples, and warning and critical samples use orange and red. Switch with the button in the History header or the History chart style setting.
- Optional treemap for Top Apps and Top Processes, switched separately with the button in each header or the Top apps style and Top processes style settings. Tile size is memory and tile color is the change since the previous sample (red higher, green lower). Tiles show the name, MEM, PID and, when the rows come from several users, the user.
- App icons in Top Apps and Top Processes, in both the lists and the treemap. Processes use the icon of the app they belong to.
- Sample counts in the section headers, for example History (120), Top Apps (8) and Top Processes (8).
- Localization of the new options in German, Spanish, French, Japanese, Korean, Simplified Chinese and Vietnamese.

### Changed

- Removed the History Samples row. The count now shows in the History header.
- Moved the repository to `sown-oss/MemStats`. Check for Updates, Report a Bug and Support now open the new location. Old `chungxon/MemStats` links still redirect.

## [1.0.0] - 06/10/2026

Prepared initial public release of the macOS menu bar memory monitor.

### Added

- RAM usage by user with a donut chart, including free and unattributed memory.
- Memory pressure, swap usage and a bounded history chart.
- Top applications and top processes from `top`, with process growth hints.
- Configurable update intervals and row counts in Settings.
- Open at Login and optional system-user visibility.
- Check for Updates and Report a Bug links in Settings.
- English, German, Spanish, French, Japanese, Korean, Simplified Chinese and Vietnamese localization.

### Distribution

- Supports macOS 14.0 or later on Apple Silicon and Intel.
- Distributed outside the Mac App Store as an ad hoc signed, not notarized zip.
- First launch may require Open Anyway in System Settings > Privacy & Security.

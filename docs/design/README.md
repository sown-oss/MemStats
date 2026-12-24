# Design boards

One HTML file per screen, so a design can be checked without building the app. Open an index in a browser:

- [app/index.html](app/index.html): every screen and state of the app, light and dark, English and Vietnamese
- [v1.4.0/index.html](v1.4.0/index.html): the options drawn before the 1.4.0 code

A board is light, and dark when its address ends in `#dark`. The index has a switch for it.

## Changing the app boards

`app/gen/boards.py` draws them. Its Vietnamese text (`app/gen/vi.json`) is copied from `Localizable.xcstrings`. Change the script when a screen changes, then rebuild from the repo root (Python 3, no packages):

```sh
python3 docs/design/app/gen/boards.py && python3 docs/design/build_index.py
```

After adding or renaming a 1.4.0 board, only the second command is needed.

## Where a board differs from the app

- App icons are simple drawings, not the real ones.
- Settings show the whole page. The window is 734 pt high and scrolls.
- The menu bar styles added after December 25, 2026 have no board yet.
- The alerts and the glass background were drawn from the code, not checked against a running app.

No images here: the HTML shows the same thing.

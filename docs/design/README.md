# Design boards

One HTML file per screen, so a design can be checked without building the app. Open an index in a browser:

- [v1.4.0/index.html](v1.4.0/index.html): the options drawn before the 1.4.0 code

After adding or renaming a board, rebuild the indexes from the repo root (Python 3, no packages):

```sh
python3 docs/design/build_index.py
```

No images here: the HTML shows the same thing.

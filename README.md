# 101 Challenges

A Geometry Dash challenge-list website built from TheShittyList template.

## Project

The site keeps the original list, leaderboard, and roulette pages while being customized for **101 Challenges**.

## Run locally

Because this is a static website, you can serve the repository with any local static-file server. For example:

```bash
python -m http.server 8000
```

Then open http://localhost:8000.

## Managing challenge entries

Challenge entries are stored as JSON files in `data/`. The ordered filenames are listed in `data/_list.json`. Keep each entry's JSON valid and preserve the fields used by the list (name, id, author, verifier, verification, percentToQualify, and records).

## Credits

This project is based on the Geometry Dash Shitty List template. Preserve the original template credits in the website.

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

## Site sections

- **List** — browse the current ranked challenges.
- **Info** — project overview and live list statistics.
- **Rules** — starter guidelines for fair play and proof.
- **Submit** — checklist for suggesting a challenge.
- **Leaderboard** and **Roulette** — existing template features.

The layout adapts for phones, tablets, and desktop screens. The current list data remains the source of truth; no placeholder challenges are generated.

## Managing challenge entries

Challenge entries are stored as JSON files in `data/`. The ordered filenames are listed in `data/_list.json`. Keep each entry's JSON valid and preserve the fields used by the list (name, id, author, verifier, verification, percentToQualify, and records).

## Record submissions and moderation

The Submit page sends records to the Cloudflare Worker documented in `worker/SETUP.md`. Pending records are private to authorized moderators. The owner account `FriskYGMD` can manage additional GitHub moderators; moderators can accept or deny records. Accepted records are read by the public challenge list and leaderboard. Complete the Cloudflare setup and set `RECORDS_API_URL` before enabling submissions.

## Credits

This project is based on the Geometry Dash Shitty List template. Preserve the original template credits in the website.

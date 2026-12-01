# AGENTS.md

## Project

FridgeCheck — a single-page web application that tracks refrigerated food and displays a color-coded countdown until its recommended storage deadline.

## Constraints

- Use plain HTML, CSS, vanilla JavaScript, and JSON. No frameworks, build tools, or TypeScript.
- No backend, no API keys, no secrets in the repository. LocalStorage only.
- Keep changes small. One issue → one branch → one PR. No direct pushes to `main`.
- Before running any command, state it clearly and why.
- Food safety: use only official FoodSafety.gov data; never invent storage durations; keep source and original ranges in the dataset.
- Storage urgency is not a food safety guarantee; keep disclaimers visible.
- Keep date, deadline, and urgency logic in pure functions, separate from the DOM, so it can be tested easily.

## Commands

- Run tests: `node --test`
- Run locally: `python3 -m http.server 8000`

# FridgeCheck

"College students who cook at home waste time figuring out when forgotten food in their refrigerators expires. The smallest version is a single-page web application that tracks refrigerated food and displays a color-coded countdown until its recommended storage deadline."

## Prerequisites

- Python 3 — required to run the local development server.
- Node.js — required only for running the automated tests, not for running the application.
- Podman — optional — required to run the container.

## Running locally

```bash
git clone https://github.com/ginalim0927/fridgecheck.git fridgecheck
cd fridgecheck
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

No build step is required for local execution. The app uses plain HTML, CSS, vanilla JavaScript, and JSON files served directly by Python's built-in HTTP server.

## Running with Podman

On macOS, first initialize and start the Podman machine:

```bash
podman machine init
podman machine start
```

Then build and run:

```bash
podman build -t fridgecheck .
podman run -p 8080:8080 --rm fridgecheck
```

Then open <http://localhost:8080> in your browser.

## Usage

FridgeCheck lets users add refrigerated food items, view a countdown dashboard, persist the inventory, and remove items.

- Add food items with the add-food form.
- View the countdown dashboard with summary counts and urgency indicators.
- Persist the inventory via browser LocalStorage (`fridgecheck_inventory`).
- Remove items after consuming or discarding them.

## Deployment

The app is configured for GitHub Pages deployment from the `main` branch root.

1. Open a pull request targeting the `main` branch and merge it once approved.
2. In the repository settings, enable GitHub Pages with source set to the `main` branch / root.
3. The site will be available at `https://ginalim0927.github.io/fridgecheck/`.

## Example

**Website usage example:** A user adds a chicken stew:

- Food name: Chicken stew
- Category: Soup and stew
- Cooking date: December 1, 2026
- Estimated storage deadline: December 4, 2026
- Countdown on December 1, 2026: 3 days left
- Urgency: Low

**Expected output:** The dashboard lists the item with a countdown of "3 days left" and urgency level "Low".

No API keys, environment variables, or runtime LLM are required.

Inventory is stored locally in the user's browser via the LocalStorage key `fridgecheck_inventory` and does not synchronize across devices.

## Settings and defaults

- Local development server port: `8000`
- Container port: `8080`
- LocalStorage key: `fridgecheck_inventory`

## Food safety data source and disclaimer

Storage durations are based on the official [FoodSafety.gov Cold Food Storage Chart](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts); the lower end of each recommended storage range is used as a conservative reminder deadline.

Storage estimates assume proper food handling and refrigeration at 40°F or below. FridgeCheck makes no food safety guarantees; food may become unsafe before the estimated deadline. Package dates are generally quality indicators rather than guarantees of safety.

## Testing

```bash
node --test
```

## Project Structure

```text
fridgecheck/
├── index.html
├── src/
│   ├── app.js
│   ├── storage.js
│   └── styles.css
├── data/
│   └── foods.json
├── tests/
│   └── storage.test.js
├── .github/
│   └── workflows/
│       └── tests.yml
├── Containerfile
├── package.json
├── README.md
├── SPEC.md
├── AGENTS.md
├── .gitignore
└── .containerignore
```

- `index.html` — single-page application entry point (kept in the repository root for GitHub Pages compatibility).
- `src/app.js` — application logic and UI wiring.
- `src/storage.js` — pure storage, deadline, urgency, sorting, and summary logic.
- `src/styles.css` — application styles.
- `data/foods.json` — FoodSafety.gov cold food storage dataset.
- `tests/storage.test.js` — automated tests.
- `.github/workflows/tests.yml` — GitHub Actions test workflow.
- `Containerfile`, `package.json`, `README.md`, `SPEC.md`, `AGENTS.md`, `.gitignore`, and `.containerignore` — container, package, and documentation/configuration files.

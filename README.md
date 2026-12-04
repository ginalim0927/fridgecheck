# FridgeCheck

## Problem and Scope

College students who cook at home waste time figuring out when forgotten food in their refrigerators expires. The smallest version is a single-page web application that tracks refrigerated food and displays a color-coded countdown until its estimated expiration date.

## Quick Start — Try It Online

Visit [FridgeCheck](https://ginalim0927.github.io/fridgecheck/).

No installation, account, or API key is required for the hosted version. To run the project from source instead, follow the local setup instructions below.

## Prerequisites

For local execution:

- Git — to clone the repository.
- Python 3 — to run the local development server.
- A modern web browser.

Optional tools:

- Node.js — required only for running automated tests.
- Podman — required only for running the container.

## Running Locally

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/ginalim0927/fridgecheck.git
   cd fridgecheck
   ```

2. Start the local development server:

   ```bash
   python3 -m http.server 8000
   ```

3. Open [http://localhost:8000](http://localhost:8000) in your browser.

No build step is required. The app uses plain HTML, CSS, vanilla JavaScript, and JSON files served by Python's built-in HTTP server.

To stop the server, press `Ctrl+C` in the terminal. If port 8000 is already in use, run `python3 -m http.server 8001` instead and open `http://localhost:8001`.

## Usage

1. Enter a food name in the add-food form.
2. Select the appropriate food category.
3. Enter the requested starting date (purchase, opening, or cooking date), or the package date when applicable.
4. Add the item to your inventory.
5. Review its estimated expiration date, countdown, and urgency indicator on the dashboard.
6. Remove the item when it has been consumed or discarded.

The dashboard sorts items by urgency and displays summary counts. Inventory is saved automatically in your browser using LocalStorage and remains available after refreshing the page.

### Urgency Levels

| Color | Countdown |
| --- | --- |
| Green | 3 or more days left |
| Yellow | 1–2 days left |
| Orange | Due today |
| Red | Overdue |

### Example

A user adds chicken stew with the following information:

| Field | Value |
| --- | --- |
| Food name | Chicken stew |
| Category | Soup and stew |
| Cooking date | December 1, 2026 |
| Estimated expiration date | December 4, 2026 |
| Countdown on December 1, 2026 | 3 days left |
| Urgency | Low (green) |

**Expected output:** On December 1, the dashboard displays the chicken stew with a countdown of `3 days left` and a low urgency indicator. For testing on a different day, use today's date as the cooking date to demonstrate the same countdown.

## Testing

### Manual Testing

For a fresh-install test, clone the repository into a new folder rather than reusing an existing development copy:

```bash
git clone https://github.com/ginalim0927/fridgecheck.git fridgecheck-verification
cd fridgecheck-verification
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) and check the following expected behavior:

| Test | Expected result |
| --- | --- |
| Open the application | The form and dashboard load successfully. |
| Add a valid food item | The item appears with its estimated expiration date and countdown. |
| Add items with different estimated expiration dates | Urgency colors reflect the countdown and more urgent items appear first. |
| Refresh the page | Previously added items remain in the inventory. |
| Remove an item | The item disappears from the dashboard. |
| Submit the form with an empty food name or missing required date | Invalid input is prevented or handled without crashing the application. |

These are expected results to verify, not a record of completed manual tests.

### Automated Tests

With Node.js installed, open a terminal in the repository root and run:

```bash
node --test
```

The automated tests are located in `tests/storage.test.js`. The GitHub Actions workflow in `.github/workflows/tests.yml` runs the project's tests according to its configured triggers.

## Outside Testing and Feedback

To try FridgeCheck, follow the Quick Start or Running Locally instructions above, then:

1. Add at least two refrigerated food items.
2. Check whether the estimated expiration dates and countdowns are easy to understand.
3. Refresh the page to verify that the inventory is saved.
4. Remove an item and try submitting the form with a required field missing.
5. Report any bugs, confusing steps, or suggested improvements.

Feedback can be shared directly with the project maintainer or recorded in [GitHub Issues](https://github.com/ginalim0927/fridgecheck/issues). When reporting a problem, include the steps to reproduce it, the expected behavior, and what actually happened.

## Running with Podman (Optional)

On macOS, initialize the Podman machine if one has not already been created:

```bash
podman machine init
```

Start the machine if it is not already running:

```bash
podman machine start
```

From the repository root, build and run the container:

```bash
podman build -t fridgecheck .
podman run -p 8080:8080 --rm fridgecheck
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

## Deployment

FridgeCheck is configured for GitHub Pages deployment from the `main` branch root.

For maintainers:

1. Open a pull request targeting `main` and merge it once approved.
2. In the repository settings, enable GitHub Pages with the source set to the `main` branch and `/ (root)` folder, if not already configured.
3. Visit [the deployed application](https://ginalim0927.github.io/fridgecheck/).

## Settings and Defaults

| Setting | Default |
| --- | --- |
| Local development server port | `8000` |
| Container port | `8080` |
| LocalStorage key | `fridgecheck_inventory` |

No API keys, environment variables, or runtime LLM are required.

Inventory is stored locally in the user's browser and does not synchronize across devices. Clearing browser site data removes the saved inventory. The hosted and local versions use separate browser storage because they have different origins.

## Food Safety Data Source and Disclaimer

Storage durations are based on the official [FoodSafety.gov Cold Food Storage Chart](https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts). The lower end of each recommended storage range is used as a conservative reminder deadline.

Storage estimates assume proper food handling and refrigeration at 40°F or below. FridgeCheck makes no food safety guarantees; food may become unsafe before its estimated deadline. Package dates are generally quality indicators rather than guarantees of safety.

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

- `index.html` — single-page application entry point, kept in the repository root for GitHub Pages compatibility.
- `src/app.js` — application logic and UI wiring.
- `src/storage.js` — storage, deadline, urgency, sorting, and summary logic.
- `src/styles.css` — application styles.
- `data/foods.json` — food storage duration dataset.
- `tests/storage.test.js` — automated tests.
- `.github/workflows/tests.yml` — GitHub Actions test workflow.
- `Containerfile` — container configuration.
- `package.json` — project package configuration.
- `README.md`, `SPEC.md`, and `AGENTS.md` — project documentation.
- `.gitignore` and `.containerignore` — Git and container ignore rules.

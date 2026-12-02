# FridgeCheck

"College students who cook at home waste time figuring out when forgotten food in their refrigerators expires. The smallest version is a single-page web application that tracks refrigerated food and displays a color-coded countdown until its recommended storage deadline."

## Prerequisites

- Python 3 — required to run the local development server.
- Node.js — required to run the automated tests.
- Podman — optional — required to run the container.

## Running locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

## Running with Podman

```bash
podman build -t fridgecheck .
podman run -p 8080:8080 fridgecheck
```

Then open <http://localhost:8080> in your browser.

## Usage

FridgeCheck lets users add refrigerated food items and view a countdown dashboard.

- Add food items with the add-food form.
- View the countdown dashboard with summary counts and urgency indicators.
- Storage deadlines are estimated from official FoodSafety.gov recommendations.

Planned in upcoming issues: inventory persistence, item removal, and additional dashboard features.

## Example

> **Planned:** This example is planned and not yet implemented.

**Input:**

```json
{
  "name": "Cooked chicken",
  "category": "Cooked meat or poultry",
  "storageDate": "2026-12-01",
  "deadlineType": "recommended"
}
```

**Expected output:** The item is listed with a countdown such as "3 days left" and an urgency level.

## Settings and defaults

- Local development server port: `8000`
- Container port: `8080`
- LocalStorage key: `fridgecheck_inventory`

## Food safety data source and disclaimer

Storage durations are based on the official FoodSafety.gov Cold Food Storage Chart; the lower end of each recommended storage range is used as a conservative reminder deadline.

FridgeCheck makes no food safety guarantees; food may become unsafe before the estimated deadline. Package dates are generally quality indicators rather than guarantees of safety.

## Testing

```bash
node --test
```

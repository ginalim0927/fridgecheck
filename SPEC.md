# FridgeCheck — Specification

## Problem

College students who cook at home frequently forget when they purchased or cooked food, leaving them uncertain about when forgotten food should be discarded.

## Target user

College students cooking at home, with limited time, small refrigerators, and batch or single-serving cooking habits.

## MVP features (v0.1)

### Feature 1 — Add food and estimate storage deadline

Users can add refrigerated food items with a free-text name and category. The app assigns a recommended storage duration from the official FoodSafety.gov Cold Food Storage Chart and computes the recommended storage deadline by adding the duration to the appropriate starting date (purchase, opening, or cooking date, determined automatically by category; manual package-date entry for "Other").

### Feature 2 — Countdown and color-coded urgency

Each item displays a whole-day countdown ("5 days left", "1 day left", "Due today", "2 days overdue") and a color-coded urgency level:

- Green — Low urgency: 3+ days remaining
- Yellow — Moderate urgency: 1–2 days remaining
- Orange — High urgency: deadline is today
- Red — Overdue: deadline has passed

Sorted from most urgent to least urgent. Countdown recomputed on load and when the local calendar date changes.

### Feature 3 — Persistence and removal

Inventory is saved to browser LocalStorage (`fridgecheck_inventory`) and persists across sessions; users can remove items.

## Out of scope (v0.1)

AI-generated expiration estimates, food-label parsing, notifications, accounts, shared inventories, barcode scanning, recipe suggestions, meal planning.

## Storage urgency disclaimer

Estimates assume refrigeration at 40°F or below and proper food handling. Food may become unsafe before the estimated deadline. Package dates are generally quality indicators rather than guarantees of safety.

## Tech stack

HTML, CSS, vanilla JavaScript, JSON, LocalStorage; hosted on GitHub Pages; no backend.

## How to run

`python3 -m http.server 8000`

## How to test

`node --test`

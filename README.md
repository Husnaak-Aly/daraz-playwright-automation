# 🎭 Daraz.pk UI Automation – Playwright

**10Pearls Shine Internship – QA (Manual + Automation)**
**Project:** Playwright Automation Project
**Author:** Husnaak Mansoor

## Overview

End-to-end UI automation of the **[Daraz.pk](https://www.daraz.pk)** e-commerce website using **Playwright** and **JavaScript**, built with the **Page Object Model (POM)**.

The tests automate a real shopping journey: open the homepage → search for **"electronics"** → apply a **brand** filter and a **price** filter (Rs. 500–5000) → count the products → open a product → check for **Free Shipping**.

## Tech Stack

- **Playwright Test** (`@playwright/test`): test runner, browser automation and assertions
- **JavaScript (Node.js)**
- **Page Object Model** design pattern
- **Chromium** browser

## Project Structure

```
daraz-playwright-automation/
├── pages/                        # Page Object Model classes
│   ├── BasePage.js               # Common methods shared by all pages
│   ├── HomePage.js               # Daraz homepage: open, search
│   ├── SearchResultsPage.js      # Results: filters, product count, open product
│   └── ProductDetailsPage.js     # Product page: title, price, free shipping
├── tests/                        # Test specifications
│   ├── search.spec.js            # TC01–TC02
│   ├── filters.spec.js           # TC03–TC04
│   ├── productCount.spec.js      # TC05–TC06
│   └── productDetails.spec.js    # TC07–TC08
├── utils/
│   └── helpers.js                # Reusable helpers (price and count parsing)
├── test-data/
│   └── testData.js               # Search keyword and price range
├── screenshots/                  # Screenshots of test runs and reports
├── playwright.config.js          # Playwright configuration
├── package.json
└── README.md
```

## Test Cases

| ID | Test | Validates |
|----|------|-----------|
| TC01 | Homepage loads successfully | URL, page title, Daraz logo and search box are visible |
| TC02 | Search for "electronics" | Results page URL contains the keyword, heading and result summary shown, products displayed |
| TC03 | Apply brand filter | One brand is ticked, "Brand: …" tag appears, product list changes, products still shown |
| TC04 | Apply price filter (500–5000) | URL has `price=500-5000`, "Price: 500-5000" tag appears, **every displayed price is between 500 and 5000** |
| TC05 | Product count after search | Counted product cards > 0; a card shows a name and a price |
| TC06 | Product count after price filter | Counted product cards > 0 after filtering |
| TC07 | Open product details page | Product URL, title matches the product clicked, price visible |
| TC08 | Verify Free Shipping availability | If a Free Shipping / Free Delivery label exists, it is visible; otherwise the result is recorded and delivery options are verified |

## Page Object Model

Each page of the website has its own class in `pages/`. The class holds the page's **locators** and **actions**, and the tests only call those actions:

```javascript
await homePage.open();
await homePage.searchFor('electronics');
await resultsPage.applyPriceFilter(500, 5000);
const count = await resultsPage.getProductCount();
```

All page classes extend `BasePage`, which provides shared methods such as `navigate()` and `getTitle()`. If Daraz changes its layout, only the page class needs updating, not the tests.

## Prerequisites

- [Node.js](https://nodejs.org) 18 or higher
- Internet connection (tests run against the live Daraz.pk website)

## Setup

```bash
git clone https://github.com/Husnaak-Aly/daraz-playwright-automation.git
cd daraz-playwright-automation
npm install
npx playwright install chromium
```

## Running the Tests

```bash
# Run all tests
npx playwright test

# Run one test file
npx playwright test tests/filters.spec.js

# Run one test by name
npx playwright test -g "TC04"

# Open the HTML report after a run
npx playwright show-report
```

The browser opens visibly while tests run (`headless: false`), so the steps can be watched.

## Configuration Highlights (`playwright.config.js`)

| Setting | Value | Reason |
|---------|-------|--------|
| `baseURL` | `https://www.daraz.pk` | Tests navigate with short paths like `/` |
| `timeout` / `navigationTimeout` | 90 s / 60 s | Daraz is a heavy site that loads slowly |
| `workers` | 1 | Tests run one at a time to avoid triggering the site's bot protection |
| `retries` | 1 | A test is retried once in case of a temporary network delay |
| `headless` | `false` | Tests can be watched; a visible browser is less likely to be blocked |
| `screenshot` / `video` / `trace` | on failure | Evidence is saved automatically for debugging failed tests |

## Design Decisions

- **Stable selectors:** Daraz's CSS class names are auto-generated (e.g. `Bm3ON`) and change often, so the tests use stable attributes instead: `#q`, `data-qa-locator="product-item"`, `businesstype="brand"`, placeholders and alt text.
- **Waiting for real results:** after a filter is applied, Daraz shows the filter tag immediately but loads new products a moment later. The page class waits until the **product list actually changes** before verifying anything, which removes flaky failures.
- **Dynamic brand selection:** the brand list changes with stock, so TC03 selects the **first available brand** and uses its name in the assertions, instead of hard-coding a brand that may disappear.
- **Conditional Free Shipping check:** not every product offers free shipping, so TC08 asserts the label is visible **when it exists** and records the result in the HTML report.

## Reports and Evidence

- **HTML report:** `npx playwright show-report` (includes annotations for the product count and Free Shipping result)
- **On failure:** screenshot, video and trace are saved in `test-results/`
- **Screenshots of runs:** see the [`screenshots/`](./screenshots) folder

## Notes

- Tests run against the **live** Daraz.pk website, so results (products, brands, prices) change over time.
- Daraz may occasionally show a bot-verification check; if that happens, re-run the tests.

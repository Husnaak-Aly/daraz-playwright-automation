const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const testData = require('../test-data/testData');

test.describe('Daraz - Search Filters', () => {
  /** @type {SearchResultsPage} */
  let resultsPage;

  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    resultsPage = new SearchResultsPage(page);

    await homePage.open();
    await homePage.searchFor(testData.searchKeyword);
    await resultsPage.waitForResults();
  });

   test('TC03 - Apply brand filter', async () => {
    const productsBefore = await resultsPage.getProductIds();

    const brandName = await resultsPage.applyFirstBrandFilter();
    const productsAfter = await resultsPage.getProductIds();

    // The brand filter is applied
    await expect(resultsPage.checkedBrands).toHaveCount(1);
    await expect(resultsPage.appliedFilterTags.filter({ hasText: `Brand: ${brandName}` })).toBeVisible();

    // The results were updated
    expect(productsAfter.length).toBeGreaterThan(0);
    expect(productsAfter).not.toEqual(productsBefore);
  });

  test('TC04 - Apply price filter (500 - 5000)', async ({ page }) => {
    const { min, max } = testData.priceRange;

    await resultsPage.applyPriceFilter(min, max);

    await expect(page).toHaveURL(new RegExp(`price=${min}-${max}`));
    await expect(resultsPage.appliedFilterTags.filter({ hasText: `Price: ${min}-${max}` })).toBeVisible();

    const prices = await resultsPage.getDisplayedPrices();
    expect(prices.length).toBeGreaterThan(0);
    for (const price of prices) {
      expect(price).toBeGreaterThanOrEqual(min);
      expect(price).toBeLessThanOrEqual(max);
    }
  });

});
const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const testData = require('../test-data/testData');

test.describe('Daraz - Product Count', () => {
  /** @type {SearchResultsPage} */
  let resultsPage;

  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    resultsPage = new SearchResultsPage(page);

    await homePage.open();
    await homePage.searchFor(testData.searchKeyword);
    await resultsPage.waitForResults();
  });

  test('TC05 - Product count after search is greater than zero', async () => {
    const count = await resultsPage.getProductCount();

    test.info().annotations.push({ type: 'Products displayed', description: String(count) });
    expect(count).toBeGreaterThan(0);

    // Each product card shows a name and a price
    const firstCard = resultsPage.productCards.first();
    await expect(firstCard.locator('a[title]')).toBeVisible();
    await expect(firstCard.getByText(/^Rs\./).first()).toBeVisible();
  });

  test('TC06 - Product count after price filter is greater than zero', async () => {
    const { min, max } = testData.priceRange;
    await resultsPage.applyPriceFilter(min, max);

    const count = await resultsPage.getProductCount();

    test.info().annotations.push({ type: 'Products displayed', description: String(count) });
    expect(count).toBeGreaterThan(0);
  });

});
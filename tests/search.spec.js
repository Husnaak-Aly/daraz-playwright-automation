const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const testData = require('../test-data/testData');

test.describe('Daraz - Homepage and Search', () => {

  test('TC01 - Homepage loads successfully', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.open();

    await expect(page).toHaveURL(/daraz\.pk/);
    await expect(page).toHaveTitle(/Daraz/);
    await expect(homePage.logo).toBeVisible();
    await expect(homePage.searchInput).toBeVisible();
  });

  test('TC02 - Search for "electronics" shows the search results page', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);

    await homePage.open();
    await homePage.searchFor(testData.searchKeyword);
    await resultsPage.waitForResults();

    await expect(page).toHaveURL(/q=electronics/);
    await expect(resultsPage.pageHeading).toHaveText(/electronics/i);
    await expect(resultsPage.resultsSummary).toBeVisible();
    await expect(resultsPage.productCards.first()).toBeVisible();
  });

});
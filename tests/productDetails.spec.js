const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SearchResultsPage } = require('../pages/SearchResultsPage');
const { ProductDetailsPage } = require('../pages/ProductDetailsPage');
const testData = require('../test-data/testData');

test.describe('Daraz - Product Details', () => {
  /** @type {ProductDetailsPage} */
  let productPage;
  let selectedProductTitle;

  test.beforeEach(async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);
    productPage = new ProductDetailsPage(page);

    await homePage.open();
    await homePage.searchFor(testData.searchKeyword);
    await resultsPage.waitForResults();

    selectedProductTitle = await resultsPage.openFirstProduct();
    await productPage.waitForProductPage();
  });

  test('TC07 - Open product details page', async ({ page }) => {
    await expect(page).toHaveURL(/\/products\//);
    await expect(productPage.productTitle).toBeVisible();
    await expect(productPage.productTitle).toContainText(selectedProductTitle.slice(0, 20));
    await expect(productPage.productPrice).toBeVisible();
    await expect(productPage.productPrice).toContainText('Rs.');
  });

  test('TC08 - Verify Free Shipping availability', async () => {
    const isFreeShipping = await productPage.isFreeShippingAvailable();

    test.info().annotations.push({
      type: 'Free Shipping',
      description: isFreeShipping ? 'Available' : 'Not available for this product',
    });

    if (isFreeShipping) {
      await expect(productPage.freeShippingLabel).toBeVisible();
    } else {
      // No free shipping: delivery options must still be shown to the user
      await expect(productPage.deliverySection).toBeVisible();
      await expect(productPage.deliverySection).toContainText(/delivery/i);
    }
  });

});
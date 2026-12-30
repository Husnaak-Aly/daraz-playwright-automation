const { BasePage } = require('./BasePage');
const { parsePrice, parseResultsCount } = require('../utils/helpers');

class SearchResultsPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    // Results
    this.productCards = page.locator('[data-qa-locator="product-item"]');
    this.resultsSummary = page.getByText(/items found for/i).first();
    this.pageHeading = page.locator('h1').first();

    // Filters
    this.brandLabels = page.locator('label:has(input[businesstype="brand"])');
    this.checkedBrands = page.locator('input[businesstype="brand"]:checked');
    this.appliedFilterTags = page.locator('.ant-tag');
    this.minPriceInput = page.getByPlaceholder('Min');
    this.maxPriceInput = page.getByPlaceholder('Max');
    this.priceApplyButton = this.maxPriceInput.locator('xpath=following-sibling::button');
  }

  async waitForResults() {
    await this.productCards.first().waitFor({ state: 'visible' });
  }
    /**
   * Counts the product cards currently displayed on the results page.
   */
  async getProductCount() {
    await this.waitForResults();
    return this.productCards.count();
  }
    /**
   * Opens the first product in the results and returns its title.
   */
  async openFirstProduct() {
    const productLink = this.productCards.first().locator('a[title]');
    const title = (await productLink.getAttribute('title')).trim();

    await productLink.click();
    await this.page.waitForURL(/\/products\//);

    return title;
  }

  async getResultsCount() {
    const text = await this.resultsSummary.innerText();
    return parseResultsCount(text);
  }

    /**
   * Returns the Daraz product ids of all cards on the page.
   */
  async getProductIds() {
    await this.waitForResults();
    return this.productCards.evaluateAll((cards) =>
      cards.map((card) => card.getAttribute('data-item-id'))
    );
  }

    /**
   * Returns all product ids on the page joined into one string.
   */
  async getProductsSignature() {
    const ids = await this.getProductIds();
    return ids.join(',');
  }

  /**
   * Waits until the product list is different from the given signature,
   * meaning Daraz has finished loading the new results.
   */
  async waitForResultsToChange(previousSignature) {
    await this.page.waitForFunction(
      (previous) => {
        const ids = [...document.querySelectorAll('[data-qa-locator="product-item"]')]
          .map((card) => card.getAttribute('data-item-id'))
          .join(',');
        return ids.length > 0 && ids !== previous;
      },
      previousSignature,
      { timeout: 30000 }
    );
  }

  /**
   * Ticks the first brand in the Brand filter and returns its name.
   */
    /**
   * Ticks the first brand in the Brand filter and returns its name.
   */
  async applyFirstBrandFilter() {
    const before = await this.getProductsSignature();
    const firstBrand = this.brandLabels.first();
    const brandName = (await firstBrand.innerText()).trim();

    await firstBrand.click();
    await this.appliedFilterTags.filter({ hasText: `Brand: ${brandName}` }).waitFor();
    await this.waitForResultsToChange(before);

    return brandName;
  }

  async applyPriceFilter(min, max) {
    const before = await this.getProductsSignature();

    await this.minPriceInput.fill(String(min));
    await this.maxPriceInput.fill(String(max));
    await this.priceApplyButton.click();

    await this.page.waitForURL(new RegExp(`price=${min}-${max}`));
    await this.appliedFilterTags.filter({ hasText: `Price: ${min}-${max}` }).waitFor();
    await this.waitForResultsToChange(before);
  }

  async applyPriceFilter(min, max) {
    await this.minPriceInput.fill(String(min));
    await this.maxPriceInput.fill(String(max));
    await this.priceApplyButton.click();

    await this.page.waitForURL(new RegExp(`price=${min}-${max}`));
    await this.appliedFilterTags.filter({ hasText: `Price: ${min}-${max}` }).waitFor();
    await this.waitForResults();
  }

  /**
   * Returns the prices of all products on the page as numbers.
   */
  async getDisplayedPrices() {
    const priceTexts = await this.productCards.evaluateAll((cards) =>
      cards
        .map((card) => {
          const span = [...card.querySelectorAll('span')]
            .find((s) => /^Rs\./.test(s.textContent.trim()));
          return span ? span.textContent.trim() : null;
        })
        .filter(Boolean)
    );
    return priceTexts.map(parsePrice);
  }
}

module.exports = { SearchResultsPage };
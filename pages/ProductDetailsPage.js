const { BasePage } = require('./BasePage');

class ProductDetailsPage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.productTitle = page.locator('h1.pdp-mod-product-badge-title');
    this.productPrice = page.locator('.pdp-price').first();
    this.deliverySection = page.locator('.pdp-block__delivery-seller');
    this.freeShippingLabel = this.deliverySection
      .getByText(/free (shipping|delivery)/i)
      .first();
  }

  async waitForProductPage() {
    await this.productTitle.waitFor({ state: 'visible', timeout: 30000 });
  }

  async getProductTitle() {
    return (await this.productTitle.innerText()).trim();
  }

  /**
   * Returns true if a "Free Shipping" / "Free Delivery" label
   * is shown in the delivery section.
   */
  async isFreeShippingAvailable() {
    await this.deliverySection.waitFor({ state: 'visible', timeout: 30000 });
    return (await this.freeShippingLabel.count()) > 0;
  }
}

module.exports = { ProductDetailsPage };
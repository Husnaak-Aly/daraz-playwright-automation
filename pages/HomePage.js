const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    super(page);
    this.searchInput = page.locator('input#q');
    this.logo = page.getByAltText(/Daraz.*Logo/i).first();
  }

  async open() {
    await this.navigate('/');
    await this.searchInput.waitFor({ state: 'visible' });
  }

  async searchFor(keyword) {
    await this.searchInput.fill(keyword);
    await this.searchInput.press('Enter');
    await this.page.waitForURL(new RegExp(`q=${encodeURIComponent(keyword)}`));
  }
}

module.exports = { HomePage };
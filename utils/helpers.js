/**
 * Converts a Daraz price text like "Rs. 3,590" into the number 3590.
 */
function parsePrice(priceText) {
  const digits = priceText.replace(/Rs\.?/i, '').replace(/[^0-9.]/g, '');
  return Number(digits);
}

/**
 * Converts "1,291 items found for ..." into the number 1291.
 */
function parseResultsCount(summaryText) {
  const match = summaryText.replace(/,/g, '').match(/\d+/);
  return match ? Number(match[0]) : 0;
}

module.exports = { parsePrice, parseResultsCount };
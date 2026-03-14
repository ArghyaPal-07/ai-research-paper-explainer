// ============================================
// Dynamic Pricing Engine
// ============================================

// Pricing tiers based on paper length
const PRICING = {
  basePriceUsd: 0.01, // Minimum price in USD
  perPageRate: 0.001, // Additional cost per page
  maxPriceUsd: 0.10, // Price cap
};

/**
 * Calculate service price based on paper metadata.
 * @param {object} paper — Parsed paper object with `pages` and `text`.
 * @returns {{ priceUsd: number, breakdown: string }}
 */
function calculatePrice(paper) {
  const pages = paper.pages || 1;
  const wordCount = paper.text ? paper.text.split(/\s+/).length : 0;

  // Base + per-page scaling
  let priceUsd = PRICING.basePriceUsd + pages * PRICING.perPageRate;

  // Complexity bonus for very long papers (> 20 pages)
  if (pages > 20) {
    priceUsd += 0.01;
  }

  // Cap at maximum
  priceUsd = Math.min(priceUsd, PRICING.maxPriceUsd);

  // Round to 4 decimal places
  priceUsd = Math.round(priceUsd * 10000) / 10000;

  const breakdown = [
    `  Base fee:        $${PRICING.basePriceUsd.toFixed(4)}`,
    `  Pages (${pages}):      $${(pages * PRICING.perPageRate).toFixed(4)}`,
    pages > 20 ? `  Complexity:      $0.0100` : null,
    `  ─────────────────────`,
    `  Total:           $${priceUsd.toFixed(4)}`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    priceUsd,
    priceFormatted: `$${priceUsd.toFixed(2)}`,
    pages,
    wordCount,
    breakdown,
  };
}

module.exports = { calculatePrice };

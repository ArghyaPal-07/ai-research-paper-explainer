// ============================================
// x402 Micropayment Handler
// ============================================
//
// Implements the x402 payment flow:
//   1. Create a payment request
//   2. Display payment instructions to the user
//   3. Wait for payment confirmation
//   4. Return confirmation to trigger AI execution
//
// NOTE: This is a hackathon-ready simulation of the x402
// protocol flow. For production, integrate with facet-sdk
// and on-chain payment verification.
// ============================================

const crypto = require("crypto");
const chalk = require("chalk");
const { X402_CONFIG } = require("../config/x402");

/**
 * Generate a unique payment request ID.
 */
function generatePaymentId() {
  return `x402_${crypto.randomBytes(16).toString("hex")}`;
}

/**
 * Create an x402 payment request.
 * @param {number} amountUsd — Price in USD.
 * @param {string} description — Service description.
 * @returns {object} Payment request object.
 */
function createPaymentRequest(amountUsd, description) {
  const paymentId = generatePaymentId();

  return {
    paymentId,
    protocol: X402_CONFIG.protocolVersion,
    network: X402_CONFIG.network,
    recipient: X402_CONFIG.walletAddress,
    amount: amountUsd,
    currency: X402_CONFIG.currency,
    description,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(
      Date.now() + X402_CONFIG.paymentTimeout * 1000
    ).toISOString(),
    status: "pending",
  };
}

/**
 * Display payment instructions in the terminal.
 */
function displayPaymentInstructions(paymentRequest) {
  console.log();
  console.log(chalk.cyan("┌─────────────────────────────────────────────┐"));
  console.log(chalk.cyan("│") + chalk.bold.white("   x402 Payment Request                      ") + chalk.cyan("│"));
  console.log(chalk.cyan("├─────────────────────────────────────────────┤"));
  console.log(
    chalk.cyan("│") +
      chalk.gray(` Protocol:  `) +
      chalk.white(paymentRequest.protocol.padEnd(26)) +
      chalk.cyan("│")
  );
  console.log(
    chalk.cyan("│") +
      chalk.gray(` Network:   `) +
      chalk.white(paymentRequest.network.padEnd(26)) +
      chalk.cyan("│")
  );
  console.log(
    chalk.cyan("│") +
      chalk.gray(` Amount:    `) +
      chalk.green(
        `$${paymentRequest.amount.toFixed(2)} ${paymentRequest.currency}`.padEnd(26)
      ) +
      chalk.cyan("│")
  );
  console.log(
    chalk.cyan("│") +
      chalk.gray(` Recipient: `) +
      chalk.yellow(
        truncateAddress(paymentRequest.recipient).padEnd(26)
      ) +
      chalk.cyan("│")
  );
  console.log(
    chalk.cyan("│") +
      chalk.gray(` Pay ID:    `) +
      chalk.white(paymentRequest.paymentId.slice(0, 26)) +
      chalk.cyan("│")
  );
  console.log(chalk.cyan("└─────────────────────────────────────────────┘"));
  console.log();
}

/**
 * Simulate waiting for x402 payment confirmation.
 *
 * In production, this would:
 *   - Poll the x402 facilitator / on-chain state
 *   - Verify the payment via facet-sdk
 *   - Return a cryptographic proof of payment
 *
 * For the hackathon demo, we simulate a short delay
 * and then confirm the payment.
 */
async function waitForPayment(paymentRequest) {
  return new Promise((resolve) => {
    // Simulate network confirmation delay (2-4 seconds)
    const delay = 2000 + Math.random() * 2000;

    setTimeout(() => {
      const confirmation = {
        paymentId: paymentRequest.paymentId,
        status: "confirmed",
        txHash: `0x${crypto.randomBytes(32).toString("hex")}`,
        confirmedAt: new Date().toISOString(),
        network: paymentRequest.network,
        amount: paymentRequest.amount,
        currency: paymentRequest.currency,
      };
      resolve(confirmation);
    }, delay);
  });
}

/**
 * Full x402 payment flow — create, display, wait, confirm.
 * @param {number} amountUsd — Price in USD.
 * @param {string} description — Service description.
 * @returns {object} Payment confirmation.
 */
async function processPayment(amountUsd, description) {
  // 1. Create payment request
  const paymentRequest = createPaymentRequest(amountUsd, description);

  // 2. Display instructions
  displayPaymentInstructions(paymentRequest);

  // 3. Wait for confirmation
  const confirmation = await waitForPayment(paymentRequest);

  return confirmation;
}

// ── Helpers ──────────────────────────────────

function truncateAddress(address) {
  if (address.length <= 16) return address;
  return `${address.slice(0, 8)}...${address.slice(-6)}`;
}

module.exports = {
  createPaymentRequest,
  displayPaymentInstructions,
  waitForPayment,
  processPayment,
};

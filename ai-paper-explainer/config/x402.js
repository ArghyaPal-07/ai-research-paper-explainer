// ============================================
// x402 Payment Protocol Configuration
// ============================================

const X402_CONFIG = {
  // Wallet address to receive payments
  walletAddress: process.env.X402_WALLET_ADDRESS || "0xYourWalletAddressHere",

  // Network for payment settlement (supports Core testnet, Base Sepolia, etc.)
  network: process.env.X402_NETWORK || "core-testnet",

  // Payment timeout in seconds (default 5 minutes)
  paymentTimeout: parseInt(process.env.X402_PAYMENT_TIMEOUT, 10) || 300,

  // Supported currency
  currency: "USDC",

  // Protocol version
  protocolVersion: "x402-v1",

  // Facilitator endpoint (x402 payment gateway)
  facilitatorUrl:
    process.env.X402_FACILITATOR_URL ||
    "https://x402.org/facilitator",
};

module.exports = { X402_CONFIG };

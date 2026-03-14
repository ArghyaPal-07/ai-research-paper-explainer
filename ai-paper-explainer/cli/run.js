#!/usr/bin/env node
// ============================================
// AI Research Paper Explainer — CLI Entry Point
// ============================================

// Load environment variables FIRST
require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const chalk = require("chalk");
const ora = require("ora");
const { parsePaper, detectInputType } = require("../utils/paper_parser");
const { calculatePrice } = require("../utils/pricing");
const { processPayment } = require("../payments/x402_payment");
const { explainPaper } = require("../agent/groq_explainer");

// ── Banner ───────────────────────────────────

function printBanner() {
  console.log();
  console.log(chalk.bold.cyan("  ╔══════════════════════════════════════════════╗"));
  console.log(chalk.bold.cyan("  ║") + chalk.bold.white("  🧠 AI Research Paper Explainer               ") + chalk.bold.cyan("║"));
  console.log(chalk.bold.cyan("  ║") + chalk.gray("     Powered by Groq AI  ×  x402 Payments      ") + chalk.bold.cyan("║"));
  console.log(chalk.bold.cyan("  ╚══════════════════════════════════════════════╝"));
  console.log();
}

// ── Usage ────────────────────────────────────

function printUsage() {
  console.log(chalk.bold("Usage:"));
  console.log();
  console.log(chalk.white("  node cli/run.js <paper.pdf>"));
  console.log(chalk.white("  node cli/run.js <arxiv-url>"));
  console.log(chalk.white('  node cli/run.js "Paper Title"'));
  console.log();
  console.log(chalk.bold("Examples:"));
  console.log();
  console.log(chalk.gray("  node cli/run.js transformer-paper.pdf"));
  console.log(chalk.gray("  node cli/run.js https://arxiv.org/abs/1706.03762"));
  console.log(chalk.gray('  node cli/run.js "Attention Is All You Need"'));
  console.log();
}

// ── Main Pipeline ────────────────────────────

async function main() {
  printBanner();

  // Parse CLI arguments
  const input = process.argv.slice(2).join(" ").trim();

  if (!input || input === "--help" || input === "-h") {
    printUsage();
    process.exit(0);
  }

  const inputType = detectInputType(input);
  const typeLabel = {
    pdf: "📄 Local PDF",
    arxiv_url: "🔗 arXiv URL",
    title: "🔍 Search by title",
  }[inputType];

  console.log(chalk.gray(`  Input type: ${typeLabel}`));
  console.log(chalk.gray(`  Input:      ${input}`));
  console.log();

  // ── Step 1: Parse Paper ──────────────────

  const parseSpinner = ora({
    text: chalk.white("Extracting paper text..."),
    color: "cyan",
  }).start();

  let paper;
  try {
    paper = await parsePaper(input);
    parseSpinner.succeed(
      chalk.green(`Paper detected: `) + chalk.bold.white(paper.title)
    );
  } catch (err) {
    parseSpinner.fail(chalk.red("Failed to parse paper"));
    console.error(chalk.red(`  Error: ${err.message}`));
    process.exit(1);
  }

  console.log(
    chalk.gray(`  Pages: ${paper.pages} | Words: ${paper.text.split(/\s+/).length}`)
  );
  console.log();

  // ── Step 2: Calculate Price ──────────────

  const pricing = calculatePrice(paper);

  console.log(chalk.bold.white("  Service: ") + chalk.cyan("AI Research Paper Explanation"));
  console.log(chalk.bold.white("  Price:   ") + chalk.green.bold(pricing.priceFormatted));
  console.log();
  console.log(chalk.gray("  Price breakdown:"));
  console.log(chalk.gray(pricing.breakdown));
  console.log();

  // ── Step 3: x402 Payment ─────────────────

  const paymentSpinner = ora({
    text: chalk.white("Waiting for x402 payment..."),
    color: "yellow",
  }).start();

  let confirmation;
  try {
    paymentSpinner.stop(); // Stop spinner to display payment box
    confirmation = await processPayment(
      pricing.priceUsd,
      `AI Explanation: ${paper.title}`
    );

    console.log(
      chalk.green.bold("  ✓ Payment confirmed! ") +
        chalk.gray(`tx: ${confirmation.txHash.slice(0, 18)}...`)
    );
  } catch (err) {
    paymentSpinner.fail(chalk.red("Payment failed"));
    console.error(chalk.red(`  Error: ${err.message}`));
    process.exit(1);
  }

  console.log();

  // ── Step 4: Groq AI Explanation ──────────

  const aiSpinner = ora({
    text: chalk.white("Generating explanation using Groq AI (llama3-70b-8192)..."),
    color: "magenta",
  }).start();

  let explanation;
  try {
    explanation = await explainPaper(paper);
    aiSpinner.succeed(chalk.green("Explanation generated!"));
  } catch (err) {
    aiSpinner.fail(chalk.red("Failed to generate explanation"));
    console.error(chalk.red(`  Error: ${err.message}`));
    process.exit(1);
  }

  // ── Step 5: Output ──────────────────────

  console.log();
  console.log(chalk.cyan("═".repeat(50)));
  console.log(chalk.bold.cyan("  📝 Research Paper Explanation"));
  console.log(chalk.cyan("═".repeat(50)));
  console.log();
  console.log(explanation);
  console.log();
  console.log(chalk.cyan("═".repeat(50)));
  console.log(
    chalk.gray("  Powered by Groq AI (llama3-70b-8192) × x402 Protocol")
  );
  console.log(
    chalk.gray(`  Paper: ${paper.title}`)
  );
  console.log(
    chalk.gray(`  Payment: ${confirmation.txHash.slice(0, 22)}...`)
  );
  console.log(chalk.cyan("═".repeat(50)));
  console.log();
}

// ── Run ──────────────────────────────────────

main().catch((err) => {
  console.error(chalk.red(`\n  Fatal error: ${err.message}\n`));
  process.exit(1);
});

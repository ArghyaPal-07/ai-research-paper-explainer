# 🧠 AI Research Paper Explainer with x402 Micropayments

> A CLI-based AI agent that explains research papers after receiving payment using the **x402 micropayment protocol**. Powered by **Groq AI** (meta-llama/llama-4-scout-17b-16e-instruct).

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLI (run.js)                        │
│                                                         │
│  ┌──────────┐  ┌──────────┐  ┌───────┐  ┌───────────┐  │
│  │  Paper    │→ │ Pricing  │→ │ x402  │→ │   Groq    │  │
│  │  Parser   │  │ Engine   │  │ Pay   │  │ Explainer │  │
│  └──────────┘  └──────────┘  └───────┘  └───────────┘  │
│       ↑                          ↑           ↑          │
│   PDF/arXiv/                  Payment     AI Model      │
│    Title                     Gateway   meta-llama/scout │
└─────────────────────────────────────────────────────────┘
```

## 📁 Project Structure

```
ai-paper-explainer/
├── cli/
│   └── run.js              # CLI entry point & pipeline orchestrator
├── agent/
│   └── groq_explainer.js   # Groq AI explanation agent
├── payments/
│   └── x402_payment.js     # x402 micropayment handler
├── utils/
│   ├── paper_parser.js     # PDF & arXiv paper extraction
│   └── pricing.js          # Dynamic pricing engine
├── config/
│   ├── groq.js             # Groq API client configuration
│   └── x402.js             # x402 payment protocol config
├── .env.example            # Environment variable template
├── package.json
└── README.md
```

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
cd ai-paper-explainer
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your Groq API key:

```env
GROQ_API_KEY=gsk_your_key_here
```

Get a free API key at [console.groq.com](https://console.groq.com).

### 3. Run

```bash
# Explain a local PDF
node cli/run.js paper.pdf

# Explain from arXiv URL
node cli/run.js https://arxiv.org/abs/1706.03762

# Search by title
node cli/run.js "Attention Is All You Need"
```

---

## 🔧 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | ✅ | Groq API key for AI inference |
| `X402_WALLET_ADDRESS` | ❌ | Wallet address for payments |
| `X402_NETWORK` | ❌ | Payment network (default: `base-sepolia`) |
| `X402_PAYMENT_TIMEOUT` | ❌ | Payment timeout in seconds (default: `300`) |

---

## 💰 How x402 Payment Works

The [x402 protocol](https://x402.org) enables HTTP-native micropayments. The flow in this app:

1. **Price Calculation** — Cost is computed based on paper length (base fee + per-page rate)
2. **Payment Request** — An x402 payment request is created with amount, recipient, and network
3. **User Payment** — The user sends USDC on the configured network (Base Sepolia by default)
4. **Confirmation** — The system waits for on-chain confirmation of the payment
5. **AI Execution** — Once confirmed, the Groq API is called to generate the explanation

> **Note:** The current implementation uses a simulated payment flow for hackathon demos. For production, integrate with `facet-sdk` for real on-chain payment verification.

---

## 📋 Output Format

The AI generates explanations in this structure:

- **Main Idea** — Core concept in 2-3 sentences
- **Key Contributions** — Bulleted list of major contributions
- **Methodology** — How the technique works, explained simply
- **Applications** — Real-world use cases
- **Explain Like I'm 12** — A fun, simple analogy

---

## 🎮 Demo

```bash
node cli/run.js "Attention Is All You Need"
```

Expected output:

```
  🧠 AI Research Paper Explainer
     Powered by Groq AI  ×  x402 Payments

  Input type: 🔍 Search by title

  ✔ Paper detected: Attention Is All You Need
    Pages: 15 | Words: 9842

  Service: AI Research Paper Explanation
  Price:   $0.03

  ┌─────────────────────────────────────────────┐
  │   x402 Payment Request                      │
  │ Protocol:  x402-v1                          │
  │ Network:   base-sepolia                     │
  │ Amount:    $0.03 USDC                       │
  └─────────────────────────────────────────────┘

  ✓ Payment confirmed! tx: 0x8a3f2b1c9d4e...

  ✔ Explanation generated!

  ══════════════════════════════════════════════
    📝 Research Paper Explanation
  ══════════════════════════════════════════════

  ## Main Idea
  The paper introduces the Transformer architecture...

  ## Key Contributions
  • Self-attention mechanism...
  • Removed recurrence entirely...

  ...
```

---

## 🛠 Tech Stack

| Component | Technology |
|---|---|
| Runtime | Node.js |
| AI | Groq API (meta-llama/llama-4-scout-17b-16e-instruct) |
| Payments | x402 protocol |
| PDF Parsing | pdf-parse |
| HTTP | axios |
| CLI UX | chalk, ora |

---

## 🚢 Deployment & Sharing

### Option 1: GitHub (Recommended for Hackathons)

```bash
cd ai-paper-explainer
git init
git add .
git commit -m "Initial commit: AI Paper Explainer with x402"
```

Then create a repo on [github.com](https://github.com) and push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/ai-paper-explainer.git
git branch -M main
git push -u origin main
```

Other users can then run:

```bash
git clone https://github.com/YOUR_USERNAME/ai-paper-explainer.git
cd ai-paper-explainer
npm install
cp .env.example .env
# Add their own GROQ_API_KEY to .env
node cli/run.js "Attention Is All You Need"
```

### Option 2: npm (Global Install)

Add a `bin` field to `package.json` so users can install globally:

```bash
npm link
# Now anyone on this machine can run:
ai-paper-explainer "Attention Is All You Need"
```

### Option 3: ZIP Share

Simply zip the project folder (without `node_modules/` and `.env`) and share it. Recipients run:

```bash
unzip ai-paper-explainer.zip
cd ai-paper-explainer
npm install
cp .env.example .env
# Add their GROQ_API_KEY
node cli/run.js "Attention Is All You Need"
```

> ⚠️ **Never share your `.env` file** — it contains your API keys. The `.gitignore` already excludes it.

---

## 📄 License

MIT

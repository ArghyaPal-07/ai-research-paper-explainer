// ============================================
// Groq API Configuration
// ============================================

const Groq = require("groq-sdk");

const GROQ_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";
const GROQ_MAX_TOKENS = 4096;

let groqClient = null;

/**
 * Returns a singleton Groq client instance.
 */
function getGroqClient() {
  if (!groqClient) {
    if (!process.env.GROQ_API_KEY) {
      throw new Error(
        "GROQ_API_KEY is not set. Add it to your .env file.\n" +
        "Get a key at https://console.groq.com"
      );
    }
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
}

module.exports = { getGroqClient, GROQ_MODEL, GROQ_MAX_TOKENS };

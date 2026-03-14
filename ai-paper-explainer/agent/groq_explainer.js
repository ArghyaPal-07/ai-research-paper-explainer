// ============================================
// Groq AI Explainer Agent
// ============================================

const { getGroqClient, GROQ_MODEL, GROQ_MAX_TOKENS } = require("../config/groq");

const SYSTEM_PROMPT = `You are an expert AI research paper explainer. Your job is to take complex academic research papers and explain them clearly for a computer science student.

Always structure your response EXACTLY in this format:

## Main Idea
Explain the core idea of the paper in 2-3 clear sentences.

## Key Contributions
• Contribution 1
• Contribution 2
• Contribution 3
(list all major contributions)

## Methodology
Explain how the technique/approach works in clear, accessible language. Use analogies where helpful.

## Applications
List real-world applications and use cases for this research.

## Explain Like I'm 12
Provide a simple, fun analogy that a 12-year-old could understand. Make it relatable and engaging.

---
Keep your language clear, avoid unnecessary jargon, and make the explanation engaging.`;

/**
 * Truncate paper text to fit within model context limits.
 * llama3-70b-8192 has an 8192 token context window.
 * We reserve ~2000 tokens for the prompt + output.
 */
function truncateText(text, maxChars = 18000) {
  if (text.length <= maxChars) return text;

  // Keep beginning and end for context
  const headSize = Math.floor(maxChars * 0.7);
  const tailSize = Math.floor(maxChars * 0.25);

  return (
    text.slice(0, headSize) +
    "\n\n[... middle section truncated for length ...]\n\n" +
    text.slice(-tailSize)
  );
}

/**
 * Generate an explanation of a research paper using Groq AI.
 * @param {object} paper — Parsed paper object with `title` and `text`.
 * @returns {string} Formatted explanation.
 */
async function explainPaper(paper) {
  const client = getGroqClient();

  const paperText = truncateText(paper.text);

  const userPrompt = `Explain the following research paper in simple terms for a computer science student.

Paper Title: ${paper.title}

Paper Content:
${paperText}

Provide:
1. Main idea
2. Key contributions
3. Methodology
4. Applications
5. Simple analogy (Explain Like I'm 12)`;

  const chatCompletion = await client.chat.completions.create({
    model: GROQ_MODEL,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
    max_tokens: GROQ_MAX_TOKENS,
    top_p: 0.9,
  });

  const explanation = chatCompletion.choices[0]?.message?.content;

  if (!explanation) {
    throw new Error("Groq API returned an empty response.");
  }

  return explanation;
}

module.exports = { explainPaper };

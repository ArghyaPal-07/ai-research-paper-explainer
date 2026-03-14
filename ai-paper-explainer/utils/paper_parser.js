// ============================================
// Paper Parser — PDF & arXiv Extraction
// ============================================

const fs = require("fs");
const path = require("path");
const axios = require("axios");
const pdfParse = require("pdf-parse");

/**
 * Detect input type: local PDF file, arXiv URL, or search title.
 */
function detectInputType(input) {
  if (fs.existsSync(input) && path.extname(input).toLowerCase() === ".pdf") {
    return "pdf";
  }
  if (input.includes("arxiv.org")) {
    return "arxiv_url";
  }
  return "title";
}

/**
 * Extract text from a local PDF file.
 */
async function parsePdfFile(filePath) {
  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`File not found: ${absolutePath}`);
  }

  const buffer = fs.readFileSync(absolutePath);
  const data = await pdfParse(buffer);

  return {
    title: extractTitleFromText(data.text) || path.basename(filePath, ".pdf"),
    text: data.text,
    pages: data.numpages,
    source: absolutePath,
  };
}

/**
 * Fetch and parse a paper from an arXiv URL.
 * Supports both abstract and PDF URLs.
 */
async function parseArxivUrl(url) {
  // Convert abstract URL to PDF URL
  // https://arxiv.org/abs/1706.03762 → https://arxiv.org/pdf/1706.03762
  let pdfUrl = url;
  if (url.includes("/abs/")) {
    pdfUrl = url.replace("/abs/", "/pdf/");
  }
  if (!pdfUrl.endsWith(".pdf")) {
    pdfUrl += ".pdf";
  }

  // Extract arXiv ID for metadata lookup
  const arxivId = extractArxivId(url);

  // Fetch title from arXiv API
  let title = null;
  if (arxivId) {
    title = await fetchArxivTitle(arxivId);
  }

  // Download and parse the PDF
  const response = await axios.get(pdfUrl, { responseType: "arraybuffer" });
  const data = await pdfParse(Buffer.from(response.data));

  return {
    title: title || extractTitleFromText(data.text) || `arXiv:${arxivId}`,
    text: data.text,
    pages: data.numpages,
    source: url,
  };
}

/**
 * Search for a paper by title using the arXiv API,
 * then download and parse the best match.
 */
async function parseByTitle(title) {
  const searchUrl = `http://export.arxiv.org/api/query?search_query=ti:"${encodeURIComponent(
    title
  )}"&start=0&max_results=1`;

  const response = await axios.get(searchUrl);
  const xml = response.data;

  // Extract PDF link from Atom feed
  const pdfLinkMatch = xml.match(
    /<link[^>]+title="pdf"[^>]+href="([^"]+)"/
  );
  if (!pdfLinkMatch) {
    throw new Error(
      `Could not find a paper matching: "${title}"\n` +
        "Try providing a direct arXiv URL or a local PDF file instead."
    );
  }

  const pdfUrl = pdfLinkMatch[1];

  // Extract the actual title from the API response
  const titleMatch = xml.match(/<title[^>]*>([^<]+)<\/title>/g);
  const paperTitle =
    titleMatch && titleMatch.length > 1
      ? titleMatch[1].replace(/<\/?title[^>]*>/g, "").trim()
      : title;

  // Download and parse
  const pdfResponse = await axios.get(pdfUrl, {
    responseType: "arraybuffer",
  });
  const data = await pdfParse(Buffer.from(pdfResponse.data));

  return {
    title: paperTitle,
    text: data.text,
    pages: data.numpages,
    source: pdfUrl,
  };
}

/**
 * Main entry — auto-detect input and parse accordingly.
 */
async function parsePaper(input) {
  const type = detectInputType(input);

  switch (type) {
    case "pdf":
      return parsePdfFile(input);
    case "arxiv_url":
      return parseArxivUrl(input);
    case "title":
      return parseByTitle(input);
    default:
      throw new Error(`Unsupported input type: ${type}`);
  }
}

// ── Helpers ──────────────────────────────────

function extractArxivId(url) {
  const match = url.match(/arxiv\.org\/(?:abs|pdf)\/(\d+\.\d+)/);
  return match ? match[1] : null;
}

async function fetchArxivTitle(arxivId) {
  try {
    const apiUrl = `http://export.arxiv.org/api/query?id_list=${arxivId}`;
    const response = await axios.get(apiUrl);
    const titleMatch = response.data.match(
      /<title[^>]*>([^<]+)<\/title>/g
    );
    if (titleMatch && titleMatch.length > 1) {
      return titleMatch[1].replace(/<\/?title[^>]*>/g, "").trim();
    }
  } catch {
    // Silently fall back to text extraction
  }
  return null;
}

function extractTitleFromText(text) {
  // Heuristic: first non-empty line is often the title
  const lines = text.split("\n").filter((l) => l.trim().length > 0);
  if (lines.length > 0) {
    const candidate = lines[0].trim();
    // Only accept if it looks like a reasonable title (< 200 chars)
    if (candidate.length > 3 && candidate.length < 200) {
      return candidate;
    }
  }
  return null;
}

module.exports = { parsePaper, detectInputType };

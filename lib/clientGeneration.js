import { Document, Packer, Paragraph, HeadingLevel, TextRun } from "docx";

function createPrompt(keyword, companyData) {
  // Purely keyword-focused prompt
  return `
📘 Website Content Writing Instructions

1️⃣ Objective
The goal is to create a high-quality, SEO-optimised website content page for the keyword: "${keyword}".
This page is designed to:
- Rank on Google for high-intent searches matching the keyword
- Convert visitors into enquiries and bookings
- Establish trust, luxury, and professionalism

2️⃣ Page-to-Keyword Rule
The main keyword must be the primary focus of this page.
Main Keyword: "${keyword}"

3️⃣ Content Length Requirements
- Minimum: 800 words
- Ideal: 1,000–1,200 words
- Content must be original, human-written, and non-AI detectable

4️⃣ Structure (Mandatory)
Please strictly follow this structure:

# [Page Title] (H1, must include exact keyword "${keyword}")

[Introduction]

## [H2] Benefits of "${keyword}"
## [H2] Service Overview
## [H2] Professional Standards
## [H2] Why Choose Us
## [H2] Book Your Service

(You may add other relevant H2s)
(Use H3s for breakdowns/lists)

[Content Body...]

[At the very bottom of the output, after all content:]

**Meta Description**
(150–160 chars, include keyword + call to action)

**Relevant keywords**
(List of 10-15 localized, high-value keywords for this topic, one per line)

5️⃣ Keyword Usage Rules
- Primary Keyword: "${keyword}" (Use in Title, H1, first 100 words, at least 2 H2s)
- Secondary Keywords: Use variations naturally
- ⚠️ Avoid keyword stuffing. Content must read naturally.

6️⃣ Content Tone & Style
- Professional, Luxury & Premium
- Confident, not salesy
- British English spelling only
- Target audience: Business executives, Corporate clients, VIP travellers, Luxury-focused customers

7️⃣ Content Must Include
- Introduction explaining the service clearly
- Benefits of the service
- Service details appropriate for "${keyword}"
- Professionalism & experience
- Strong call-to-action (booking / enquiry)

8️⃣ Calls to Action
include multiple CTAs, for example:
- "Book now"
- "Contact us for a quote"

9️⃣ Final Delivery Expectations
Provide the Full page content with proper # Heading structure, followed by Meta Description and Relevant keywords at the bottom.
`;
}

function sanitizeFilename(s) {
  return s.replace(/[^a-z0-9\-_. ]/gi, "_").slice(0, 120);
}

async function callGeminiAPI(prompt, apiKey, maxRetries = 3) {
  const retries = Number(maxRetries) || 3;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            maxOutputTokens: 4000,
            temperature: 0.2
          }
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After') || (attempt * 30); // Default to 30s * attempt

          if (attempt < retries) {
            console.log(`Rate limited. Retrying in ${retryAfter} seconds... (Attempt ${attempt}/${retries})`);
            await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
            continue;
          }

          throw new Error(`Rate limit exceeded. Please wait ${retryAfter} seconds before making more requests.`);
        }

        throw new Error(`API request failed (${response.status}): ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!text) {
        throw new Error('No content generated. Please try again with a different keyword.');
      }

      return text;

    } catch (error) {
      if (attempt === retries) {
        throw error;
      }

      // For non-429 errors, wait a bit before retrying
      if (!error.message.includes('Rate limit')) {
        await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
      }
    }
  }

  // Should not be reached, but fallback
  throw new Error('Failed to generate content after all retries.');
}

function parseMarkdownText(text) {
  if (!text) return [];
  const textRuns = [];
  const parts = text.split(/(\*\*[^*]+\*\*)/g);

  parts.forEach(part => {
    if (part.startsWith('**') && part.endsWith('**')) {
      const boldText = part.replace(/\*\*/g, '');
      textRuns.push(new TextRun({ text: boldText, bold: true, size: 22 }));
    } else if (part.trim()) {
      textRuns.push(new TextRun({ text: part, size: 22 }));
    }
  });

  return textRuns.length > 0 ? textRuns : [new TextRun({ text: text, size: 22 })];
}

function createDocumentFromText(text, keyword, companyData) {
  if (!text || typeof text !== 'string') {
    throw new Error(`Invalid content generated for "${keyword}". Received: ${typeof text}`);
  }

  const lines = text.split('\n').filter(line => line.trim());
  const sections = [];

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;

    if (line.startsWith('# ')) {
      sections.push({ type: "heading1", content: line.replace(/^# /, '') });
    } else if (line.startsWith('## ')) {
      sections.push({ type: "heading2", content: line.replace(/^## /, '') });
    } else if (line.startsWith('### ') || line.startsWith('#### ')) {
      // Handle ### and #### as bold blue text instead of headings
      const content = line.replace(/^#{3,4} /, '');
      sections.push({ type: "title", content: content });
    } else if (line.startsWith('* ') || line.startsWith('- ')) {
      const bulletText = line.replace(/^[*-] /, '');
      sections.push({ type: "list", content: [bulletText] });
    } else if (line.length > 0) {
      // Check if this looks like a key-value pair for Meta or Keywords
      if (line.startsWith('**Meta Description**') || line.startsWith('**Relevant keywords**')) {
        sections.push({ type: "title", content: line.replace(/\*\*/g, '') });
      } else {
        sections.push({ type: "paragraph", content: line });
      }
    }
  }

  const children = [];

  sections.forEach(sec => {
    const t = sec.type;
    const c = sec.content;

    if (t === "heading1") {
      children.push(new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 400, before: 200 },
        children: [new TextRun({ text: c, bold: true, font: "Arial", size: 32 })]
      }));
    } else if (t === "heading2") {
      children.push(new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 300, after: 200 },
        children: [new TextRun({ text: c, bold: true, font: "Arial", size: 28 })]
      }));
    } else if (t === "title") {
      // Format ### and #### as bold blue text (like titles)
      children.push(new Paragraph({
        spacing: { before: 300, after: 200 },
        children: [new TextRun({ text: c, bold: true, font: "Arial", size: 26, color: "0066CC" })]
      }));
    } else if (t === "paragraph") {
      const textRuns = parseMarkdownText(c);
      children.push(new Paragraph({
        spacing: { after: 240, line: 276 },
        children: textRuns
      }));
    } else if (t === "list" && Array.isArray(c)) {
      c.forEach(item => {
        const textRuns = parseMarkdownText(item);
        children.push(new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 120, before: 60 },
          children: textRuns
        }));
      });
    }
  });

  return new Document({ sections: [{ children }] });
}

export async function generateDocument(keyword, apiKey, companyData, options = {}) {
  const { maxRetries = 3, onProgress } = options;

  try {
    if (onProgress) onProgress(`Generating content for: ${keyword}`);

    const prompt = createPrompt(keyword, companyData);
    const aiResponse = await callGeminiAPI(prompt, apiKey, maxRetries);

    if (!aiResponse) {
      throw new Error("No response content derived from API.");
    }

    if (onProgress) onProgress(`Creating document for: ${keyword}`);

    const doc = createDocumentFromText(aiResponse, keyword, companyData);
    const buffer = await Packer.toBuffer(doc);
    const filename = sanitizeFilename(`${keyword}.docx`);

    return { buffer, filename };
  } catch (error) {
    throw new Error(`Failed to generate document for "${keyword}": ${error.message}`);
  }
}

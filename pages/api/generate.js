const { geminiChatCompletion } = require("../../lib/geminiClient");
const { Document, Packer, Paragraph, HeadingLevel, TextRun, PageBreak } = require("docx");

export const config = {
  api: { bodyParser: { sizeLimit: "6mb" } }
};

const FOOTER = `M25 Global Chauffeur Services
12 Deer Park Road
South Wimbledon
London SW19 3TL
Phone: +44 2071 172591
Email: info@m25chauffeur.co.uk

M25 Global Chauffeur Services – Redefining Executive Travel Across the United Kingdom.`;

function sanitizeFilename(s) {
  return s.replace(/[^a-z0-9\-_. ]/gi, "_").slice(0, 120);
}
const PROMPT_TEMPLATES = {
  airport: (k) => `Write a professional 1200+ word article for M25 Global Chauffeur Services about private chauffeur hire to "${k}". 

Write in sophisticated British English. Structure the article with clear headings and detailed paragraphs:

TITLE: Private Chauffeur Hire ${k} – Premium Travel with M25 Global Chauffeur Services

Start with a professional introduction establishing M25 Global Chauffeur Services as a Transport for London registered company serving business executives, private jet passengers, and leisure travellers.

Include these sections with detailed content:
- Luxury Chauffeur Transfers to ${k}
- Popular Routes (list specific routes from major cities)
- Why Choose M25 Global Chauffeur Services?
- 1. Prestigious Fleet of Luxury Vehicles (mention Mercedes-Benz S-Class, Range Rover Autobiography, BMW 7 Series, Rolls-Royce Phantom, Mercedes-Benz V-Class)
- 2. Professional Chauffeurs (Transport for London licensed)
- 3. 24/7 Service Availability
- 4. Personalised VIP Experience
- 5. Reliability and Safety
- Corporate and Executive Travel
- Private Jet Chauffeur Transfers
- Long-Distance Chauffeur Transfers Across the UK
- Meet-and-Greet Airport Service
- Book Your Private Chauffeur to ${k}

Write detailed, professional content for each section. Focus on luxury, reliability, and professional service.`,

  corporate: (k) => `Write a professional 1200+ word article for M25 Global Chauffeur Services about corporate travel and executive chauffeur services for "${k}". Focus on business efficiency, corporate accounts, executive travel solutions. Include Transport for London registration, fleet details (Mercedes-Benz S-Class, Range Rover Autobiography, BMW 7 Series, Rolls-Royce Phantom), and corporate account management. Write in sophisticated British English with clear headings and detailed paragraphs.`,

  wedding: (k) => `Write a professional 1200+ word article for M25 Global Chauffeur Services about wedding chauffeur services for "${k}". Focus on wedding day luxury, bridal party transport, venue transfers, special occasion services. Emphasize luxury vehicles like Rolls-Royce Phantom, Range Rover Autobiography, Mercedes-Benz S-Class. Include Transport for London registration and wedding-specific services. Write in sophisticated British English with clear headings and detailed paragraphs.`,

  privatejet: (k) => `Write a professional 1200+ word article for M25 Global Chauffeur Services about private jet chauffeur transfers for "${k}". Focus on private aviation coordination, terminal integration, VIP services, seamless air-to-ground transfers. Include fleet details, Transport for London registration, and private jet terminal coordination. Write in sophisticated British English with clear headings and detailed paragraphs.`,

  event: (k) => `Write a professional 1200+ word article for M25 Global Chauffeur Services about event chauffeur services for "${k}". Focus on special events, corporate functions, entertainment industry, VIP event transport. Include fleet details, Transport for London registration, and event coordination services. Write in sophisticated British English with clear headings and detailed paragraphs.`,

  tours: (k) => `Write a professional 1200+ word article for M25 Global Chauffeur Services about luxury sightseeing and tours for "${k}". Focus on bespoke touring, scenic routes, cultural experiences, luxury travel experiences. Include fleet details, Transport for London registration, and touring expertise. Write in sophisticated British English with clear headings and detailed paragraphs.`
};

function parseAiJson(jsonText) {
  try {
    let cleanText = jsonText.trim();
    cleanText = cleanText.replace(/```json\s*/g, '').replace(/```\s*/g, '');
    
    const firstBracket = cleanText.indexOf("[");
    const lastBracket = cleanText.lastIndexOf("]");
    
    if (firstBracket >= 0 && lastBracket > firstBracket) {
      const candidate = cleanText.slice(firstBracket, lastBracket + 1);
      const arr = JSON.parse(candidate);
      if (Array.isArray(arr) && arr.length > 0) {
        return arr;
      }
    }
    
    throw new Error("No valid JSON found");
  } catch (err) {
    console.log("JSON parsing failed, creating structured fallback");
    return createStructuredFallback(jsonText);
  }
}

function parseMarkdownText(text) {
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

function createStructuredFallback(text) {
  const lines = text.split('\n').filter(line => line.trim());
  const sections = [];
  
  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    
    if (line.startsWith('# ')) {
      sections.push({ type: "heading1", content: line.replace(/^# /, '') });
      continue;
    }
    if (line.startsWith('## ')) {
      sections.push({ type: "heading2", content: line.replace(/^## /, '') });
      continue;
    }
    
    if (line.startsWith('* ') || line.startsWith('- ')) {
      const bulletText = line.replace(/^[*-] /, '');
      sections.push({ type: "list", content: [bulletText] });
      continue;
    }
    
    if (line.includes(':') && (
      line.includes('Airport') || 
      line.includes('to ') || 
      line.includes('chauffeur') ||
      line.includes('transfer') ||
      line.includes('service')
    ) && line.length < 150) {
      sections.push({ type: "list", content: [line] });
      continue;
    }
    
    if (line.length < 100 && (
      line.includes('M25 Global Chauffeur Services') ||
      line.includes('Why Choose') ||
      line.includes('Fleet') ||
      line.includes('Chauffeur') ||
      line.includes('Transfer') ||
      line.includes('Service') ||
      line.includes('Corporate') ||
      line.includes('Private Jet') ||
      line.includes('Routes') ||
      line.includes('Book Your')
    )) {
      const cleanLine = line.replace(/^#+\s*/, '').replace(/\*\*/g, '');
      if (line.includes('M25 Global Chauffeur Services') && line.length > 50) {
        sections.push({ type: "heading1", content: cleanLine });
      } else {
        sections.push({ type: "heading2", content: cleanLine });
      }
    } else if (line.length > 20) {
      sections.push({ type: "paragraph", content: line });
    }
  }
  
  return sections.length > 0 ? sections : [{ type: "paragraph", content: text }];
}

function buildDocxFromSections(sections) {
  const children = [];
  
  sections.forEach(sec => {
    const t = sec.type;
    const c = sec.content;
    
    if (t === "heading1") {
      children.push(new Paragraph({ 
        heading: HeadingLevel.HEADING_1, 
        spacing: { after: 400, before: 200 },
        children: [new TextRun({ text: c, bold: true, size: 32 })]
      }));
    } else if (t === "heading2") {
      children.push(new Paragraph({ 
        heading: HeadingLevel.HEADING_2, 
        spacing: { before: 300, after: 200 },
        children: [new TextRun({ text: c, bold: true, size: 28 })]
      }));
    } else if (t === "paragraph") {
      const paragraphs = c.split('\n').filter(p => p.trim());
      paragraphs.forEach(para => {
        const textRuns = parseMarkdownText(para.trim());
        children.push(new Paragraph({ 
          spacing: { after: 240, line: 276 },
          children: textRuns
        }));
      });
    } else if (t === "list" && Array.isArray(c)) {
      c.forEach(item => {
        const textRuns = parseMarkdownText(item);
        children.push(new Paragraph({ 
          bullet: { level: 0 }, 
          spacing: { after: 120, before: 60 },
          children: textRuns
        }));
      });
    } else if (t === "pageBreak") {
      children.push(new Paragraph({ children: [new PageBreak()] }));
    } else {
      children.push(new Paragraph({ 
        spacing: { after: 240 },
        children: [new TextRun({ text: String(c), size: 22 })]
      }));
    }
  });
  
  return children;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).send("Method not allowed");
    return;
  }
  const { keyword, template } = req.body || {};
  if (!keyword || typeof keyword !== "string") {
    res.status(400).send("Keyword is required");
    return;
  }
  if (!template || !PROMPT_TEMPLATES[template]) {
    res.status(400).send("Valid template is required");
    return;
  }

  try {
    const prompt = PROMPT_TEMPLATES[template](keyword);
    const aiResponse = await geminiChatCompletion({
      messages: [
        { role: "system", content: "You are an expert British English copywriter, write in a refined professional tone." },
        { role: "user", content: prompt }
      ],
      max_tokens: 4000,
      temperature: 0.2
    });

    const sections = parseAiJson(aiResponse);
    
    const hasFooter = sections.some(s => typeof s.content === "string" && s.content.includes("12 Deer Park Road"));
    if (!hasFooter) {
      const footerLines = FOOTER.split('\n');
      footerLines.forEach(footerLine => {
        if (footerLine.trim()) {
          sections.push({ type: "paragraph", content: footerLine.trim() });
        }
      });
    }
    
    const hasSEO = sections.some(s => typeof s.content === "string" && s.content.toLowerCase().includes("seo keywords"));
    if (!hasSEO) {
      sections.push({ type: "paragraph", content: `${keyword} chauffeur service, executive chauffeur ${keyword}, luxury chauffeur, M25 Global Chauffeur Services London, corporate chauffeur UK, professional chauffeur company, luxury airport transfers, VIP chauffeur service, Transport for London registered chauffeur service, bespoke chauffeur service UK.` });
    }
    
    const hasTagline = sections.some(s => typeof s.content === "string" && s.content.includes("Delivering Comfort, Discretion, and Class"));
    if (!hasTagline) {
      sections.push({ type: "paragraph", content: "M25 Global Chauffeur Services – Delivering Comfort, Discretion, and Class Wherever You Travel." });
    }

    const doc = new Document({ sections: [{ children: buildDocxFromSections(sections) }] });
    const buffer = await Packer.toBuffer(doc);
    const filename = sanitizeFilename(`${keyword}-${template}.docx`);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("x-filename", filename);
    return res.status(200).send(buffer);
  } catch (err) {
    console.error("Generation error:", err);
    const msg = err?.message || String(err) || "Unknown server error";
    res.status(500).send(msg);
  }
}

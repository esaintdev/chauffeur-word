# Next.js M25 Content Generator (Gemini + DOCX) — Corrected Footer

This corrected package uses the contact details found in the user-supplied document,
specifically for "M25 Global Chauffeur Services". The generator appends this footer
to each generated document.

Footer used:
M25 Global Chauffeur Services
12 Deer Park Road
South Wimbledon
London SW19 3TL
Phone: +44 2071 172591
Email: info@m25chauffeur.co.uk

## Setup

1. Copy `.env.example` to `.env.local` and set your `GEMINI_API_KEY` and `GEMINI_API_URL`.
2. Install dependencies:
   ```
   npm install
   ```
3. Run the dev server:
   ```
   npm run dev
   ```
4. Open http://localhost:3000 and test the generator.

If you want the project changed to use different contact details, tell me which exact block to use and I will update it.

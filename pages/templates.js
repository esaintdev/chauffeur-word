import { useState } from "react";

export default function Templates() {
  return (
    <>
      <style jsx global>{`
        :root {
          /* Expert Design Palette - Solid, Flat, Minimalist */
          --bg-primary: #050505;
          --bg-secondary: #0F0F0F;
          --accent: #22c55e;
          --accent-hover: #16a34a;
          --text-primary: #FFFFFF;
          --text-secondary: #71717A;
          --border: #27272A;
          --input-bg: #0A0A0A;
          --error: #EF4444;
          --error-bg: #220505;
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          -webkit-font-smoothing: antialiased;
        }
        
        body {
          background-color: var(--bg-primary);
          min-height: 100vh;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: var(--text-primary);
        }
        
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 4rem 2rem;
          min-height: 100vh;
        }
        
        .header {
          margin-bottom: 4rem;
        }
        
        .nav {
          background-color: var(--bg-primary);
          border-bottom: 1px solid var(--border);
          padding: 1.5rem 0;
          position: sticky;
          top: 0;
          z-index: 100;
        }
        
        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .nav-logo {
          font-size: 1.1rem;
          font-weight: 600;
          color: var(--text-primary);
          letter-spacing: -0.01em;
        }
        
        .nav-links {
          display: flex;
          gap: 2rem;
          align-items: center;
        }
        
        .nav-link {
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.9rem;
          transition: color 0.2s ease;
        }
        
        .nav-link:hover {
          color: var(--text-primary);
        }
        
        .nav-link.active {
          color: var(--text-primary);
        }
        
        .title {
          font-size: 3rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 1rem;
          letter-spacing: -0.03em;
          line-height: 1.1;
        }
        
        .subtitle {
          font-size: 1.1rem;
          color: var(--text-secondary);
          line-height: 1.6;
          max-width: 600px;
          margin-top: 1rem;
        }
        
        .templates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
          margin-bottom: 3rem;
        }
        
        .template-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 2rem;
          transition: border-color 0.2s ease;
          cursor: default; /* Changed from pointer unless it's clickable */
        }
        
        .template-card:hover {
          border-color: var(--accent);
        }
        
        .template-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 1rem;
        }
        
        .template-description {
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }
        
        .template-features {
          list-style: none;
          padding: 0;
        }
        
        .template-features li {
          color: var(--text-secondary);
          margin-bottom: 0.5rem;
          padding-left: 1.5rem;
          position: relative;
        }
        
        .template-features li::before {
          content: "✓";
          position: absolute;
          left: 0;
          color: var(--accent);
          font-weight: bold;
        }
        
        .coming-soon-card {
          background: var(--input-bg);
          border: 1px dashed var(--border);
          border-radius: 6px;
          padding: 4rem 2rem;
          text-align: center;
          position: relative;
        }
        
        .coming-soon-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }
        
        .coming-soon-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 1rem;
        }
        
        .coming-soon-subtitle {
          color: var(--text-secondary);
          font-size: 1rem;
          margin-bottom: 2rem;
          max-width: 500px;
          margin-left: auto;
          margin-right: auto;
        }
        
        .coming-soon-features {
          list-style: none;
          padding: 0;
          text-align: left;
          max-width: 400px;
          margin: 0 auto;
        }
        
        .coming-soon-features li {
          color: var(--text-secondary);
          margin-bottom: 0.75rem;
          padding-left: 2rem;
          position: relative;
        }
        
        .coming-soon-features li::before {
          content: "🚀";
          position: absolute;
          left: 0;
          font-size: 0.9rem;
        }
        
        .notify-btn {
          background: var(--accent);
          color: #000;
          border: none;
          padding: 1rem 2rem;
          border-radius: 4px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease;
          margin-top: 2.5rem;
        }
        
        .notify-btn:hover {
          background: var(--accent-hover);
        }

        .info-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
          margin-bottom: 4rem;
        }
        
        .info-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 2rem;
        }
        
        .info-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 1rem;
        }
        
        .info-text {
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1.5rem;
        }
        
        .info-list {
          list-style: none;
          padding: 0;
        }
        
        .info-list li {
          color: var(--text-secondary);
          margin-bottom: 0.5rem;
          padding-left: 1.5rem;
          position: relative;
        }
        
        .info-list li::before {
          content: "✓";
          position: absolute;
          left: 0;
          color: var(--accent);
          font-weight: bold;
        }
        
        @media (max-width: 1024px) {
          .container {
            padding: 1.5rem;
          }
          .title {
            font-size: 2.5rem;
          }
          .nav-container {
            padding: 0 1.5rem;
          }
          .templates-grid {
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 1.5rem;
          }
        }
        
        @media (max-width: 768px) {
          .container {
            padding: 1rem;
          }
          .title {
            font-size: 2rem;
          }
          .subtitle {
            font-size: 1rem;
          }
          .nav-container {
            padding: 0 1rem;
            flex-direction: column;
            gap: 1rem;
          }
          .nav-links {
            flex-wrap: wrap;
            justify-content: center;
            gap: 1rem;
          }
          .nav-link {
            padding: 0.5rem 0.75rem;
            font-size: 0.9rem;
          }
          .templates-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .template-card {
            padding: 1.5rem;
          }
          .coming-soon-card {
            padding: 2rem;
          }
        }
      `}</style>

      <nav className="nav">
        <div className="nav-container">
          <div className="nav-logo">ESaintStore</div>
          <div className="nav-links">
            <a href="/" className="nav-link">Generator</a>
            <a href="/history" className="nav-link">History</a>
            <a href="/templates" className="nav-link active">Templates</a>
            <a href="https://github.com/esaintdev" target="_blank" className="nav-link">GitHub</a>
          </div>
        </div>
      </nav>

      <div className="container">
        <div className="header">
          <h1 className="title">Features & Templates</h1>
          <p className="subtitle">
            Discover the powerful features of our AI content generator and explore professional templates for any business.
          </p>
        </div>

        <div className="info-section">
          <div className="info-card">
            <h3 className="info-title">Multiple Keywords</h3>
            <p className="info-text">Batch process multiple keywords efficiently:</p>
            <ul className="info-list">
              <li>One keyword per line</li>
              <li>Comma-separated format</li>
              <li>Mixed formats supported</li>
              <li>Automatic sequential processing</li>
              <li>Individual document downloads</li>
            </ul>
          </div>

          <div className="info-card">
            <h3 className="info-title">Smart Content Generation</h3>
            <p className="info-text">AI creates unique content for any topic:</p>
            <ul className="info-list">
              <li>No repetitive templates or structures</li>
              <li>Unique content for each keyword</li>
              <li>Natural, engaging writing style</li>
              <li>Customizable company branding</li>
              <li>Dynamic contact details and taglines</li>
              <li>SEO-optimized content</li>
            </ul>
          </div>

          <div className="info-card">
            <h3 className="info-title">Multi-Company Support</h3>
            <p className="info-text">Configure for any business:</p>
            <ul className="info-list">
              <li>Customizable company name and details</li>
              <li>Dynamic footer with contact information</li>
              <li>Industry-specific content generation</li>
              <li>Personalized taglines and branding</li>
              <li>Settings saved locally in your browser</li>
              <li>Perfect for agencies and consultants</li>
            </ul>
          </div>

          <div className="info-card">
            <h3 className="info-title">Professional Formatting</h3>
            <p className="info-text">Documents formatted to perfection:</p>
            <ul className="info-list">
              <li>Microsoft Word (.docx) format</li>
              <li>Professional typography and spacing</li>
              <li>Bold blue headings for ### and ####</li>
              <li>Proper bullet points and lists</li>
              <li>Company footer with contact details</li>
              <li>SEO keyword blocks included</li>
            </ul>
          </div>

          <div className="info-card">
            <h3 className="info-title">Privacy & Security</h3>
            <p className="info-text">Your data stays secure:</p>
            <ul className="info-list">
              <li>Client-side processing only</li>
              <li>API keys stored locally in browser</li>
              <li>No data sent to our servers</li>
              <li>Company settings saved locally</li>
              <li>Complete privacy protection</li>
              <li>Works offline after initial load</li>
            </ul>
          </div>

          <div className="info-card">
            <h3 className="info-title">Easy to Use</h3>
            <p className="info-text">Simple and intuitive interface:</p>
            <ul className="info-list">
              <li>One-click document generation</li>
              <li>Real-time progress tracking</li>
              <li>Generation history and statistics</li>
              <li>Responsive design for all devices</li>
              <li>No installation required</li>
              <li>Works in any modern browser</li>
            </ul>
          </div>
        </div>

        <div className="coming-soon-card">
          <div className="coming-soon-content">
            <div className="coming-soon-icon">🚀</div>
            <h2 className="coming-soon-title">WordPress Publisher</h2>
            <p className="coming-soon-subtitle">
              Automated WordPress content publishing by ESaint
            </p>
            <ul className="coming-soon-features">
              <li>Direct WordPress integration</li>
              <li>Automated post scheduling</li>
              <li>SEO optimization tools</li>
              <li>Custom post templates</li>
              <li>Media management system</li>
              <li>Analytics and reporting</li>
            </ul>
            <button
              className="notify-btn"
              onClick={() => window.open('https://web.facebook.com/designwithesaint', '_blank')}
            >
              Get Notified on Facebook
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

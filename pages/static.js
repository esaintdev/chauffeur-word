import { useState, useEffect } from "react";
import { generateDocument } from "../lib/clientGeneration";

export default function StaticVersion() {
  const [keywords, setKeywords] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const [currentProgress, setCurrentProgress] = useState(0);
  const [totalDocuments, setTotalDocuments] = useState(0);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0 });

  useEffect(() => {
    const savedHistory = localStorage.getItem('m25-history');
    const savedStats = localStorage.getItem('m25-stats');
    const savedApiKey = localStorage.getItem('gemini-api-key');

    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedStats) setStats(JSON.parse(savedStats));
    if (savedApiKey) setApiKey(savedApiKey);
  }, []);

  useEffect(() => {
    localStorage.setItem('m25-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('m25-stats', JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    if (apiKey) {
      localStorage.setItem('gemini-api-key', apiKey);
    }
  }, [apiKey]);

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");
    setProgress("");

    if (!keywords.trim()) {
      setError("Please enter keywords or topics.");
      return;
    }

    if (!apiKey.trim()) {
      setError("Please enter your Gemini API key.");
      return;
    }

    const keywordList = keywords.split(/[,\n]/).map(k => k.trim()).filter(k => k);

    if (keywordList.length === 0) {
      setError("Please enter valid keywords.");
      return;
    }

    try {
      setLoading(true);
      setTotalDocuments(keywordList.length);
      setCurrentProgress(0);

      const batchHistory = [];

      for (let i = 0; i < keywordList.length; i++) {
        const keyword = keywordList[i];
        const progressPercent = Math.round(((i + 1) / keywordList.length) * 100);
        setCurrentProgress(progressPercent);
        setProgress(`Processing ${i + 1} of ${keywordList.length}: ${keyword}`);

        const startTime = Date.now();

        const { buffer, filename } = await generateDocument(keyword, apiKey, {}, {});

        // Download the file
        const blob = new Blob([buffer], {
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);

        const endTime = Date.now();
        const duration = Math.round((endTime - startTime) / 1000);

        batchHistory.push({
          keyword,
          filename,
          timestamp: new Date().toLocaleString(),
          duration: `${duration}s`
        });

        if (i < keywordList.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }

      setHistory(prev => [...batchHistory, ...prev]);
      setStats(prev => ({
        total: prev.total + keywordList.length,
        today: prev.today + keywordList.length
      }));

      setProgress(`✅ Completed! Generated ${keywordList.length} documents.`);
      setCurrentProgress(100);
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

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
          max-width: 900px;
          margin: 0 auto;
          padding: 4rem 2rem;
          min-height: 100vh;
        }
        
        .header {
          margin-bottom: 4rem;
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
        
        .card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 2.5rem;
          margin-bottom: 2rem;
        }
        
        .form-group {
          margin-bottom: 2rem;
        }
        
        .label {
          display: block;
          font-weight: 500;
          color: var(--text-secondary);
          margin-bottom: 0.75rem;
          font-size: 0.9rem;
        }
        
        .input, .select, .textarea {
          width: 100%;
          padding: 1rem 1.25rem;
          background: var(--input-bg);
          border: 1px solid var(--border);
          border-radius: 6px;
          color: var(--text-primary);
          font-size: 0.95rem;
          transition: border-color 0.2s ease;
          font-family: inherit;
        }
        
        .input:focus, .select:focus, .textarea:focus {
          outline: none;
          border-color: var(--accent);
        }
        
        .textarea {
          min-height: 120px;
          resize: vertical;
          line-height: 1.5;
        }
          
        .textarea::placeholder {
           color: #555;
        }
        
        .btn {
          background: var(--accent);
          color: #000;
          border: none;
          padding: 1rem 2rem;
          border-radius: 6px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.1s ease;
          width: 100%;
        }
        
        .btn:hover:not(:disabled) {
          background: var(--accent-hover);
        }
        
        .btn:active:not(:disabled) {
           transform: translateY(1px);
        }
        
        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background: #333;
          color: #666;
        }
        
        .progress {
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 1rem;
          margin-top: 1rem;
          color: var(--text-primary);
          font-weight: 500;
          text-align: center;
          font-size: 0.9rem;
        }
        
        .error {
          background: var(--error-bg);
          border: 1px solid var(--error);
          border-radius: 6px;
          padding: 1rem;
          margin-top: 1rem;
          color: var(--error);
          font-weight: 600;
          font-size: 0.9rem;
        }
        
        .warning {
          background: #2a1c00;
          border: 1px solid #78350f;
          border-radius: 6px;
          padding: 1rem;
          margin-bottom: 2rem;
          color: #fbbf24;
          font-size: 0.9rem;
          line-height: 1.5;
        }
        
        .footer {
          margin-top: 4rem;
          padding: 3rem 0;
          border-top: 1px solid var(--border);
          text-align: center;
        }
        
        .footer-text {
          color: var(--text-secondary);
          margin-bottom: 1.5rem;
          font-size: 0.9rem;
        }
        
        .made-by {
          font-weight: 600;
          color: var(--text-primary);
        }
        
        .footer-links {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        
        .footer-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          font-size: 0.9rem;
          transition: all 0.2s ease;
        }
        
        .footer-link:hover {
          color: var(--text-primary);
          border-color: var(--accent);
          background: var(--bg-primary);
        }
        
        .footer-icon {
          width: 18px;
          height: 18px;
          fill: currentColor;
        }
        
        /* Mobile and Tablet Responsive Styles */
        @media (max-width: 1024px) {
          .container {
            padding: 1.5rem;
          }
          .title {
            font-size: 2.25rem;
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
          .card {
            padding: 1.5rem;
            margin-bottom: 1.5rem;
          }
          .form-group {
            margin-bottom: 1.5rem;
          }
          .input, .select, .textarea {
            font-size: 16px; /* Prevents zoom on iOS */
          }
          .btn {
            width: 100%;
            padding: 1rem;
            font-size: 1rem;
          }
          .footer-links {
            flex-direction: column;
            gap: 1rem;
            align-items: center;
          }
          .footer-link {
            width: 100%;
            justify-content: center;
            max-width: 250px;
          }
        }
        
        @media (max-width: 480px) {
          .title {
            font-size: 1.75rem;
          }
          .card {
            padding: 1rem;
          }
          .warning {
            padding: 0.75rem;
            font-size: 0.85rem;
          }
        }
      `}</style>

      <div className="container">
        <div className="header">
          <h1 className="title">M25 Content Generator</h1>
          <p className="subtitle">
            Static version for cPanel hosting. Runs entirely in your browser.
          </p>
        </div>

        <div className="card">
          <div className="warning">
            ⚠️ <strong>API Key Required:</strong> This version runs in your browser and requires your own Gemini API key. Your key is stored locally and never sent to our servers.
          </div>

          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="label">Gemini API Key</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Gemini API key..."
                className="input"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Keywords & Topics</label>
              <textarea
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Enter your keywords here...&#10;&#10;Examples:&#10;Gatwick Airport&#10;Heathrow Airport&#10;London wedding chauffeur"
                className="textarea"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn">
              {loading ? "Generating Content..." : "Generate DOCX Files"}
            </button>
          </form>

          {progress && <div className="progress">📄 {progress}</div>}
          {error && <div className="error">⚠️ {error}</div>}
        </div>

        <footer className="footer">
          <div className="footer-text">
            <span className="made-by">Made by ESaint</span> • Crafted with passion for excellence
          </div>
          <div className="footer-links">
            <a href="https://github.com/esaintdev" target="_blank" rel="noopener noreferrer" className="footer-link">
              <svg className="footer-icon" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              GitHub
            </a>
            <a href="https://wa.me/+2348121855275" target="_blank" rel="noopener noreferrer" className="footer-link">
              <svg className="footer-icon" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
              </svg>
              Facebook
            </a>
          </div>
        </footer>
      </div>
    </>
  );
}

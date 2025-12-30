import { useState, useEffect } from "react";
import { generateDocument } from "../lib/clientGeneration";


export default function Home() {
  const [keywords, setKeywords] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const [currentProgress, setCurrentProgress] = useState(0);
  const [totalDocuments, setTotalDocuments] = useState(0);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0 });
  const [batchDelay, setBatchDelay] = useState(5);

  useEffect(() => {
    const savedHistory = localStorage.getItem('m25-history');
    const savedStats = localStorage.getItem('m25-stats');
    const savedApiKey = localStorage.getItem('gemini-api-key');

    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }

    if (savedStats) {
      setStats(JSON.parse(savedStats));
    }

    if (savedApiKey) {
      setApiKey(savedApiKey);
    }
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
      setError("Please enter your Gemini API key. Get one free at https://aistudio.google.com/");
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

        try {
          setProgress(`Processing ${i + 1} of ${keywordList.length}: ${keyword}`);

          const startTime = Date.now();

          const { buffer, filename } = await generateDocument(keyword, apiKey, {}, {
            maxRetries: 3,
            onProgress: (msg) => setProgress(`${i + 1}/${keywordList.length}: ${msg}`)
          });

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
            timestamp: new Date().toLocaleString(),
            duration: `${duration}s`
          });

          // Add delay between requests (except for the last one)
          if (i < keywordList.length - 1) {
            setProgress(`Waiting ${batchDelay} seconds before next request...`);
            await new Promise(resolve => setTimeout(resolve, batchDelay * 1000));
          }

        } catch (error) {
          console.error(`Error generating document for "${keyword}":`, error);

          // Add failed attempt to history
          batchHistory.push({
            keyword: `❌ ${keyword}`,
            timestamp: new Date().toLocaleString(),
            duration: 'Failed'
          });

          // If it's a rate limit error, show specific message
          if (error.message.includes('Rate limit')) {
            setError(`Rate limit reached for "${keyword}". ${error.message}`);
            // Continue with next keyword after a longer delay
            if (i < keywordList.length - 1) {
              setProgress(`Rate limited. Waiting 60 seconds before continuing...`);
              await new Promise(resolve => setTimeout(resolve, 60000));
            }
          } else {
            setError(`Failed to generate document for "${keyword}": ${error.message}`);
          }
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
        
        .select, .textarea {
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
        
        .select:focus, .textarea:focus {
          outline: none;
          border-color: var(--accent);
        }
        
        .textarea {
          min-height: 120px;
          resize: vertical;
          line-height: 1.5;
        }
        
        .textarea::placeholder {
          color: #444;
          line-height: 1.5;
        }
        
        .select option {
          background: var(--bg-secondary);
          color: var(--text-primary);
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
        
        .info-section {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-top: 2rem;
        }
        
        @media (max-width: 768px) {
          .info-section {
            grid-template-columns: 1fr;
          }
          .title {
            font-size: 2rem;
          }
          .container {
            padding: 2rem 1rem;
          }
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
          letter-spacing: -0.01em;
        }
        
        .info-text {
          color: var(--text-secondary);
          line-height: 1.6;
          margin-bottom: 1rem;
        }
        
        .info-list {
          list-style: none;
          padding: 0;
        }
        
        .info-list li {
          color: var(--text-secondary);
          margin-bottom: 0.75rem;
          padding-left: 1.5rem;
          position: relative;
        }
        
        .info-list li::before {
          content: "→";
          position: absolute;
          left: 0;
          color: var(--accent);
          font-weight: bold;
        }
        
        .templates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-top: 1rem;
        }
        
        .template-tag {
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: 4px;
          padding: 0.75rem;
          text-align: center;
          color: var(--text-secondary);
          font-weight: 500;
          font-size: 0.9rem;
        }
        
        .footer {
          margin-top: 6rem;
          padding: 3rem 0;
          border-top: 1px solid var(--border);
          text-align: center;
        }
        
        .footer-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
        }
        
        .footer-text {
          color: var(--text-secondary);
          font-size: 0.9rem;
        }
        
        .footer-links {
          display: flex;
          gap: 2rem;
          align-items: center;
        }
        
        @media (max-width: 640px) {
          .footer-links {
            flex-direction: column;
            gap: 1rem;
          }
        }
        
        .footer-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          text-decoration: none;
          font-weight: 500;
          transition: all 0.2s ease;
          padding: 0.5rem 1rem;
          border-radius: 6px;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          font-size: 0.9rem;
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
        
        .made-by {
          color: var(--text-primary);
          font-weight: 600;
        }
        
        .stats-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 2rem;
          margin-bottom: 2rem;
        }
        
        .stat-item {
          text-align: center;
        }
        
        .stat-number {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--text-primary);
          display: block;
          line-height: 1;
          margin-bottom: 0.5rem;
        }
        
        .stat-label {
          color: var(--text-secondary);
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 500;
        }
        
        .progress-container {
          margin: 1.5rem 0;
        }
        
        .progress-bar {
          width: 100%;
          height: 4px;
          background: var(--bg-primary);
          border-radius: 2px;
          overflow: hidden;
          margin-bottom: 0.5rem;
        }
        
        .progress-fill {
          height: 100%;
          background: var(--accent);
          border-radius: 2px;
          transition: width 0.3s ease;
        }
        
        .progress-text {
          font-size: 0.85rem;
          color: var(--text-secondary);
          text-align: center;
        }
        
        .history-section {
          margin-top: 1rem;
        }
        
        .history-table {
          width: 100%;
          border-collapse: collapse;
          border-radius: 6px;
          overflow: hidden;
        }
        
        .history-table th {
          background: var(--bg-primary);
          color: var(--text-secondary);
          padding: 1rem;
          text-align: left;
          font-weight: 600;
          font-size: 0.85rem;
          border-bottom: 1px solid var(--border);
        }
        
        .history-table td {
          padding: 1rem;
          border-bottom: 1px solid var(--border);
          color: var(--text-primary);
          font-size: 0.9rem;
        }
        
        .history-table tr:hover {
          background: rgba(255, 255, 255, 0.02);
        }
        
        .clear-history {
          background: transparent;
          border: 1px solid var(--error);
          color: var(--error);
          padding: 0.5rem 1rem;
          border-radius: 4px;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .clear-history:hover {
          background: var(--error-bg);
        }
        
        /* Mobile and Tablet Responsive Styles */
        @media (max-width: 1024px) {
          .container {
            padding: 1.5rem;
          }
          .title {
            font-size: 2.25rem;
          }
          .nav-container {
            padding: 0 1.5rem;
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
          .stats-grid {
            grid-template-columns: 1fr 1fr;
            gap: 1rem;
          }
          .footer-links {
            flex-direction: column;
            gap: 1rem;
            align-items: center;
          }
          .footer-link {
            width: 200px;
            justify-content: center;
          }
        }
        
        @media (max-width: 480px) {
          .title {
            font-size: 1.75rem;
          }
          .nav-logo {
            font-size: 1.1rem;
          }
          .nav-links {
            gap: 0.5rem;
          }
          .nav-link {
            padding: 0.4rem 0.6rem;
            font-size: 0.8rem;
          }
          .card {
            padding: 1rem;
          }
          .stats-grid {
            grid-template-columns: 1fr;
            gap: 0.75rem;
          }
          .stat-number {
            font-size: 2rem;
          }
          .stat-label {
            font-size: 0.75rem;
          }
        }
      `}</style>

      <nav className="nav">
        <div className="nav-container">
          <div className="nav-logo">ESaintStore</div>
          <div className="nav-links">
            <a href="/" className="nav-link active">Generator</a>
            <a href="/history" className="nav-link">History</a>
            <a href="/templates" className="nav-link">Templates</a>
            <a href="https://github.com/esaintdev" target="_blank" className="nav-link">GitHub</a>
          </div>
        </div>
      </nav>

      <div className="container">
        <div className="header">
          <h1 className="title">ESaintStore Content Generator</h1>
          <p className="subtitle">
            AI-powered content generation for any business.
            Create unique, high-quality documents from any keyword or topic with intelligent content generation.
          </p>
        </div>

        <div className="stats-bar">
          <div className="stat-item">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Total Generated</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.today}</div>
            <div className="stat-label">Today</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{history.length}</div>
            <div className="stat-label">History Items</div>
          </div>
        </div>

        <div className="card">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2rem'
          }}>
            <h2 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.5rem', fontWeight: 600 }}>Content Generator</h2>
          </div>

          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label className="label">Gemini API Key</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Enter your Gemini API key..."
                className="select"
                required
              />
            </div>


            <div className="form-group">
              <label className="label">Keywords & Topics</label>
              <textarea
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="Enter your keywords here...&#10;&#10;Examples:&#10;Gatwick Airport&#10;Heathrow Airport&#10;London wedding chauffeur&#10;&#10;Or comma-separated: Gatwick Airport, Heathrow Airport"
                className="textarea"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Delay Between Requests</label>
              <select
                value={batchDelay}
                onChange={(e) => setBatchDelay(Number(e.target.value))}
                className="select"
              >
                <option value={3}>3 seconds (Fast - may hit rate limits)</option>
                <option value={5}>5 seconds (Recommended)</option>
                <option value={10}>10 seconds (Safe)</option>
                <option value={15}>15 seconds (Very Safe)</option>
                <option value={30}>30 seconds (Ultra Safe)</option>
              </select>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                💡 Increase delay if you experience rate limit errors (429)
              </p>
            </div>

            <button type="submit" disabled={loading} className="btn">
              {loading ? "Generating Content..." : "Generate DOCX Files"}
            </button>
          </form>

          {loading && (
            <div className="progress-container">
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${currentProgress}%` }}
                ></div>
              </div>
              <div className="progress-text">
                {currentProgress}% Complete ({currentProgress === 100 ? totalDocuments : Math.floor((currentProgress / 100) * totalDocuments)} of {totalDocuments} documents)
              </div>
            </div>
          )}

          {progress && <div className="progress">📄 {progress}</div>}
          {error && <div className="error">⚠️ {error}</div>}
        </div>

        {history.length > 0 && (
          <div className="card" id="history">
            <div className="history-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="info-title" style={{ margin: 0 }}>Generation History</h3>
                <button
                  className="clear-history"
                  onClick={() => {
                    setHistory([]);
                    setStats({ total: 0, today: 0 });
                  }}
                >
                  Clear History
                </button>
              </div>
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Keyword</th>
                    <th>Generated</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 10).map((item, index) => (
                    <tr key={index}>
                      <td>{item.keyword}</td>
                      <td>{item.timestamp}</td>
                      <td>{item.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {history.length > 10 && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '1rem', textAlign: 'center' }}>
                  Showing latest 10 of {history.length} generations
                </p>
              )}
            </div>
          </div>
        )}


        <footer className="footer">
          <div className="footer-content">
            <div className="footer-text">
              <span className="made-by">Made by Esaint</span> • Crafted with passion for excellence
            </div>
            <div className="footer-links">
              <a
                href="https://github.com/esaintdev"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                <svg className="footer-icon" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                GitHub
              </a>
              <a
                href="https://wa.me/+2348121855275"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                <svg className="footer-icon" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.488" />
                </svg>
                WhatsApp
              </a>
              <a
                href="https://web.facebook.com/designwithesaint"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-link"
              >
                <svg className="footer-icon" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}

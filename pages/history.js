import { useState, useEffect } from "react";

export default function History() {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ total: 0, today: 0 });

  useEffect(() => {
    const savedHistory = localStorage.getItem('m25-history');
    const savedStats = localStorage.getItem('m25-stats');

    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }

    if (savedStats) {
      setStats(JSON.parse(savedStats));
    }
  }, []);

  const clearHistory = () => {
    setHistory([]);
    setStats({ total: 0, today: 0 });
    localStorage.removeItem('m25-history');
    localStorage.removeItem('m25-stats');
  };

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
        
        .card {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 2.5rem;
          margin-bottom: 2rem;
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
        
        .info-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 1rem;
          letter-spacing: -0.01em;
        }
        
        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: var(--text-secondary);
        }
        
        .empty-icon {
          font-size: 3rem;
          margin-bottom: 1.5rem;
          color: var(--border);
        }
        
        .action-link {
          display: inline-block;
          color: var(--accent);
          text-decoration: none;
          padding: 0.75rem 1.5rem;
          background: transparent;
          border: 1px solid var(--accent);
          border-radius: 4px;
          font-weight: 500;
          transition: all 0.2s;
        }
        
        .action-link:hover {
          background: var(--accent);
          color: #000;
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
          .stats-bar {
            flex-direction: column;
            gap: 1rem;
            padding: 1rem;
          }
          .card {
            padding: 1.5rem;
          }
          .history-table {
            font-size: 0.8rem;
          }
          .history-table th,
          .history-table td {
            padding: 0.5rem;
          }
          .clear-history {
            width: 100%;
            text-align: center;
            margin-top: 1rem;
          }
        }
      `}</style>

      <nav className="nav">
        <div className="nav-container">
          <div className="nav-logo">ESaintStore</div>
          <div className="nav-links">
            <a href="/" className="nav-link">Generator</a>
            <a href="/history" className="nav-link active">History</a>
            <a href="/templates" className="nav-link">Templates</a>
            <a href="https://github.com/esaintdev" target="_blank" className="nav-link">GitHub</a>
          </div>
        </div>
      </nav>

      <div className="container">
        <div className="header">
          <h1 className="title">Generation History</h1>
          <p className="subtitle">
            Track your document generation history and statistics.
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

        {history.length > 0 ? (
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
              <h3 className="info-title" style={{ margin: 0 }}>Document Generation History</h3>
              <button className="clear-history" onClick={clearHistory}>
                Clear All History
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
                {history.map((item, index) => (
                  <tr key={index}>
                    <td>{item.keyword}</td>
                    <td>{item.timestamp}</td>
                    <td>{item.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">📄</div>
              <h3 className="info-title" style={{ marginBottom: '1rem' }}>No History Yet</h3>
              <p style={{ marginBottom: '2rem' }}>Start generating documents to see your history here.</p>
              <div>
                <a href="/" className="action-link">
                  Start Generating
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

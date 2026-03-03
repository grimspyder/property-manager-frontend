import { Link } from 'react-router-dom';

interface DashboardPageProps {
  onLogout: () => void;
}

export default function DashboardPage({ onLogout }: DashboardPageProps) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{ width: '250px', background: '#f5f5f5', padding: '1rem' }} data-testid="sidebar">
        <button 
          data-testid="hamburger-menu"
          style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}
          onClick={() => {}}
        >
          ☰
        </button>
        <h2>Property Manager</h2>
        <nav>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ marginBottom: '0.5rem' }}>
              <Link to="/dashboard">Dashboard</Link>
            </li>
            <li style={{ marginBottom: '0.5rem' }}>
              <Link to="/triage/new">New Request</Link>
            </li>
            <li style={{ marginBottom: '0.5rem' }}>
              <Link to="/history">History</Link>
            </li>
          </ul>
        </nav>
        <button 
          onClick={onLogout}
          style={{ marginTop: '2rem', padding: '0.5rem 1rem' }}
        >
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, padding: '2rem' }}>
        <h1>Welcome to Dashboard</h1>
        
        {/* Stats widgets */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '2rem' }}>
          <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
            <h3>Total Requests</h3>
            <p style={{ fontSize: '2rem', margin: 0 }}>156</p>
          </div>
          <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
            <h3>Pending</h3>
            <p style={{ fontSize: '2rem', margin: 0 }}>23</p>
          </div>
          <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
            <h3>Approved</h3>
            <p style={{ fontSize: '2rem', margin: 0 }}>118</p>
          </div>
          <div style={{ border: '1px solid #ddd', padding: '1rem', borderRadius: '8px' }}>
            <h3>Rejected</h3>
            <p style={{ fontSize: '2rem', margin: 0 }}>15</p>
          </div>
        </div>

        {/* Recent activity */}
        <div style={{ marginTop: '2rem' }}>
          <h2>Recent Activity</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>REQ-001 - HVAC Repair - Pending</li>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>REQ-002 - Plumbing - Approved</li>
            <li style={{ padding: '0.5rem 0', borderBottom: '1px solid #eee' }}>REQ-003 - Electrical - Pending</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

interface HistoryPageProps {
  onLogout: () => void;
}

interface TriageItem {
  id: string;
  category: string;
  priorityLabel: string;
  status: string;
  createdAt: string;
  unitId?: string;
  reviewRequested?: boolean;
  accepted?: boolean;
}

const mockRequests = [
  { id: 'REQ-001', property: '123 Main St', category: 'HVAC', status: 'pending', priority: 'high', date: '2026-02-27' },
  { id: 'REQ-002', property: '456 Oak Ave', category: 'Plumbing', status: 'approved', priority: 'medium', date: '2026-02-26' },
  { id: 'REQ-003', property: '789 Pine Rd', category: 'Electrical', status: 'pending', priority: 'low', date: '2026-02-25' },
  { id: 'REQ-004', property: '123 Main St', category: 'General', status: 'rejected', priority: 'medium', date: '2026-02-24' },
  { id: 'REQ-005', property: '456 Oak Ave', category: 'HVAC', status: 'approved', priority: 'high', date: '2026-02-23' },
];

export default function HistoryPage({ onLogout }: HistoryPageProps) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [realRequests, setRealRequests] = useState<TriageItem[]>([]);

  // Load real triage data from localStorage
  useEffect(() => {
    const history = JSON.parse(localStorage.getItem('triageHistory') || '[]');
    const reviewQueue = JSON.parse(localStorage.getItem('reviewQueue') || '[]');
    
    // Also scan localStorage for any triage-* items
    const items: TriageItem[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('triage-')) {
        try {
          const data = JSON.parse(localStorage.getItem(key) || '{}');
          items.push({
            id: data.id || key.replace('triage-', ''),
            category: data.category || 'Unknown',
            priorityLabel: data.priorityLabel || 'medium',
            status: data.status || 'pending',
            createdAt: data.reviewRequestedAt || data.acceptedAt || new Date().toISOString(),
            unitId: data.unitId,
            reviewRequested: data.reviewRequested,
            accepted: data.accepted
          });
        } catch (e) {
          // Skip invalid items
        }
      }
    }
    
    setRealRequests(items);
  }, []);

  // Combine real and mock requests
  const allRequests = [
    ...realRequests.map(r => ({
      id: r.id,
      property: r.unitId || 'Unknown Property',
      category: r.category,
      status: r.status,
      priority: r.priorityLabel.toLowerCase(),
      date: r.createdAt.split('T')[0]
    })),
    ...mockRequests
  ];

  const filteredRequests = allRequests.filter(req => {
    const matchesSearch = !searchTerm || 
      req.property.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || req.status === statusFilter;
    const matchesPriority = !priorityFilter || req.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sortedRequests = [...filteredRequests].sort((a, b) => {
    const dateA = new Date(a.date).getTime();
    const dateB = new Date(b.date).getTime();
    return sortAsc ? dateA - dateB : dateB - dateA;
  });

  const handleSort = () => {
    setSortAsc(!sortAsc);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id)
        : [...prev, id]
    );
  };

  const handleRowClick = (id: string) => {
    // Navigate to the triage results page for this ID
    if (id.startsWith('trg-') || localStorage.getItem(`triage-${id}`)) {
      navigate(`/triage/results/${id}`);
    } else {
      alert(`Request Details for ${id} (mock data - no details available)`);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{ width: '250px', background: '#f5f5f5', padding: '1rem' }}>
        <h2>Property Manager</h2>
        <nav>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            <li><Link to="/dashboard">Dashboard</Link></li>
            <li><Link to="/triage/new">New Request</Link></li>
            <li><Link to="/history">History</Link></li>
          </ul>
        </nav>
        <button onClick={onLogout} style={{ marginTop: '2rem' }}>Logout</button>
      </aside>

      <main style={{ flex: 1, padding: '2rem' }}>
        <h1>Request History</h1>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <input
            type="text"
            name="search"
            placeholder="Search requests..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ padding: '0.5rem', minWidth: '200px' }}
          />
          
          <select
            name="status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{ padding: '0.5rem' }}
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            name="priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            style={{ padding: '0.5rem' }}
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="emergency">Emergency</option>
          </select>
        </div>

        {/* Bulk Actions */}
        {selectedIds.length > 0 && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: '#fff3cd', borderRadius: '4px' }}>
            <strong>Bulk Actions:</strong> {selectedIds.length} item(s) selected
          </div>
        )}

        {/* Table */}
        <div style={{ marginTop: '1rem', overflowX: 'auto' }} data-testid="request-list">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}></th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>ID</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Property</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Category</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Status</th>
                <th style={{ padding: '0.5rem', textAlign: 'left' }}>Priority</th>
                <th 
                  style={{ padding: '0.5rem', textAlign: 'left', cursor: 'pointer' }} 
                  onClick={handleSort}
                >
                  Date {sortAsc ? '↑' : '↓'}
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '2rem', textAlign: 'center' }}>
                    No requests found
                  </td>
                </tr>
              ) : (
                sortedRequests.map(req => (
                  <tr 
                    key={req.id} 
                    onClick={() => handleRowClick(req.id)}
                    style={{ cursor: 'pointer', borderBottom: '1px solid #eee' }}
                    data-testid="request-row"
                  >
                    <td style={{ padding: '0.5rem' }}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(req.id)}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleSelect(req.id);
                        }}
                      />
                    </td>
                    <td style={{ padding: '0.5rem' }}>{req.id}</td>
                    <td style={{ padding: '0.5rem' }}>{req.property}</td>
                    <td style={{ padding: '0.5rem' }}>{req.category}</td>
                    <td style={{ padding: '0.5rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '4px',
                        background: req.status === 'pending' ? '#fff3cd' : 
                                   req.status === 'approved' ? '#d4edda' : '#f8d7da'
                      }}>
                        {req.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.5rem' }}>{req.priority}</td>
                    <td style={{ padding: '0.5rem' }}>{req.date}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {sortedRequests.length > 0 && (
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }} data-testid="pagination">
            <button 
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              style={{ padding: '0.5rem' }}
            >
              First
            </button>
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{ padding: '0.5rem' }}
            >
              Previous
            </button>
            <span>Page {currentPage}</span>
            <button 
              onClick={() => setCurrentPage(p => p + 1)}
              style={{ padding: '0.5rem' }}
            >
              Next
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

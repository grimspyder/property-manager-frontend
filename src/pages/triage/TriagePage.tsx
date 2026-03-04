import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

interface TriagePageProps {
  onLogout: () => void;
  resultsMode?: boolean;
}

interface TriageResult {
  id: string;
  category: string;
  priority: number;
  priorityLabel: string;
  reasoning: string;
  estimatedCost: string;
  suggestedContractor: string;
  recommendedResponseTime: string;
  requiresImmediateAttention: boolean;
  safetyFlags: string[];
}

export default function TriagePage({ onLogout, resultsMode }: TriagePageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [property, setProperty] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [loading, setLoading] = useState(false);

  // Fetch triage result when in results mode
  useEffect(() => {
    if (resultsMode && id) {
      // For now, use the result from navigation state or localStorage
      const stored = localStorage.getItem(`triage-${id}`);
      if (stored) {
        setTriageResult(JSON.parse(stored));
      }
    }
  }, [resultsMode, id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setUploadedFiles([...uploadedFiles, ...newFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!property) newErrors.property = 'Property is required';
    if (!description) newErrors.description = 'Description is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Submit to backend API
    try {
      const response = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: description,
          propertyType: 'apartment',
          unitId: property,
          additionalContext: `Category: ${category}, Priority: ${priority}`
        })
      });

      if (response.ok) {
        const result = await response.json();
        // Store result for display on results page
        localStorage.setItem(`triage-${result.id}`, JSON.stringify(result));
        setSubmitted(true);
        // Navigate to results page with the triage ID
        setTimeout(() => {
          navigate(`/triage/results/${result.id}`);
        }, 1500);
      } else {
        setErrors({ general: 'Failed to submit request. Please try again.' });
      }
    } catch (error) {
      setErrors({ general: 'Network error. Please check connection.' });
    }
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  const handleAccept = () => {
    if (triageResult) {
      // Mark as accepted in localStorage
      const acceptedItem = {
        ...triageResult,
        accepted: true,
        acceptedAt: new Date().toISOString(),
        status: 'approved'
      };
      localStorage.setItem(`triage-${triageResult.id}`, JSON.stringify(acceptedItem));
      
      // Add to approved history
      const history = JSON.parse(localStorage.getItem('triageHistory') || '[]');
      history.unshift({
        id: triageResult.id,
        category: triageResult.category,
        priority: triageResult.priorityLabel,
        status: 'approved',
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('triageHistory', JSON.stringify(history));
      
      alert('Classification accepted and saved to history.');
      
      // Navigate to history
      setTimeout(() => {
        navigate('/history');
      }, 1000);
    }
  };

  const handleRequestReview = () => {
    if (triageResult) {
      // Mark for review in localStorage
      const reviewItem = {
        ...triageResult,
        reviewRequested: true,
        reviewRequestedAt: new Date().toISOString(),
        status: 'pending_review'
      };
      localStorage.setItem(`triage-${triageResult.id}`, JSON.stringify(reviewItem));
      
      // Add to history/review queue
      const reviewQueue = JSON.parse(localStorage.getItem('reviewQueue') || '[]');
      reviewQueue.push({
        id: triageResult.id,
        category: triageResult.category,
        priority: triageResult.priorityLabel,
        requestedAt: new Date().toISOString()
      });
      localStorage.setItem('reviewQueue', JSON.stringify(reviewQueue));
      
      alert('Review requested. This triage has been flagged for manual review and added to the review queue.');
      
      // Navigate to history page to see it in the list
      setTimeout(() => {
        navigate('/history');
      }, 1000);
    }
  };

  // Results mode
  if (resultsMode && id) {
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
          <h1>AI Classification Results</h1>
          
          {!triageResult ? (
            <div style={{ marginTop: '2rem', padding: '1rem', background: '#fff3cd', borderRadius: '8px' }}>
              Loading results...
            </div>
          ) : (
            <div style={{ marginTop: '2rem', border: '1px solid #ddd', padding: '2rem', borderRadius: '8px' }}>
              <h2>AI Classification</h2>
              <p><strong>Request ID:</strong> {triageResult.id}</p>
              <p><strong>Category:</strong> {triageResult.category}</p>
              <p><strong>Priority:</strong> {triageResult.priorityLabel} ({triageResult.priority}/10)</p>
              <p><strong>Estimated Cost:</strong> {triageResult.estimatedCost}</p>
              <p><strong>Response Time:</strong> {triageResult.recommendedResponseTime}</p>
              {triageResult.requiresImmediateAttention && (
                <p style={{ color: 'red', fontWeight: 'bold' }}>⚠️ Requires Immediate Attention</p>
              )}
              <p><strong>Reasoning:</strong> {triageResult.reasoning}</p>
              
              {triageResult.safetyFlags && triageResult.safetyFlags.length > 0 && (
                <>
                  <h3>Safety Flags</h3>
                  <ul>
                    {triageResult.safetyFlags.map((flag, idx) => (
                      <li key={idx}>{flag}</li>
                    ))}
                  </ul>
                </>
              )}

              <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                <button onClick={handleAccept} style={{ padding: '0.75rem 1.5rem' }}>
                  Accept
                </button>
                <button onClick={handleRequestReview} style={{ padding: '0.75rem 1.5rem' }}>
                  Request Review
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // Create request form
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
        <h1>Create Triage Request</h1>

        {submitted ? (
          <div style={{ padding: '1rem', background: '#d4edda', borderRadius: '8px', marginTop: '1rem' }}>
            Request submitted successfully!
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ marginTop: '2rem', maxWidth: '600px' }}>
            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="property" style={{ display: 'block', marginBottom: '0.5rem' }}>
                Property *
              </label>
              <select
                id="property"
                name="property"
                value={property}
                onChange={(e) => setProperty(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', minHeight: '44px' }}
              >
                <option value="">Select a property</option>
                <option value="123 Main St">123 Main St</option>
                <option value="456 Oak Ave">456 Oak Ave</option>
                <option value="789 Pine Rd">789 Pine Rd</option>
              </select>
              {errors.property && <span style={{ color: 'red' }}>{errors.property}</span>}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="category" style={{ display: 'block', marginBottom: '0.5rem' }}>
                Category
              </label>
              <select
                id="category"
                name="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', minHeight: '44px' }}
              >
                <option value="">Select category</option>
                <option value="HVAC">HVAC</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Electrical">Electrical</option>
                <option value="General">General</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="description" style={{ display: 'block', marginBottom: '0.5rem' }}>
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                style={{ width: '100%', padding: '0.5rem', minHeight: '44px' }}
              />
              {errors.description && <span style={{ color: 'red' }}>{errors.description}</span>}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="priority" style={{ display: 'block', marginBottom: '0.5rem' }}>
                Priority
              </label>
              <select
                id="priority"
                name="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                style={{ width: '100%', padding: '0.5rem', minHeight: '44px' }}
              >
                <option value="">Select priority</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="emergency">Emergency</option>
              </select>
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label htmlFor="photos" style={{ display: 'block', marginBottom: '0.5rem' }}>
                Photos
              </label>
              <input
                id="photos"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                style={{ width: '100%' }}
              />
              {uploadedFiles.length > 0 && (
                <ul style={{ marginTop: '0.5rem', listStyle: 'none', padding: 0 }}>
                  {uploadedFiles.map((file, index) => (
                    <li key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', background: '#f5f5f5', marginBottom: '0.25rem' }}>
                      <span>{file.name}</span>
                      <button type="button" onClick={() => handleRemoveFile(index)}>Remove</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div style={{ display: 'flex', gap: '1rem' }}>
              <button type="submit" style={{ padding: '0.75rem 1.5rem' }}>
                Submit Request
              </button>
              <button type="button" onClick={handleCancel} style={{ padding: '0.75rem 1.5rem' }}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}

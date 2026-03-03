import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';

interface TriagePageProps {
  onLogout: () => void;
  resultsMode?: boolean;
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files);
      setUploadedFiles([...uploadedFiles, ...newFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(uploadedFiles.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!property) newErrors.property = 'Property is required';
    if (!description) newErrors.description = 'Description is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Mock submission
    setSubmitted(true);
    setTimeout(() => {
      navigate('/history');
    }, 1500);
  };

  const handleCancel = () => {
    navigate('/dashboard');
  };

  const handleAccept = () => {
    alert('Classification accepted');
  };

  const handleRequestReview = () => {
    alert('Review requested');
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
          
          <div style={{ marginTop: '2rem', border: '1px solid #ddd', padding: '2rem', borderRadius: '8px' }}>
            <h2>AI Classification</h2>
            <p><strong>Category:</strong> HVAC Repair</p>
            <p><strong>Confidence:</strong> 92%</p>
            <p><strong>Recommended Priority:</strong> High</p>
            <p><strong>Reasoning:</strong> Temperature complaint in summer months typically indicates urgent HVAC issues.</p>
            
            <h3>Suggested Actions</h3>
            <ul>
              <li>Check refrigerant levels</li>
              <li>Inspect thermostat settings</li>
              <li>Schedule professional HVAC inspection</li>
            </ul>

            <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
              <button onClick={handleAccept} style={{ padding: '0.75rem 1.5rem' }}>
                Accept
              </button>
              <button onClick={handleRequestReview} style={{ padding: '0.75rem 1.5rem' }}>
                Request Review
              </button>
            </div>
          </div>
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

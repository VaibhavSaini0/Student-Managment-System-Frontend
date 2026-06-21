import React, { useState, useEffect } from 'react';
import StudentList from './components/StudentList';
import StudentDetails from './components/StudentDetails';
import StudentForm from './components/StudentForm';

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toasts, setToasts] = useState([]);
  const [dbConnected, setDbConnected] = useState(false);
  const [totalStudentsCount, setTotalStudentsCount] = useState(0);

  // Health and stats checking
  const checkSystemStats = async () => {
    try {
      // Check backend health
      const healthRes = await fetch(`${API_BASE_URL}/health`);
      if (healthRes.ok) {
        setDbConnected(true);
      } else {
        setDbConnected(false);
      }

      // Check total student count using page limit=1
      const studentRes = await fetch(`${API_BASE_URL}/students?page=1&limit=1`);
      if (studentRes.ok) {
        const result = await studentRes.json();
        setTotalStudentsCount(result.pagination?.total || 0);
      }
    } catch (err) {
      console.error('System health check failed:', err);
      setDbConnected(false);
    }
  };

  useEffect(() => {
    checkSystemStats();
    const interval = setInterval(checkSystemStats, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [refreshTrigger]);

  // Toast System Helper
  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    // Auto-remove toast after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleRefresh = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="app-container">
      {/* Dynamic Toast Notifications */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <span style={{ fontSize: '1.25rem' }}>
              {t.type === 'success' ? '✓' : '⚠'}
            </span>
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="app-header">
        <div className="brand-section">
          <div className="brand-icon">Z</div>
          <div className="brand-title">
            <h1>Zeerostock Academy</h1>
            <p>Unified Student & Marks Management Suite</p>
          </div>
        </div>
        
        {/* Status Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span 
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: dbConnected ? '#10b981' : '#ef4444',
              display: 'inline-block',
              boxShadow: dbConnected ? '0 0 8px #10b981' : '0 0 8px #ef4444'
            }}
          />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            {dbConnected ? 'API Connected' : 'Database Offline'}
          </span>
        </div>
      </header>

      {/* Dashboard Metrics Grid */}
      <section className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Enrolled Students</span>
          <span className="metric-value">{totalStudentsCount}</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">System Performance</span>
          <span className="metric-value" style={{ background: 'linear-gradient(to right, #6366f1, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>99.9%</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Academic Terms</span>
          <span className="metric-value">Active</span>
        </div>
      </section>

      {/* Main Grid Layout */}
      <main className="main-layout-grid">
        {/* Left Column - Student Directory List */}
        <StudentList
          selectedStudentId={selectedStudentId}
          onSelectStudent={setSelectedStudentId}
          onAddStudent={() => setShowAddStudent(true)}
          onEditStudent={setEditingStudent}
          refreshTrigger={refreshTrigger}
          showToast={showToast}
        />

        {/* Right Column - Student Details Panel */}
        {selectedStudentId ? (
          <StudentDetails
            studentId={selectedStudentId}
            onClose={() => setSelectedStudentId(null)}
            onStudentDeleted={() => setSelectedStudentId(null)}
            showToast={showToast}
          />
        ) : (
          <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '3rem 2rem', borderStyle: 'dashed', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
            <div 
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.03)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.5rem',
                color: 'var(--text-muted)',
                marginBottom: '1rem',
                border: '1px solid var(--border-color)'
              }}
            >
              🔍
            </div>
            <h4 style={{ color: '#fff', fontSize: '1.15rem', marginBottom: '0.5rem', fontWeight: 600 }}>No Student Selected</h4>
            <p style={{ fontSize: '0.875rem', maxWidth: '280px' }}>
              Click "View" or click any row in the directory list to load the student's marksheet dossier.
            </p>
          </div>
        )}
      </main>

      {/* Modals for Create/Edit */}
      {showAddStudent && (
        <StudentForm
          onClose={() => setShowAddStudent(false)}
          onSuccess={() => {
            setShowAddStudent(false);
            handleRefresh();
          }}
          showToast={showToast}
        />
      )}

      {editingStudent && (
        <StudentForm
          student={editingStudent}
          onClose={() => setEditingStudent(null)}
          onSuccess={() => {
            setEditingStudent(null);
            handleRefresh();
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}

export default App;

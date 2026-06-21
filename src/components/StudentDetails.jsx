import React, { useState, useEffect } from 'react';
import MarksForm from './MarksForm';

const API_BASE_URL = 'http://localhost:5000/api';

const StudentDetails = ({ studentId, onClose, onStudentDeleted, showToast }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddMarks, setShowAddMarks] = useState(false);
  const [editingMark, setEditingMark] = useState(null);

  const fetchStudentDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/students/${studentId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch student details');
      }
      const data = await response.json();
      setStudent(data);
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      fetchStudentDetails();
    }
  }, [studentId]);

  const handleDeleteMark = async (markId) => {
    if (!window.confirm('Are you sure you want to delete this mark record?')) return;

    try {
      const response = await fetch(`${API_BASE_URL}/marks/${markId}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete mark');
      }

      showToast('Mark record deleted successfully', 'success');
      fetchStudentDetails(); // Refresh list
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="dashboard-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
        <div style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Loading student details...</div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="dashboard-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px' }}>
        <div style={{ fontSize: '1.25rem', color: 'var(--text-danger)' }}>Student not found.</div>
      </div>
    );
  }

  // Calculate academic stats
  const marks = student.marks || [];
  const totalSubjects = marks.length;
  
  let totalScore = 0;
  let totalMaxScore = 0;
  
  marks.forEach(m => {
    totalScore += parseFloat(m.score);
    totalMaxScore += parseFloat(m.max_score);
  });

  const averagePercentage = totalMaxScore > 0 
    ? Math.round((totalScore / totalMaxScore) * 100) 
    : 0;

  // Grade helper
  const getLetterGrade = (pct) => {
    if (pct >= 90) return { grade: 'A+', color: '#10b981' };
    if (pct >= 80) return { grade: 'A', color: '#34d399' };
    if (pct >= 70) return { grade: 'B', color: '#6366f1' };
    if (pct >= 60) return { grade: 'C', color: '#f59e0b' };
    if (pct >= 50) return { grade: 'D', color: '#fb923c' };
    return { grade: 'F', color: '#ef4444' };
  };

  const { grade: letterGrade, color: gradeColor } = getLetterGrade(averagePercentage);

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h3 className="card-title">
          <span className="brand-icon" style={{ width: '32px', height: '32px', fontSize: '0.9rem', borderRadius: '8px' }}>S</span>
          Student Dossier
        </h3>
        <button className="btn btn-secondary btn-small" onClick={onClose}>
          Close Panel
        </button>
      </div>

      <div className="profile-summary" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Info Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{student.first_name} {student.last_name}</h2>
          <span className="student-badge" style={{ alignSelf: 'flex-start' }}>Roll No: {student.roll_number}</span>
        </div>

        <div className="details-box">
          <div className="detail-item">
            <span className="detail-label">Email</span>
            <span className="detail-value" style={{ fontSize: '0.9rem' }}>{student.email}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Class</span>
            <span className="detail-value">{student.class}</span>
          </div>
        </div>

        {/* Performance summary if marks exist */}
        {totalSubjects > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <div className="stats-circle-container">
              <div className="stats-circle" style={{ '--pct': `${averagePercentage}%` }}>
                <span className="stats-pct" style={{ color: gradeColor }}>{averagePercentage}%</span>
                <span className="stats-desc">Overall Avg</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>GRADE</span>
                <h4 style={{ fontSize: '1.75rem', fontWeight: 800, color: gradeColor }}>{letterGrade}</h4>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>TOTAL MARKS</span>
                <p style={{ fontWeight: 600 }}>{totalScore.toFixed(1)} / {totalMaxScore.toFixed(0)}</p>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>COURSES</span>
                <p style={{ fontWeight: 600 }}>{totalSubjects} subjects graded</p>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: '1.5rem', background: 'rgba(255, 255, 255, 0.02)', borderRadius: '12px', border: '1px dashed var(--border-color)', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            No grades entered for this student yet.
          </div>
        )}

        {/* Marks Table Section */}
        <div style={{ marginTop: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Subject Grades</h4>
            <button className="btn btn-primary btn-small" onClick={() => setShowAddMarks(true)}>
              + Add Score
            </button>
          </div>

          {totalSubjects > 0 && (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Term</th>
                    <th>Score</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m) => {
                    const pct = Math.round((m.score / m.max_score) * 100);
                    return (
                      <tr key={m.id}>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <span className="subject-tag">{m.subject}</span>
                          </div>
                        </td>
                        <td>
                          <span className="term-badge">{m.term}</span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>
                            {m.score} <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 400 }}>/ {m.max_score}</span>
                          </div>
                          <div style={{ fontSize: '0.75rem', color: pct >= 50 ? '#34d399' : '#f87171' }}>
                            ({pct}%)
                          </div>
                        </td>
                        <td className="action-cell">
                          <button 
                            className="btn btn-secondary btn-small" 
                            style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}
                            onClick={() => setEditingMark(m)}
                          >
                            Edit
                          </button>
                          <button 
                            className="btn btn-danger btn-small" 
                            style={{ padding: '0.3rem 0.5rem', fontSize: '0.75rem' }}
                            onClick={() => handleDeleteMark(m.id)}
                          >
                            Del
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Marks Form Modals */}
      {showAddMarks && (
        <MarksForm
          studentId={student.id}
          onClose={() => setShowAddMarks(false)}
          onSuccess={() => {
            setShowAddMarks(false);
            fetchStudentDetails();
          }}
          showToast={showToast}
        />
      )}

      {editingMark && (
        <MarksForm
          studentId={student.id}
          mark={editingMark}
          onClose={() => setEditingMark(null)}
          onSuccess={() => {
            setEditingMark(null);
            fetchStudentDetails();
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
};

export default StudentDetails;

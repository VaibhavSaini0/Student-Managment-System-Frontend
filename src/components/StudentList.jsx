import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

const StudentList = ({ onSelectStudent, selectedStudentId, onAddStudent, onEditStudent, refreshTrigger, showToast }) => {
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { page, limit } = pagination;
      const response = await fetch(`${API_BASE_URL}/students?page=${page}&limit=${limit}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve students list');
      }
      const result = await response.json();
      setStudents(result.data || []);
      setPagination(prev => ({
        ...prev,
        ...result.pagination
      }));
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [pagination.page, pagination.limit, refreshTrigger]);

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleLimitChange = (e) => {
    const newLimit = parseInt(e.target.value, 10);
    setPagination(prev => ({ ...prev, limit: newLimit, page: 1 }));
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation(); // Avoid selecting the row when clicking delete
    if (!window.confirm('Are you sure you want to delete this student? All associated grades will be permanently deleted.')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/students/${id}`, {
        method: 'DELETE',
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete student');
      }

      showToast('Student deleted successfully', 'success');
      
      // If the currently viewed student is deleted, clear selection
      if (selectedStudentId === id) {
        onSelectStudent(null);
      }

      // If we deleted the last item on the page, go back a page if possible
      if (students.length === 1 && pagination.page > 1) {
        setPagination(prev => ({ ...prev, page: prev.page - 1 }));
      } else {
        fetchStudents();
      }
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    }
  };

  // Create page numbers array
  const pageNumbers = [];
  for (let i = 1; i <= pagination.totalPages; i++) {
    pageNumbers.push(i);
  }

  return (
    <div className="dashboard-card">
      <div className="card-header">
        <h3 className="card-title">
          <span className="brand-icon" style={{ width: '32px', height: '32px', fontSize: '0.9rem', borderRadius: '8px' }}>R</span>
          Student Directory
        </h3>
        <button className="btn btn-primary" onClick={onAddStudent}>
          + Add Student
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        <div>
          Show{' '}
          <select 
            className="page-size-selector" 
            value={pagination.limit} 
            onChange={handleLimitChange}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>{' '}
          records per page
        </div>
        <div>
          Total Records: <strong style={{ color: '#fff' }}>{pagination.total}</strong>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-secondary)' }}>
          Loading directory records...
        </div>
      ) : students.length === 0 ? (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', border: '1px dashed var(--border-color)', borderRadius: '12px', color: 'var(--text-secondary)' }}>
          No student records found. Add a student to get started.
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Email Address</th>
                <th>Class</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const isSelected = selectedStudentId === student.id;
                return (
                  <tr 
                    key={student.id} 
                    className="student-row"
                    onClick={() => onSelectStudent(student.id)}
                    style={{
                      background: isSelected ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                      borderLeft: isSelected ? '4px solid #6366f1' : '4px solid transparent'
                    }}
                  >
                    <td>
                      <span className="student-badge">{student.roll_number}</span>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {student.first_name} {student.last_name}
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {student.email}
                    </td>
                    <td>
                      {student.class}
                    </td>
                    <td className="action-cell">
                      <button 
                        className="btn btn-secondary btn-small"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectStudent(student.id);
                        }}
                      >
                        View
                      </button>
                      <button 
                        className="btn btn-secondary btn-small"
                        style={{ borderColor: 'rgba(168, 85, 247, 0.3)' }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditStudent(student);
                        }}
                      >
                        Edit
                      </button>
                      <button 
                        className="btn btn-danger btn-small"
                        onClick={(e) => handleDelete(e, student.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      {!loading && students.length > 0 && (
        <div className="pagination-controls">
          <div className="pagination-info">
            Showing Page <strong>{pagination.page}</strong> of <strong>{pagination.totalPages}</strong>
          </div>
          <div className="pagination-buttons">
            <button 
              className="pagination-btn"
              disabled={pagination.page === 1}
              onClick={() => handlePageChange(pagination.page - 1)}
            >
              &laquo;
            </button>
            {pageNumbers.map(num => (
              <button
                key={num}
                className={`pagination-btn ${pagination.page === num ? 'active' : ''}`}
                onClick={() => handlePageChange(num)}
              >
                {num}
              </button>
            ))}
            <button 
              className="pagination-btn"
              disabled={pagination.page === pagination.totalPages}
              onClick={() => handlePageChange(pagination.page + 1)}
            >
              &raquo;
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;

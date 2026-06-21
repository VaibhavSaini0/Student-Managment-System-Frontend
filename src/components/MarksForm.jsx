import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

const MarksForm = ({ studentId, mark, onClose, onSuccess, showToast }) => {
  const [formData, setFormData] = useState({
    subject: '',
    score: '',
    max_score: '100.00',
    term: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (mark) {
      setFormData({
        subject: mark.subject || '',
        score: mark.score || '',
        max_score: mark.max_score || '100.00',
        term: mark.term || '',
      });
    }
  }, [mark]);

  const validate = () => {
    const newErrors = {};
    if (!formData.subject.trim()) newErrors.subject = 'Subject name is required';
    if (!formData.term.trim()) newErrors.term = 'Academic term is required';

    const parsedScore = parseFloat(formData.score);
    const parsedMaxScore = parseFloat(formData.max_score);

    if (formData.score === '' || isNaN(parsedScore) || parsedScore < 0) {
      newErrors.score = 'Score must be a positive number';
    }

    if (formData.max_score === '' || isNaN(parsedMaxScore) || parsedMaxScore <= 0) {
      newErrors.max_score = 'Max score must be greater than 0';
    }

    if (!isNaN(parsedScore) && !isNaN(parsedMaxScore) && parsedScore > parsedMaxScore) {
      newErrors.score = 'Score cannot exceed Max Score';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    
    // If we have a 'mark' prop, we are editing: PUT /api/marks/:id
    // Otherwise, we are adding: POST /api/students/:studentId/marks
    const url = mark 
      ? `${API_BASE_URL}/marks/${mark.id}` 
      : `${API_BASE_URL}/students/${studentId}/marks`;
    const method = mark ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subject: formData.subject.trim(),
          score: parseFloat(formData.score),
          max_score: parseFloat(formData.max_score),
          term: formData.term.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      showToast(
        mark 
          ? 'Marks updated successfully!' 
          : 'Marks added successfully!',
        'success'
      );
      onSuccess();
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
      if (err.message.includes('already exist') || err.message.includes('unique')) {
        setErrors((prev) => ({ 
          ...prev, 
          subject: 'Marks already exist for this subject & term combination',
          term: 'Check duplicate subject/term combination'
        }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>&times;</button>
        <h2 className="card-title" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
          {mark ? 'Edit Subject Marks' : 'Add Subject Marks'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="subject">Subject Name</label>
            <input
              type="text"
              id="subject"
              name="subject"
              className="form-control"
              placeholder="e.g. Mathematics"
              value={formData.subject}
              onChange={handleChange}
              list="subjects-list"
            />
            <datalist id="subjects-list">
              <option value="Mathematics" />
              <option value="Physics" />
              <option value="Chemistry" />
              <option value="Biology" />
              <option value="English" />
              <option value="History" />
              <option value="Geography" />
              <option value="Computer Science" />
            </datalist>
            {errors.subject && <span className="form-error">{errors.subject}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="term">Academic Term</label>
            <input
              type="text"
              id="term"
              name="term"
              className="form-control"
              placeholder="e.g. Term 1"
              value={formData.term}
              onChange={handleChange}
              list="terms-list"
            />
            <datalist id="terms-list">
              <option value="Term 1" />
              <option value="Term 2" />
              <option value="Mid Term" />
              <option value="Final Exam" />
            </datalist>
            {errors.term && <span className="form-error">{errors.term}</span>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="score">Marks Obtained</label>
              <input
                type="number"
                id="score"
                name="score"
                step="0.01"
                className="form-control"
                placeholder="e.g. 85.5"
                value={formData.score}
                onChange={handleChange}
              />
              {errors.score && <span className="form-error">{errors.score}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="max_score">Maximum Marks</label>
              <input
                type="number"
                id="max_score"
                name="max_score"
                step="0.01"
                className="form-control"
                placeholder="e.g. 100"
                value={formData.max_score}
                onChange={handleChange}
              />
              {errors.max_score && <span className="form-error">{errors.max_score}</span>}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : mark ? 'Save Changes' : 'Add Marks'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MarksForm;

import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api';

const StudentForm = ({ student, onClose, onSuccess, showToast }) => {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    roll_number: '',
    class: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (student) {
      setFormData({
        first_name: student.first_name || '',
        last_name: student.last_name || '',
        email: student.email || '',
        roll_number: student.roll_number || '',
        class: student.class || '',
      });
    }
  }, [student]);

  const validate = () => {
    const newErrors = {};
    if (!formData.first_name.trim()) newErrors.first_name = 'First name is required';
    if (!formData.last_name.trim()) newErrors.last_name = 'Last name is required';
    
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = 'Invalid email address';
      }
    }

    if (!formData.roll_number.trim()) {
      newErrors.roll_number = 'Roll number is required';
    }
    
    if (!formData.class.trim()) {
      newErrors.class = 'Class is required';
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
    const url = student 
      ? `${API_BASE_URL}/students/${student.id}` 
      : `${API_BASE_URL}/students`;
    const method = student ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
          email: formData.email.trim().toLowerCase(),
          roll_number: formData.roll_number.trim().toUpperCase(),
          class: formData.class.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      showToast(
        student 
          ? 'Student updated successfully!' 
          : 'Student added successfully!',
        'success'
      );
      onSuccess();
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
      // If there's a backend conflict check, put it on field errors
      if (err.message.includes('email')) {
        setErrors((prev) => ({ ...prev, email: err.message }));
      } else if (err.message.includes('roll number') || err.message.includes('roll_number')) {
        setErrors((prev) => ({ ...prev, roll_number: err.message }));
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
          {student ? 'Edit Student Details' : 'Add New Student'}
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="first_name">First Name</label>
            <input
              type="text"
              id="first_name"
              name="first_name"
              className="form-control"
              placeholder="e.g. John"
              value={formData.first_name}
              onChange={handleChange}
            />
            {errors.first_name && <span className="form-error">{errors.first_name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="last_name">Last Name</label>
            <input
              type="text"
              id="last_name"
              name="last_name"
              className="form-control"
              placeholder="e.g. Doe"
              value={formData.last_name}
              onChange={handleChange}
            />
            {errors.last_name && <span className="form-error">{errors.last_name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              placeholder="e.g. john.doe@school.com"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="roll_number">Roll Number</label>
            <input
              type="text"
              id="roll_number"
              name="roll_number"
              className="form-control"
              placeholder="e.g. STU202601"
              value={formData.roll_number}
              onChange={handleChange}
              disabled={!!student} // Typically roll numbers are immutable once assigned
            />
            {errors.roll_number && <span className="form-error">{errors.roll_number}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="class">Class / Grade</label>
            <input
              type="text"
              id="class"
              name="class"
              className="form-control"
              placeholder="e.g. Grade 10-A"
              value={formData.class}
              onChange={handleChange}
            />
            {errors.class && <span className="form-error">{errors.class}</span>}
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : student ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudentForm;

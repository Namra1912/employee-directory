import React, { useState, useEffect, useCallback } from 'react';
import { employeeService } from '../services/employeeService';

const DEPARTMENTS = ['Engineering', 'HR', 'Sales', 'Finance', 'Operations'];

const avatarColors = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];

const getAvatarColor = (name) => {
  if (!name) return avatarColors[0];
  const index = name.charCodeAt(0) % avatarColors.length;
  return avatarColors[index];
};

const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
};

const today = () => new Date().toISOString().split('T')[0];

const initialForm = {
  name: '',
  email: '',
  department: '',
  joining_date: '',
  status: 'Active',
};

const EmployeeForm = ({ isOpen, onClose, onSuccess, editData }) => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [emailChecking, setEmailChecking] = useState(false);

  const isEdit = Boolean(editData);

  useEffect(() => {
    if (isOpen) {
      if (editData) {
        const dateStr = editData.joining_date
          ? new Date(editData.joining_date).toISOString().split('T')[0]
          : '';
        setForm({
          name: editData.name || '',
          email: editData.email || '',
          department: editData.department || '',
          joining_date: dateStr,
          status: editData.status || 'Active',
        });
      } else {
        setForm(initialForm);
      }
      setErrors({});
    }
  }, [isOpen, editData]);

  const validate = useCallback(() => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    else if (form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';

    if (!form.email.trim()) {
      errs.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address';
    }

    if (!form.department) errs.department = 'Please select a department';

    if (!form.joining_date) {
      errs.joining_date = 'Joining date is required';
    } else if (new Date(form.joining_date) > new Date(today())) {
      errs.joining_date = 'Joining date cannot be a future date';
    }

    return errs;
  }, [form]);

  const checkEmailUniqueness = useCallback(async () => {
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return false;
    setEmailChecking(true);
    try {
      const res = await employeeService.checkEmail(form.email, editData?.id);
      if (res.data.exists) {
        setErrors((prev) => ({ ...prev, email: 'This email is already registered' }));
        return false;
      }
      return true;
    } catch {
      return true; // Allow submission if check fails
    } finally {
      setEmailChecking(false);
    }
  }, [form.email, editData?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const emailOk = await checkEmailUniqueness();
    if (!emailOk) return;

    setLoading(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
      };

      if (isEdit) {
        await employeeService.update(editData.id, payload);
        onSuccess('Employee updated successfully ✨', 'update');
      } else {
        await employeeService.create(payload);
        onSuccess('Employee added successfully 🎉', 'create');
      }
      onClose();
    } catch (err) {
      const serverError = err.response?.data;
      if (serverError?.field) {
        setErrors({ [serverError.field]: serverError.message });
      } else {
        setErrors({ general: serverError?.message || err.message || 'Something went wrong' });
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">
            {isEdit ? 'Edit Employee' : 'Add Employee'}
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="modal-body">
          {errors.general && (
            <div style={{ background: 'var(--danger-bg)', color: 'var(--danger)', padding: '0.625rem 0.875rem', borderRadius: 6, marginBottom: '1rem', fontSize: '0.8125rem', border: '1px solid #fecaca' }}>
              {errors.general}
            </div>
          )}

          {/* Preview avatar */}
          {form.name && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: '1rem', padding: '0.625rem 0.75rem', background: 'var(--bg)', borderRadius: 6, border: '1px solid var(--border-light)' }}>
              <div className="avatar" style={{ background: getAvatarColor(form.name) }}>
                {getInitials(form.name)}
              </div>
              <div>
                <div style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{form.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{form.email || 'No email yet'}</div>
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Full Name <span className="required">*</span></label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Aarav Shah"
              className={`form-input ${errors.name ? 'error' : ''}`}
              autoFocus
            />
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Email Address <span className="required">*</span></label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g. aarav@company.com"
              className={`form-input ${errors.email ? 'error' : ''}`}
            />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Department <span className="required">*</span></label>
              <select
                name="department"
                value={form.department}
                onChange={handleChange}
                className={`form-select ${errors.department ? 'error' : ''}`}
              >
                <option value="">Select department</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
              {errors.department && <div className="form-error">{errors.department}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Joining Date <span className="required">*</span></label>
              <input
                type="date"
                name="joining_date"
                value={form.joining_date}
                onChange={handleChange}
                max={today()}
                className={`form-input ${errors.joining_date ? 'error' : ''}`}
              />
              {errors.joining_date && <div className="form-error">{errors.joining_date}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <div className="radio-group">
              {['Active', 'Inactive'].map((s) => (
                <label key={s} className={`radio-option ${form.status === s ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="status"
                    value={s}
                    checked={form.status === s}
                    onChange={handleChange}
                  />
                  {s}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleSubmit}
            disabled={loading || emailChecking}
          >
            {loading || emailChecking ? (
              <><span className="spinner" style={{ marginRight: 6 }}></span>
                {loading ? 'Saving...' : 'Checking...'}</>
            ) : (
              isEdit ? 'Save Changes' : 'Add Employee'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmployeeForm;

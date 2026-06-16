import React from 'react';

const avatarColors = [
  '#6366f1', '#8b5cf6', '#06b6d4', '#0ea5e9',
  '#10b981', '#f59e0b', '#ef4444', '#ec4899'
];

const getAvatarColor = (name) => {
  if (!name) return avatarColors[0];
  const index = name.charCodeAt(0) % avatarColors.length;
  return avatarColors[index];
};

const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

const SortIcon = ({ column, sortBy, sortOrder }) => {
  if (sortBy !== column) return <span className="sort-indicator" style={{ opacity: 0.3 }}>↕</span>;
  return <span className="sort-indicator">{sortOrder === 'ASC' ? '↑' : '↓'}</span>;
};

const EmployeeTable = ({ employees, loading, sortBy, sortOrder, onSort, onEdit, onDelete }) => {
  const handleSort = (col) => {
    if (sortBy === col) {
      onSort(col, sortOrder === 'ASC' ? 'DESC' : 'ASC');
    } else {
      onSort(col, 'ASC');
    }
  };

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th className="th-sortable" onClick={() => handleSort('name')}>
              Employee <SortIcon column="name" sortBy={sortBy} sortOrder={sortOrder} />
            </th>
            <th>Department</th>
            <th className="th-sortable" onClick={() => handleSort('joining_date')}>
              Joining Date <SortIcon column="joining_date" sortBy={sortBy} sortOrder={sortOrder} />
            </th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr className="loading-row">
              <td colSpan={6}>
                <span className="spinner"></span> Loading employees...
              </td>
            </tr>
          ) : employees.length === 0 ? (
            <tr>
              <td colSpan={6}>
                <div className="empty-state">
                  <div className="empty-icon">👥</div>
                  <h3>No employees found</h3>
                  <p>Try adjusting your search or filters, or add a new employee.</p>
                </div>
              </td>
            </tr>
          ) : (
            employees.map((emp, idx) => (
              <tr key={emp.id}>
                <td style={{ color: 'var(--text-muted)', width: 40 }}>{idx + 1}</td>
                <td>
                  <div className="cell-name">
                    <div className="avatar" style={{ background: getAvatarColor(emp.name) }}>
                      {getInitials(emp.name)}
                    </div>
                    <div className="cell-name-text">
                      <div className="name">{emp.name}</div>
                      <div className="email-sub">{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="dept-pill" data-dept={emp.department}>{emp.department}</span>
                </td>
                <td>{formatDate(emp.joining_date)}</td>
                <td>
                  <span className={`badge ${emp.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}>
                    {emp.status}
                  </span>
                </td>
                <td>
                  <div className="td-actions">
                    <button className="btn-icon-edit" onClick={() => onEdit(emp)}>Edit</button>
                    <button className="btn-icon-delete" onClick={() => onDelete(emp)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default EmployeeTable;

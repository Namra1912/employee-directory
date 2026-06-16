import React, { useState, useEffect, useCallback, useRef } from 'react';
import { employeeService } from '../services/employeeService';
import { useToast } from '../hooks/useToast';
import EmployeeTable from '../components/EmployeeTable';
import EmployeeForm from '../components/EmployeeForm';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';

const DEPARTMENTS = ['Engineering', 'HR', 'Sales', 'Finance', 'Operations'];

const EmployeeDirectory = () => {
  const toast = useToast();
  const searchTimer = useRef(null);

  // Data state
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, active: 0, departments: 0 });

  // Filter/sort state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');

  // Pagination
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });

  // Modal state
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Debounce search
  useEffect(() => {
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 400);
    return () => clearTimeout(searchTimer.current);
  }, [search]);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await employeeService.getAll({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch,
        department,
        sortBy,
        sortOrder,
      });
      setEmployees(res.data.data);
      setPagination((prev) => ({
        ...prev,
        total: res.data.pagination.total,
        totalPages: res.data.pagination.totalPages,
      }));
    } catch (err) {
      toast.error('Failed to load employees. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, debouncedSearch, department, sortBy, sortOrder, toast]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  // Stats — simple counts from response
  useEffect(() => {
    if (!loading) {
      setStats({
        total: pagination.total,
        departments: DEPARTMENTS.length,
      });
    }
  }, [pagination.total, loading]);

  const handleSort = (col, order) => {
    setSortBy(col);
    setSortOrder(order);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleEdit = (emp) => {
    setEditData(emp);
    setShowForm(true);
  };

  const handleAddNew = () => {
    setEditData(null);
    setShowForm(true);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditData(null);
  };

  const handleFormSuccess = (message) => {
    toast.success(message);
    fetchEmployees();
  };

  const handleDeleteClick = (emp) => {
    setDeleteTarget(emp);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await employeeService.delete(deleteTarget.id);
      toast.success(`${deleteTarget.name} has been deactivated`);
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      toast.error(err.message || 'Failed to deactivate employee');
    }
  };

  const handleDepartmentChange = (e) => {
    setDepartment(e.target.value);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handleClearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setDepartment('');
    setSortBy('name');
    setSortOrder('ASC');
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const hasActiveFilters = search || department;

  return (
    <div>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value" style={{ color: 'var(--primary)' }}>{pagination.total}</div>
          <div className="stat-label">Active Employees</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">5</div>
          <div className="stat-label">Departments</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{pagination.totalPages}</div>
          <div className="stat-label">Total Pages</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">10</div>
          <div className="stat-label">Per Page</div>
        </div>
      </div>

      {/* Page Header */}
      <div className="page-header">
        <div>
          <div className="page-title">Employee Directory</div>
          <div className="page-subtitle">Manage all employees across your organization</div>
        </div>
        <button className="btn btn-primary" onClick={handleAddNew}>
          + Add Employee
        </button>
      </div>

      {/* Main Card */}
      <div className="card">
        {/* Filters */}
        <div className="filters-bar">
          <div className="search-wrapper">
            <span className="search-icon">⌕</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search employees by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={department}
            onChange={handleDepartmentChange}
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <div className="filters-right">
            {hasActiveFilters && (
              <button className="btn btn-ghost btn-sm" onClick={handleClearFilters}>
                Clear filters
              </button>
            )}
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
              Sort: {sortBy === 'name' ? 'Name' : 'Joining Date'} {sortOrder === 'ASC' ? '↑' : '↓'}
            </span>
          </div>
        </div>

        {/* Table */}
        <EmployeeTable
          employees={employees}
          loading={loading}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onSort={handleSort}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />

        {/* Pagination */}
        <Pagination pagination={pagination} onPageChange={handlePageChange} />
      </div>

      {/* Add/Edit Modal */}
      <EmployeeForm
        isOpen={showForm}
        onClose={handleFormClose}
        onSuccess={handleFormSuccess}
        editData={editData}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Deactivate Employee?"
        message={`Are you sure you want to deactivate ${deleteTarget?.name}? They will be marked as Inactive and removed from the active directory. This action can be undone by editing the employee.`}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        confirmText="Yes, Deactivate"
        confirmClass="btn-danger"
      />
    </div>
  );
};

export default EmployeeDirectory;

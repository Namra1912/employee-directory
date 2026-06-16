const pool = require('../config/db');

// GET /api/employees
// Query params: page, limit, search, department, sortBy, sortOrder
const getAllEmployees = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = '',
      department = '',
      sortBy = 'name',
      sortOrder = 'ASC',
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    // Whitelist sortBy to only allow: name, joining_date
    const allowedSortColumns = ['name', 'joining_date'];
    const safeSort = allowedSortColumns.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    // Build WHERE clause — always filter active only
    const conditions = [`status = 'Active'`];
    const params = [];
    let paramCount = 1;

    if (search.trim()) {
      conditions.push(`LOWER(name) LIKE LOWER($${paramCount})`);
      params.push(`%${search.trim()}%`);
      paramCount++;
    }

    if (department.trim()) {
      conditions.push(`department = $${paramCount}`);
      params.push(department.trim());
      paramCount++;
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    // Count total matching records
    const countQuery = `SELECT COUNT(*) FROM employees ${whereClause}`;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // Fetch paginated data
    const dataQuery = `
      SELECT id, name, email, department, joining_date, status, created_at, updated_at
      FROM employees
      ${whereClause}
      ORDER BY ${safeSort} ${safeOrder}
      LIMIT $${paramCount} OFFSET $${paramCount + 1}
    `;
    params.push(parseInt(limit), offset);

    const result = await pool.query(dataQuery, params);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('getAllEmployees error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/employees/:id
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM employees WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('getEmployeeById error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// POST /api/employees
const createEmployee = async (req, res) => {
  try {
    const { name, email, department, joining_date, status = 'Active' } = req.body;

    // Check for duplicate email
    const emailCheck = await pool.query(
      'SELECT id FROM employees WHERE LOWER(email) = LOWER($1)',
      [email]
    );
    if (emailCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
        field: 'email',
      });
    }

    // Joining date cannot be future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const joiningDate = new Date(joining_date);
    if (joiningDate > today) {
      return res.status(400).json({
        success: false,
        message: 'Joining date cannot be a future date',
        field: 'joining_date',
      });
    }

    const result = await pool.query(
      `INSERT INTO employees (name, email, department, joining_date, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name.trim(), email.trim().toLowerCase(), department, joining_date, status]
    );

    res.status(201).json({
      success: true,
      message: 'Employee added successfully',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('createEmployee error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// PUT /api/employees/:id
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, department, joining_date, status } = req.body;

    // Check employee exists
    const existing = await pool.query('SELECT * FROM employees WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    // Check for duplicate email (excluding current employee)
    const emailCheck = await pool.query(
      'SELECT id FROM employees WHERE LOWER(email) = LOWER($1) AND id != $2',
      [email, id]
    );
    if (emailCheck.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
        field: 'email',
      });
    }

    // Joining date cannot be future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const joiningDate = new Date(joining_date);
    if (joiningDate > today) {
      return res.status(400).json({
        success: false,
        message: 'Joining date cannot be a future date',
        field: 'joining_date',
      });
    }

    const result = await pool.query(
      `UPDATE employees
       SET name = $1, email = $2, department = $3, joining_date = $4, status = $5
       WHERE id = $6
       RETURNING *`,
      [name.trim(), email.trim().toLowerCase(), department, joining_date, status, id]
    );

    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('updateEmployee error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// DELETE /api/employees/:id  (Soft delete — sets status to Inactive)
const deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const existing = await pool.query('SELECT * FROM employees WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const result = await pool.query(
      `UPDATE employees SET status = 'Inactive' WHERE id = $1 RETURNING *`,
      [id]
    );

    res.json({
      success: true,
      message: 'Employee deactivated successfully',
      data: result.rows[0],
    });
  } catch (error) {
    console.error('deleteEmployee error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

// GET /api/employees/check-email
const checkEmail = async (req, res) => {
  try {
    const { email, excludeId } = req.query;

    let query = 'SELECT id FROM employees WHERE LOWER(email) = LOWER($1)';
    const params = [email];

    if (excludeId) {
      query += ' AND id != $2';
      params.push(excludeId);
    }

    const result = await pool.query(query, params);
    res.json({ success: true, exists: result.rows.length > 0 });
  } catch (error) {
    console.error('checkEmail error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  checkEmail,
};

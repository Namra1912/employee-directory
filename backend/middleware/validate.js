const { body, validationResult } = require('express-validator');

const employeeValidationRules = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters'),
  body('email').trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Enter a valid email address'),
  body('department').notEmpty().withMessage('Department is required')
    .isIn(['Engineering','HR','Sales','Finance','Operations']).withMessage('Invalid department'),
  body('joining_date').notEmpty().withMessage('Joining date is required')
    .isDate().withMessage('Enter a valid date'),
  body('status').optional().isIn(['Active','Inactive']).withMessage('Invalid status'),
];

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = {};
    errors.array().forEach(e => { formatted[e.path] = e.msg; });
    return res.status(422).json({ success: false, message: 'Validation failed', errors: formatted });
  }
  next();
};

module.exports = { employeeValidationRules, validate };

const express = require('express');
const router  = express.Router();
const {
  getAllEmployees, getEmployeeById, createEmployee,
  updateEmployee, deleteEmployee, checkEmail,
} = require('../controllers/employeeController');
const { employeeValidationRules, validate } = require('../middleware/validate');

router.get('/check-email',        checkEmail);
router.get('/',                   getAllEmployees);
router.get('/:id',                getEmployeeById);
router.post('/',   employeeValidationRules, validate, createEmployee);
router.put('/:id', employeeValidationRules, validate, updateEmployee);
router.delete('/:id',             deleteEmployee);

module.exports = router;

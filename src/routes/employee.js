const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const rbac = require('../middleware/rbac');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });
const {
  listEmployees, createEmployee, bulkUploadCSV, getEmployee
} = require('../controllers/employeeController');

router.get('/', auth, rbac(['admin','manager']), listEmployees);
router.get('/:id', auth, getEmployee);
router.post('/', auth, rbac(['admin']), createEmployee);
router.post('/bulk-upload', auth, rbac(['admin','uploader']), upload.single('file'), bulkUploadCSV);

module.exports = router;

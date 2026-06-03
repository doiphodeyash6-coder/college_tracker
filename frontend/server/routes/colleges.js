const express = require('express');
const collegeController = require('../controllers/collegeController');

const router = express.Router();

// Get comparative list
router.get('/compare', collegeController.compareColleges);

// Get list of colleges (with queries)
router.get('/', collegeController.getColleges);

// Get single college
router.get('/:id', collegeController.getCollegeById);

module.exports = router;

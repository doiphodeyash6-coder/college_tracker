const express = require('express');
const savedController = require('../controllers/savedController');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to protect all endpoints under /api/saved
router.use(authMiddleware);

// Saved Colleges endpoints
router.get('/', savedController.getSavedColleges);
router.post('/', savedController.toggleSaveCollege);
router.delete('/:id', savedController.unsaveCollege);

// Saved Comparisons endpoints
router.get('/comparisons', savedController.getSavedComparisons);
router.post('/comparisons', savedController.saveComparison);
router.delete('/comparisons/:id', savedController.deleteComparison);

module.exports = router;

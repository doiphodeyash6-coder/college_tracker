const SavedCollege = require('../models/SavedCollege');
const SavedComparison = require('../models/SavedComparison');
const College = require('../models/College');

// @route   GET /api/saved
// @desc    Get all saved colleges for the logged-in user
// @access  Private
exports.getSavedColleges = async (req, res) => {
  try {
    const saved = await SavedCollege.find({ userId: req.user.id })
      .populate('collegeId')
      .sort({ createdAt: -1 });
    
    // Filter out any populated entries that might have been deleted from DB
    const colleges = saved
      .filter(item => item.collegeId !== null)
      .map(item => item.collegeId);

    res.json(colleges);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/saved
// @desc    Save a college for the logged-in user (Toggles save/unsave)
// @access  Private
exports.toggleSaveCollege = async (req, res) => {
  const { collegeId } = req.body;

  if (!collegeId) {
    return res.status(400).json({ message: 'College ID is required' });
  }

  try {
    // Check if college exists
    const college = await College.findById(collegeId);
    if (!college) {
      return res.status(404).json({ message: 'College not found' });
    }

    // Check if already saved
    const existingSave = await SavedCollege.findOne({
      userId: req.user.id,
      collegeId
    });

    if (existingSave) {
      // If already saved, unsave it
      await SavedCollege.deleteOne({ _id: existingSave._id });
      return res.json({ saved: false, message: 'College removed from saved list' });
    }

    // Save new college
    const newSave = new SavedCollege({
      userId: req.user.id,
      collegeId
    });

    await newSave.save();
    res.status(201).json({ saved: true, message: 'College saved successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   DELETE /api/saved/:id
// @desc    Remove a saved college by ID
// @access  Private
exports.unsaveCollege = async (req, res) => {
  try {
    const result = await SavedCollege.deleteOne({
      userId: req.user.id,
      collegeId: req.params.id
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Saved college record not found' });
    }

    res.json({ message: 'College removed from saved list' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// ==========================================
// Saved Comparisons Controller Endpoints
// ==========================================

// @route   GET /api/saved/comparisons
// @desc    Get all saved comparisons for logged-in user
// @access  Private
exports.getSavedComparisons = async (req, res) => {
  try {
    const comparisons = await SavedComparison.find({ userId: req.user.id })
      .populate('colleges')
      .sort({ createdAt: -1 });
    
    res.json(comparisons);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   POST /api/saved/comparisons
// @desc    Save a comparison group
// @access  Private
exports.saveComparison = async (req, res) => {
  const { colleges } = req.body; // Array of college IDs

  if (!colleges || !Array.isArray(colleges) || colleges.length === 0) {
    return res.status(400).json({ message: 'Colleges array is required and must not be empty' });
  }

  try {
    const comparison = new SavedComparison({
      userId: req.user.id,
      colleges
    });

    await comparison.save();
    const populated = await comparison.populate('colleges');
    res.status(201).json(populated);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   DELETE /api/saved/comparisons/:id
// @desc    Delete a saved comparison group
// @access  Private
exports.deleteComparison = async (req, res) => {
  try {
    const result = await SavedComparison.deleteOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: 'Comparison record not found' });
    }

    res.json({ message: 'Comparison group deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

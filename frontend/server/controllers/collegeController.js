const College = require('../models/College');

// @route   GET /api/colleges
// @desc    Get all colleges with pagination, filtering, searching and sorting
// @access  Public
exports.getColleges = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { search, location, minFees, maxFees, rating, sortBy } = req.query;

    const query = {};

    // 1. Search filter (matches name or location case-insensitively)
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
        { overview: { $regex: search, $options: 'i' } }
      ];
    }

    // 2. Exact/regex location filter
    if (location) {
      // support list of locations or single location
      if (Array.isArray(location)) {
        query.location = { $in: location.map(loc => new RegExp(loc, 'i')) };
      } else {
        query.location = { $regex: new RegExp('^' + location + '$', 'i') };
      }
    }

    // 3. Fees Range filter
    if (minFees || maxFees) {
      query.fees = {};
      if (minFees) query.fees.$gte = Number(minFees);
      if (maxFees) query.fees.$lte = Number(maxFees);
    }

    // 4. Rating filter
    if (rating) {
      query.rating = { $gte: Number(rating) };
    }

    // 5. Sorting
    let sortOptions = {};
    if (sortBy) {
      if (sortBy === 'rating') {
        sortOptions = { rating: -1 };
      } else if (sortBy === 'feesAsc') {
        sortOptions = { fees: 1 };
      } else if (sortBy === 'feesDesc') {
        sortOptions = { fees: -1 };
      } else if (sortBy === 'package') {
        sortOptions = { 'placements.averagePackage': -1 };
      } else {
        sortOptions = { name: 1 }; // alphabetical
      }
    } else {
      sortOptions = { rating: -1 }; // default sorting by highest rated
    }

    // Execute queries
    const colleges = await College.find(query)
      .sort(sortOptions)
      .skip(skip)
      .limit(limit);

    const totalColleges = await College.countDocuments(query);
    const totalPages = Math.ceil(totalColleges / limit);

    // Get unique locations list for filtering dropdowns in frontend
    const uniqueLocations = await College.distinct('location');

    res.json({
      colleges,
      pagination: {
        totalColleges,
        totalPages,
        currentPage: page,
        limit
      },
      filters: {
        locations: uniqueLocations
      }
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/colleges/:id
// @desc    Get single college details
// @access  Public
exports.getCollegeById = async (req, res) => {
  try {
    const college = await College.findById(req.params.id);
    if (!college) {
      return res.status(404).json({ message: 'College not found' });
    }
    res.json(college);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'College not found' });
    }
    res.status(500).send('Server Error');
  }
};

// @route   GET /api/compare
// @desc    Compare multiple colleges side-by-side
// @access  Public
exports.compareColleges = async (req, res) => {
  try {
    const idsString = req.query.ids;
    if (!idsString) {
      return res.status(400).json({ message: 'Please provide college IDs as comma separated string' });
    }

    const ids = idsString.split(',');
    const colleges = await College.find({
      _id: { $in: ids }
    });

    res.json(colleges);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
};

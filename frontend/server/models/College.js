const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  duration: { type: String, required: true },
  fees: { type: Number, required: true }
});

const reviewSchema = new mongoose.Schema({
  user: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
  date: { type: Date, default: Date.now }
});

const placementsSchema = new mongoose.Schema({
  highestPackage: { type: Number, required: true }, // in LPA
  averagePackage: { type: Number, required: true }, // in LPA
  topRecruiters: [{ type: String }]
});

const collegeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  fees: {
    type: Number,
    required: true // Annual fees
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  overview: {
    type: String,
    required: true
  },
  courses: [courseSchema],
  placements: placementsSchema,
  reviews: [reviewSchema]
}, {
  timestamps: true
});

module.exports = mongoose.model('College', collegeSchema);

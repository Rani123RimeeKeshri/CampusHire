const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    location: { type: String, default: 'Remote / Hybrid' },
    packageLPA: { type: Number, required: true },
    requiredSkills: [{ type: String }],
    // Eligibility criteria
    minCGPA: { type: Number, default: 6.0 },
    allowedBranches: [{ type: String }], // e.g., ["CSE", "IT", "ECE"]
    maxBacklogs: { type: Number, default: 0 },
    deadline: { type: Date },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Job', jobSchema);
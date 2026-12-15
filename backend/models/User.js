const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'recruiter', 'admin'], default: 'student' },
    // Student-specific fields (eligibility engine ke liye)
    branch: { type: String, default: '' },
    cgpa: { type: Number, default: 0 },
    backlogs: { type: Number, default: 0 },
    skills: [{ type: String }],
    resumeUrl: { type: String, default: '' },
    resumeFileName: { type: String, default: '' },
    // Recruiter-specific fields
    companyName: { type: String, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
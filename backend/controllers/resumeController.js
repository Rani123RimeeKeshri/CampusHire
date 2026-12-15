const fs = require('fs');
const path = require('path');
const User = require('../models/User');

// Helper: Check actual PDF file signature (%PDF-)
const isValidPdfFile = (filePath) => {
  const buffer = Buffer.alloc(5);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, buffer, 0, 5, 0);
  fs.closeSync(fd);
  return buffer.toString('utf8') === '%PDF-';
};

// @desc    Upload or replace student resume (PDF only, max 5MB)
// @route   POST /api/resume/upload
const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload a PDF file' });
    }

    // Validate actual file signature
    if (!isValidPdfFile(req.file.path)) {
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: 'Invalid PDF file content' });
    }

    const user = await User.findById(req.user._id);

    // Delete old resume file if student is replacing it
    if (user.resumeUrl && fs.existsSync(user.resumeUrl)) {
      fs.unlinkSync(user.resumeUrl);
    }

    user.resumeUrl = req.file.path;
    user.resumeFileName = req.file.originalname;
    await user.save();

    res.json({
      message: 'Resume uploaded successfully!',
      resumeFileName: user.resumeFileName
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Securely view/download a student's resume
// @route   GET /api/resume/:studentId
const getResume = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Security: Student can only access their own resume
    if (req.user.role === 'student' && req.user._id.toString() !== studentId) {
      return res.status(403).json({ message: 'Not authorized to access this resume' });
    }

    const student = await User.findById(studentId);
    if (!student || !student.resumeUrl || !fs.existsSync(student.resumeUrl)) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${student.resumeFileName || 'resume.pdf'}"`);
    res.sendFile(path.resolve(student.resumeUrl));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { uploadResume, getResume };
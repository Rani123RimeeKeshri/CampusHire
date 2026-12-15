const express = require('express');
   const router = express.Router();
   const upload = require('../middleware/uploadMiddleware');
   const { uploadResume, getResume } = require('../controllers/resumeController');
   const { protect, authorize } = require('../middleware/authMiddleware');

   // Wrap multer to return clean JSON errors (e.g., >5MB or non-PDF)
   router.post('/upload', protect, authorize('student'), (req, res, next) => {
     upload.single('resume')(req, res, (err) => {
       if (err) {
         return res.status(400).json({ message: err.message });
       }
       next();
     });
   }, uploadResume);

   router.get('/:studentId', protect, authorize('student', 'recruiter', 'admin'), getResume);

   module.exports = router;
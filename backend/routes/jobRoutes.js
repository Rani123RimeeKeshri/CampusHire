const express = require('express');
const router = express.Router();
const {
  createJob,
  getJobs,
  applyForJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus
} = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, getJobs);
router.post('/', protect, authorize('recruiter', 'admin'), createJob);
router.get('/my-applications', protect, authorize('student'), getMyApplications);
router.post('/:id/apply', protect, authorize('student'), applyForJob);
router.get('/:id/applicants', protect, authorize('recruiter', 'admin'), getJobApplicants);
router.patch('/applications/:appId/status', protect, authorize('recruiter', 'admin'), updateApplicationStatus);

module.exports = router;
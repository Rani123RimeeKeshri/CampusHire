const Job = require('../models/Job');
const Application = require('../models/Application');

// @desc    Create a new job (Recruiter or Admin only)
// @route   POST /api/jobs
const createJob = async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      postedBy: req.user._id
    });
    res.status(201).json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all jobs (with student eligibility status if logged in as student)
// @route   GET /api/jobs
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    const jobsWithEligibility = jobs.map((job) => {
      const jobObj = job.toObject();
      if (req.user && req.user.role === 'student') {
        const cgpaOk = req.user.cgpa >= job.minCGPA;
        const backlogOk = req.user.backlogs <= job.maxBacklogs;
        const branchOk =
          job.allowedBranches.length === 0 ||
          job.allowedBranches.includes(req.user.branch);

        jobObj.isEligible = cgpaOk && backlogOk && branchOk;
      }
      return jobObj;
    });

    res.json(jobsWithEligibility);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Apply for a job (Student only + Automatic Eligibility Check)
// @route   POST /api/jobs/:id/apply
const applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const student = req.user;

    // Automatic Eligibility Engine
    if (student.cgpa < job.minCGPA) {
      return res.status(400).json({ message: `Minimum CGPA required is ${job.minCGPA}` });
    }
    if (student.backlogs > job.maxBacklogs) {
      return res.status(400).json({ message: `Maximum allowed backlogs: ${job.maxBacklogs}` });
    }
    if (job.allowedBranches.length > 0 && !job.allowedBranches.includes(student.branch)) {
      return res.status(400).json({ message: `Branch ${student.branch} is not eligible for this role` });
    }

    // Skill match percentage calculation
    const studentSkills = (student.skills || []).map((s) => s.toLowerCase());
    const jobSkills = (job.requiredSkills || []).map((s) => s.toLowerCase());
    const matched = jobSkills.filter((skill) => studentSkills.includes(skill));
    const matchScore = jobSkills.length > 0 ? Math.round((matched.length / jobSkills.length) * 100) : 100;

    const application = await Application.create({
      job: job._id,
      student: student._id,
      matchScore
    });

    res.status(201).json({
      message: 'Application submitted successfully!',
      matchScore: `${matchScore}%`,
      application
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied for this job' });
    }
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in student's applications
// @route   GET /api/jobs/my-applications
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user._id })
      .populate('job', 'title company location packageLPA')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get applicants for a job (Recruiter/Admin)
// @route   GET /api/jobs/:id/applicants
const getJobApplicants = async (req, res) => {
  try {
    const applicants = await Application.find({ job: req.params.id })
      .populate('student', 'name email branch cgpa backlogs skills resumeUrl resumeFileName')
      .sort({ matchScore: -1 });
    res.json(applicants);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update application status (Recruiter/Admin)
// @route   PATCH /api/jobs/applications/:appId/status
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.appId,
      { status },
      { new: true }
    );
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

module.exports = {
  createJob,
  getJobs,
  applyForJob,
  getMyApplications,
  getJobApplicants,
  updateApplicationStatus
};
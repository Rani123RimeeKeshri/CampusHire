import { useEffect, useState } from 'react';
import API from '../services/api';

export default function StudentDashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState('');
  const [resumeName, setResumeName] = useState(user.resumeFileName || '');
  const [uploading, setUploading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchData = async () => {
    try {
      const [jobsRes, appsRes] = await Promise.all([
        API.get('/jobs'),
        API.get('/jobs/my-applications')
      ]);
      setJobs(jobsRes.data);
      setApplications(appsRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setMessage('Error: Only PDF files are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage('Error: File size must be under 5 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);

    setUploading(true);
    setMessage('');
    try {
      const { data } = await API.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResumeName(data.resumeFileName);
      const stored = JSON.parse(localStorage.getItem('campusHireUser'));
      localStorage.setItem(
        'campusHireUser',
        JSON.stringify({ ...stored, resumeFileName: data.resumeFileName })
      );
      setMessage(data.message);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Resume upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleViewMyResume = async () => {
    try {
      const res = await API.get(`/resume/${user._id}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch {
      setMessage('Could not open resume. Please upload a PDF first.');
    }
  };

  const handleApply = async (jobId) => {
    setMessage('');
    try {
      const { data } = await API.post(`/jobs/${jobId}/apply`);
      setMessage(`${data.message} (Skill Match: ${data.matchScore})`);
      fetchData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not apply');
    }
  };

  const appliedJobIds = new Set(applications.map((a) => a.job?._id));
  const studentSkills = (user.skills || []).map((s) => s.toLowerCase());
  const filteredApps =
    statusFilter === 'All'
      ? applications
      : applications.filter((a) => a.status === statusFilter);

  return (
    <div className="container">
      <div className="card">
        <h2>Welcome back, {user.name}</h2>
        <p style={{ marginTop: '4px', color: '#64748b', fontSize: '14px' }}>
          Branch: <strong>{user.branch}</strong> • CGPA: <strong>{user.cgpa}</strong> • Skills:{' '}
          <strong>{user.skills?.join(', ') || 'Not added'}</strong>
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <p>Active Drives</p>
          <h2>{jobs.length}</h2>
        </div>
        <div className="kpi-card" style={{ borderLeftColor: '#0284c7' }}>
          <p>Applied</p>
          <h2>{applications.length}</h2>
        </div>
        <div className="kpi-card" style={{ borderLeftColor: '#d97706' }}>
          <p>Shortlisted / Interview</p>
          <h2>{applications.filter((a) => ['Shortlisted', 'Interview'].includes(a.status)).length}</h2>
        </div>
        <div className="kpi-card" style={{ borderLeftColor: '#16a34a' }}>
          <p>Selected</p>
          <h2>{applications.filter((a) => a.status === 'Selected').length}</h2>
        </div>
      </div>

      {/* Secure PDF Resume Upload Section */}
      <div className="card">
        <h3 style={{ marginBottom: '10px' }}>My Resume (PDF Only • Max 5 MB)</h3>
        <div className="upload-box">
          <div>
            {resumeName ? (
              <p style={{ fontSize: '14px' }}>
                Uploaded File: <strong style={{ color: '#166534' }}>{resumeName}</strong>
              </p>
            ) : (
              <p style={{ fontSize: '14px', color: '#64748b' }}>
                No resume uploaded yet. Upload your PDF resume so recruiters can review it.
              </p>
            )}
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
              Protected with JWT authentication • Only visible to you and recruiters
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {resumeName && (
              <button className="btn-outline" onClick={handleViewMyResume}>
                View PDF
              </button>
            )}
            <label
              style={{
                background: '#2563eb',
                color: '#fff',
                padding: '9px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600
              }}
            >
              {uploading ? 'Uploading...' : resumeName ? 'Replace Resume' : 'Upload PDF'}
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>
        </div>
      </div>

      {message && (
        <div className="card" style={{ borderLeft: '4px solid #2563eb', padding: '14px 18px' }}>
          <strong>{message}</strong>
        </div>
      )}

      {/* Available Placement Drives */}
      <h3 style={{ margin: '20px 0 12px' }}>Available Placement Drives ({jobs.length})</h3>
      {jobs.length === 0 && <div className="card">No jobs posted yet.</div>}

      {jobs.map((job) => {
        const alreadyApplied = appliedJobIds.has(job._id);
        const missingSkills = (job.requiredSkills || []).filter(
          (skill) => !studentSkills.includes(skill.toLowerCase())
        );

        return (
          <div className="card" key={job._id}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
              <div>
                <h3>{job.title} — {job.company}</h3>
                <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                  {job.location} • <strong>{job.packageLPA} LPA</strong> • Min CGPA: {job.minCGPA}
                </p>
              </div>
              <span className={`badge ${job.isEligible ? 'badge-green' : 'badge-red'}`}>
                {job.isEligible ? 'Eligible' : 'Not Eligible'}
              </span>
            </div>

            <p style={{ margin: '10px 0', fontSize: '14px' }}>{job.description}</p>
            <p style={{ fontSize: '13px', marginBottom: '6px' }}>
              <strong>Required Skills:</strong> {job.requiredSkills?.join(', ')}
            </p>

            {missingSkills.length > 0 ? (
              <p style={{ fontSize: '13px', color: '#b45309', marginBottom: '12px' }}>
                <strong>Skill Gap Recommendation:</strong> Upskill in {missingSkills.join(', ')} to reach 100% match.
              </p>
            ) : (
              <p style={{ fontSize: '13px', color: '#15803d', marginBottom: '12px' }}>
                <strong>100% Skill Match</strong> with your profile!
              </p>
            )}

            <button
              disabled={!job.isEligible || alreadyApplied}
              onClick={() => handleApply(job._id)}
            >
              {alreadyApplied ? 'Applied' : job.isEligible ? 'Apply Now' : 'Criteria Not Met'}
            </button>
          </div>
        );
      })}

      {/* My Applications with Filter Pills */}
      <h3 style={{ margin: '26px 0 12px' }}>My Applications ({applications.length})</h3>
      <div className="filter-bar">
        {['All', 'Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'].map((st) => (
          <button
            key={st}
            className={`filter-pill ${statusFilter === st ? 'active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st}
          </button>
        ))}
      </div>

      <div className="card table-wrap">
        {filteredApps.length === 0 ? (
          <p style={{ color: '#64748b', fontSize: '14px' }}>No applications in this stage.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Company</th>
                <th>Package</th>
                <th>Skill Match</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredApps.map((app) => (
                <tr key={app._id}>
                  <td><strong>{app.job?.title}</strong></td>
                  <td>{app.job?.company}</td>
                  <td>{app.job?.packageLPA} LPA</td>
                  <td><span className="badge badge-blue">{app.matchScore}%</span></td>
                  <td><span className="badge badge-amber">{app.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
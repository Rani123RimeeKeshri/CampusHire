import { useEffect, useState } from 'react';
import API from '../services/api';

export default function RecruiterDashboard({ user }) {
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [selectedJobTitle, setSelectedJobTitle] = useState('');
  const [form, setForm] = useState({
    title: '',
    company: user.companyName || '',
    description: '',
    location: 'Kolkata / Hybrid',
    packageLPA: 6.5,
    requiredSkills: 'React, Node.js, MongoDB',
    minCGPA: 7.0,
    allowedBranches: 'CSE, IT, ECE',
    maxBacklogs: 0
  });

  const loadJobs = async () => {
    const { data } = await API.get('/jobs');
    setJobs(data);
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      packageLPA: Number(form.packageLPA),
      minCGPA: Number(form.minCGPA),
      maxBacklogs: Number(form.maxBacklogs),
      requiredSkills: form.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean),
      allowedBranches: form.allowedBranches.split(',').map((b) => b.trim()).filter(Boolean)
    };
    await API.post('/jobs', payload);
    setForm({ ...form, title: '', description: '' });
    loadJobs();
  };

  const viewApplicants = async (job) => {
    setSelectedJobTitle(`${job.title} (${job.company})`);
    const { data } = await API.get(`/jobs/${job._id}/applicants`);
    setApplicants(data);
  };

  const handleViewResume = async (studentId) => {
    try {
      const res = await API.get(`/resume/${studentId}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(url, '_blank');
    } catch {
      alert('This student has not uploaded a PDF resume yet.');
    }
  };

  const updateStatus = async (appId, status) => {
    await API.patch(`/jobs/applications/${appId}/status`, { status });
    setApplicants((prev) =>
      prev.map((a) => (a._id === appId ? { ...a, status } : a))
    );
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Recruiter / TPO Dashboard — {user.name}</h2>
      </div>

      {/* KPI Summary Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <p>Active Drives</p>
          <h2>{jobs.length}</h2>
        </div>
        <div className="kpi-card" style={{ borderLeftColor: '#0284c7' }}>
          <p>Applicants (Selected Drive)</p>
          <h2>{applicants.length}</h2>
        </div>
        <div className="kpi-card" style={{ borderLeftColor: '#d97706' }}>
          <p>Shortlisted / Interview</p>
          <h2>{applicants.filter((a) => ['Shortlisted', 'Interview'].includes(a.status)).length}</h2>
        </div>
        <div className="kpi-card" style={{ borderLeftColor: '#16a34a' }}>
          <p>Selected</p>
          <h2>{applicants.filter((a) => a.status === 'Selected').length}</h2>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '12px' }}>Post a New Placement Drive</h3>
        <form onSubmit={handleCreateJob}>
          <div className="grid-2">
            <div>
              <label>Job Title</label>
              <input
                required
                placeholder="Project Engineer - Full Stack"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label>Company</label>
              <input
                required
                placeholder="Wipro / JTEKT"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
            </div>
          </div>

          <label>Job Description</label>
          <textarea
            rows="2"
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />

          <div className="grid-2">
            <div>
              <label>Package (LPA)</label>
              <input
                type="number"
                step="0.1"
                value={form.packageLPA}
                onChange={(e) => setForm({ ...form, packageLPA: e.target.value })}
              />
            </div>
            <div>
              <label>Minimum CGPA</label>
              <input
                type="number"
                step="0.1"
                value={form.minCGPA}
                onChange={(e) => setForm({ ...form, minCGPA: e.target.value })}
              />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label>Allowed Branches (comma separated)</label>
              <input
                value={form.allowedBranches}
                onChange={(e) => setForm({ ...form, allowedBranches: e.target.value })}
              />
            </div>
            <div>
              <label>Required Skills (comma separated)</label>
              <input
                value={form.requiredSkills}
                onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })}
              />
            </div>
          </div>

          <button type="submit">Publish Job</button>
        </form>
      </div>

      <h3 style={{ margin: '18px 0 10px' }}>Posted Drives</h3>
      {jobs.map((job) => (
        <div className="card" key={job._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>{job.title}</strong> — {job.company} ({job.packageLPA} LPA)
            <p style={{ fontSize: '13px', color: '#64748b' }}>
              Criteria: Min {job.minCGPA} CGPA | Branches: {job.allowedBranches?.join(', ')}
            </p>
          </div>
          <button onClick={() => viewApplicants(job)}>View Applicants</button>
        </div>
      ))}

      {selectedJobTitle && (
        <div className="card table-wrap" style={{ marginTop: '20px' }}>
          <h3 style={{ marginBottom: '12px' }}>Candidate Pipeline — {selectedJobTitle}</h3>
          {applicants.length === 0 ? (
            <p style={{ color: '#64748b' }}>No applications received yet.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Academics</th>
                  <th>Match Score</th>
                  <th>Resume</th>
                  <th>Pipeline Stage</th>
                </tr>
              </thead>
              <tbody>
                {applicants.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <strong>{app.student?.name}</strong>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{app.student?.email}</div>
                    </td>
                    <td>{app.student?.branch} • {app.student?.cgpa} CGPA</td>
                    <td><span className="badge badge-green">{app.matchScore}%</span></td>
                    <td>
                      {app.student?.resumeFileName ? (
                        <button
                          className="btn-outline"
                          onClick={() => handleViewResume(app.student._id)}
                        >
                          View PDF
                        </button>
                      ) : (
                        <span style={{ fontSize: '12px', color: '#94a3b8' }}>Not uploaded</span>
                      )}
                    </td>
                    <td>
                      <select
                        style={{ width: '150px', margin: 0 }}
                        value={app.status}
                        onChange={(e) => updateStatus(app._id, e.target.value)}
                      >
                        <option value="Applied">Applied</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Interview">Interview</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
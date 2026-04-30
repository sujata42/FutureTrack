import React, { useState } from "react";

const API_BASE = "http://localhost:5000";

const PostJob = () => {
  const [form, setForm] = useState({
    companyName: "",
    jobRole: "",
    location: "",
    applicationLink: "",
    companyDescription: "",
    eligibleBranches: []
  });

  const branches = [
    "Computer Science", "Mechanical", "Electrical",
    "Civil", "Electronics"
  ];

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleBranchToggle = (branch) => {
    setForm((prev) => ({
      ...prev,
      eligibleBranches: prev.eligibleBranches.includes(branch)
        ? prev.eligibleBranches.filter((b) => b !== branch)
        : [...prev.eligibleBranches, branch],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch(`${API_BASE}/api/recruiter/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    alert(data.message || data.error);
  };

  return (
    <div className="container mt-4">
      <h2>📢 Post Job or Internship</h2>
      <form onSubmit={handleSubmit}>
        
        <input className="form-control mb-2"
          type="text" name="companyName"
          placeholder="Company Name"
          onChange={handleChange} required
        />

        <input className="form-control mb-2"
          type="text" name="jobRole"
          placeholder="Job Role"
          onChange={handleChange} required
        />

        <input className="form-control mb-2"
          type="text" name="location"
          placeholder="Location"
          onChange={handleChange} required
        />

        <input className="form-control mb-2"
          type="text" name="applicationLink"
          placeholder="Application Link"
          onChange={handleChange} required
        />

        <textarea className="form-control mb-2"
          name="companyDescription"
          placeholder="Company Description"
          onChange={handleChange} required
        />

        <label><b>Eligible Branches:</b></label>
        <div className="mb-3">
          {branches.map((b) => (
            <div key={b}>
              <input
                type="checkbox"
                checked={form.eligibleBranches.includes(b)}
                onChange={() => handleBranchToggle(b)}
              />
              <span> {b}</span>
            </div>
          ))}
        </div>

        <button className="btn btn-primary">Submit</button>
      </form>
    </div>
  );
};

export default PostJob;

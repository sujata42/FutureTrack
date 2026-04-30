// src/pages/recruiter/ViewResumes.jsx
import React, { useEffect, useState } from "react";

const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

const ViewResumes = () => {
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [jobId, setJobId] = useState("");
  const [resumes, setResumes] = useState([]);
  const [msg, setMsg] = useState("");

  // Detect recruiter identity (email stored during login)
  const recruiterEmail =
    (localStorage.getItem("collegeEmail") || localStorage.getItem("email") || "").trim();

  // Load jobs created by recruiter
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/jobs`);
        if (!res.ok) throw new Error(`Server returned ${res.status}`);

        const data = await res.json();
        setJobs(Array.isArray(data) ? data : []);

        // Filter jobs posted by recruiter
        if (recruiterEmail) {
          const mine = data.filter(
            (j) =>
              (j.posted_by &&
                String(j.posted_by).toLowerCase() === recruiterEmail.toLowerCase()) ||
              j.posted_by === "recruiter"
          );
          setFilteredJobs(mine);
        } else {
          setFilteredJobs(data);
        }
      } catch (err) {
        console.error("Error fetching jobs:", err);
        setJobs([]);
        setFilteredJobs([]);
        setMsg("Failed to load jobs.");
      }
    };

    loadJobs();
  }, [recruiterEmail]);

  // Load resumes for selected job
  const loadResumes = async (id) => {
    if (!id) {
      setResumes([]);
      setMsg("Select a job to view uploaded resumes.");
      return;
    }
    setMsg("Loading resumes...");

    try {
      const res = await fetch(`${API_BASE}/api/recruiter/list-resumes/${id}`);
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || `Server returned ${res.status}`);

      const list = data.files || data.resumes || [];
      setResumes(Array.isArray(list) ? list : []);

      setMsg(list.length ? `Found ${list.length} resume(s).` : "No resumes found.");
    } catch (err) {
      console.error("Error loading resumes:", err);
      setMsg("Error loading resumes.");
      setResumes([]);
    }
  };

  // OPEN Resume PDF
  const previewResume = (filename) => {
    if (!jobId || !filename) return;
    const url = `${API_BASE}/api/recruiter/resume/${jobId}/${encodeURIComponent(filename)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="container mt-4" style={styles.container}>
      <h2 style={styles.heading}>📄 View Uploaded Resumes</h2>
      <p style={styles.desc}>Browse and preview resumes uploaded for your job postings.</p>

      {/* Job dropdown */}
      <div style={styles.section}>
        <label style={styles.label}>Select Job:</label>
        <select
          value={jobId}
          onChange={(e) => {
            setJobId(e.target.value);
            loadResumes(e.target.value);
          }}
          style={styles.select}
        >
          <option value="">-- Choose Job --</option>
          {filteredJobs.map((j) => (
            <option key={j._id || j.id} value={j._id || j.id}>
              {j.companyName} — {j.jobRole}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginTop: 12 }}>
        <p style={{ color: "#6b7280" }}>{msg}</p>
      </div>

      {/* Resume List */}
      {resumes.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <ul className="list-group">
            {resumes.map((file, idx) => {
              const name = typeof file === "string" ? file : file.filename || file.name;
              return (
                <li
                  key={idx}
                  className="list-group-item d-flex justify-content-between align-items-center"
                >
                  <div
                    style={{
                      maxWidth: "75%",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {name}
                  </div>

                  <button
                    className="btn btn-sm btn-primary"
                    onClick={() => previewResume(name)}
                  >
                    Preview / Download
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    background: "#fff",
    padding: 20,
    borderRadius: 12,
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },
  heading: { color: "#0ea5a4", marginBottom: 8 },
  desc: { color: "#475569" },
  section: { marginTop: 12 },
  label: { display: "block", fontWeight: 600, marginBottom: 6 },
  select: {
    width: "100%",
    padding: 8,
    borderRadius: 8,
    border: "1px solid #ddd",
  },
};

export default ViewResumes;

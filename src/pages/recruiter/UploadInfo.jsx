// src/pages/recruiter/UploadInfo.jsx
import React, { useEffect, useState } from "react";

const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

export default function UploadInfo() {
  const [jobs, setJobs] = useState([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const recruiterEmail =
    (localStorage.getItem("collegeEmail") ||
      localStorage.getItem("email") ||
      "").trim();

  // -----------------------------
  // LOAD JOBS
  // -----------------------------
  const loadJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/jobs`);
      const data = await res.json();

      // convert to safe list
      let list = Array.isArray(data) ? data : [];

      // FILTER: Only recruiter jobs
      if (recruiterEmail) {
        list = list.filter(
          (j) =>
            (j.posted_by &&
              String(j.posted_by).toLowerCase() === recruiterEmail.toLowerCase()) ||
            j.posted_by === "recruiter"
        );
      } else {
        list = list.filter((j) => j.posted_by === "recruiter");
      }

      setJobs(list);
      if (list.length === 0) setMsg("No uploaded company information found.");
    } catch (err) {
      console.error(err);
      setMsg("Failed to load jobs.");
      setJobs([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadJobs();
    // eslint-disable-next-line
  }, []);

  // -----------------------------
  // DELETE JOB
  // -----------------------------
  const deleteJob = async (jobId, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;

    try {
      const res = await fetch(`${API_BASE}/api/recruiter/delete-job/${jobId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");

      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      setMsg(`Deleted "${name}".`);
    } catch (err) {
      console.error(err);
      setMsg("Delete failed: " + err.message);
    }
  };

  return (
    <div className="container mt-4" style={styles.box}>
      <h2 style={styles.heading}>Uploaded Information</h2>
      <p style={styles.desc}>All company information you have posted.</p>

      {loading && <p style={{ color: "#0ea5a4" }}>Loading…</p>}
      {msg && <p style={{ fontWeight: 600 }}>{msg}</p>}

      {jobs.length > 0 && (
        <ul className="list-group mt-3">
          {jobs.map((job) => {
            const id = job._id || job.id; // safe id
            return (
              <li
                key={id}
                className="list-group-item d-flex justify-content-between align-items-center"
              >
                <div style={{ maxWidth: "70%" }}>
                  <div style={{ fontWeight: 700 }}>{job.companyName}</div>
                  <div style={{ color: "#6b7280" }}>{job.jobRole}</div>
                </div>

                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => deleteJob(id, job.companyName)}
                >
                  Delete
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const styles = {
  box: {
    background: "#fff",
    padding: 20,
    borderRadius: 12,
    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
  },
  heading: { color: "#0ea5a4" },
  desc: { color: "#475569" },
};

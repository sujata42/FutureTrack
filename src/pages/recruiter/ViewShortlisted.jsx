// // // src/pages/recruiter/ViewShortlist.jsx
// // import React, { useEffect, useState } from "react";
// // import {
// //   BarChart,
// //   Bar,
// //   XAxis,
// //   YAxis,
// //   CartesianGrid,
// //   Tooltip,
// //   ResponsiveContainer,
// //   LabelList,
// // } from "recharts";

// // const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

// // const ViewShortlist = () => {
// //   const [jobs, setJobs] = useState([]);
// //   const [filteredJobs, setFilteredJobs] = useState([]);
// //   const [jobId, setJobId] = useState("");
// //   const [threshold, setThreshold] = useState(60);
// //   const [files, setFiles] = useState([]);
// //   const [results, setResults] = useState([]); // all results
// //   const [shortlisted, setShortlisted] = useState([]); // threshold filtered
// //   const [loading, setLoading] = useState(false);
// //   const [msg, setMsg] = useState("");

// //   // Try to detect recruiter identity (adjust to your auth storage key)
// //   const recruiterEmail = localStorage.getItem("collegeEmail") || localStorage.getItem("email") || null;

// //   useEffect(() => {
// //     const fetchJobs = async () => {
// //       try {
// //         const res = await fetch(`${API_BASE}/api/jobs`);
// //         if (!res.ok) throw new Error("Failed to fetch jobs");
// //         const data = await res.json();

// //         setJobs(data || []);

// //         // If recruiterEmail available, filter to only jobs posted by them.
// //         if (recruiterEmail) {
// //           const mine = (data || []).filter(
// //             (j) =>
// //               (j.posted_by && j.posted_by.toLowerCase() === recruiterEmail.toLowerCase()) ||
// //               (j.posted_by === "recruiter") // fallback if backend uses role label
// //           );
// //           setFilteredJobs(mine);
// //         } else {
// //           // If no email known, allow all jobs (recruiter can pick)
// //           setFilteredJobs(data || []);
// //         }
// //       } catch (err) {
// //         console.error("Error fetching jobs:", err);
// //         setJobs([]);
// //         setFilteredJobs([]);
// //       }
// //     };

// //     fetchJobs();
// //   }, [recruiterEmail]);

// //   const handleFileChange = (e) => {
// //     setFiles(Array.from(e.target.files));
// //   };

// //   const handleSubmit = async () => {
// //     if (!jobId) {
// //       alert("Please select a job.");
// //       return;
// //     }
// //     if (files.length === 0) {
// //       alert("Please upload at least one resume (PDF).");
// //       return;
// //     }

// //     setLoading(true);
// //     setMsg("Analyzing...");

// //     try {
// //       const formData = new FormData();
// //       formData.append("jobId", jobId);
// //       formData.append("threshold", threshold);
// //       files.forEach((f) => formData.append("resumes", f));

// //       const res = await fetch(`${API_BASE}/api/recruiter/shortlist`, {
// //         method: "POST",
// //         body: formData,
// //       });

// //       const data = await res.json();
// //       if (!res.ok) {
// //         throw new Error(data.error || "Shortlist failed");
// //       }

// //       // results (all) and shortlisted (>= threshold) are returned
// //       setResults(data.results || []);
// //       setShortlisted(data.shortlisted || []);
// //       setMsg(`Analysis complete. Processed ${data.count || 0} resumes. Shortlisted: ${ (data.shortlisted || []).length }`);
// //     } catch (err) {
// //       console.error("Shortlist error:", err);
// //       setMsg("Error: " + (err.message || "Unknown error"));
// //       setResults([]);
// //       setShortlisted([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   // Data for bar chart: use results mapped to {email, matchScore}
// //   const chartData = (results || []).map((r, idx) => ({
// //     email: r.email === "N/A" ? `file-${idx + 1}` : r.email,
// //     matchScore: Number(r.matchScore || 0),
// //   }));

// //   return (
// //     <div className="container mt-4" style={styles.container}>
// //       <h2 style={styles.heading}>Recruiter — Auto Shortlist & Skill Gap</h2>
// //       <p style={styles.desc}>
// //         Choose one of your posted jobs, set threshold and upload resumes (PDF). The system will return match %
// //         and missing skills for each resume.
// //       </p>

// //       <div style={styles.section}>
// //         <label style={styles.label}>Select Job (posted by you):</label>
// //         <select value={jobId} onChange={(e) => setJobId(e.target.value)} style={styles.select}>
// //           <option value="">-- Choose job --</option>
// //           {filteredJobs.map((j) => (
// //             <option key={j._id || j.id} value={j._id || j.id}>
// //               {j.companyName} — {j.jobRole} {j.posted_by ? `(by ${j.posted_by})` : ""}
// //             </option>
// //           ))}
// //         </select>
// //       </div>

// //       <div style={styles.section}>
// //         <label style={styles.label}>Match Threshold (%)</label>
// //         <input
// //           type="number"
// //           min="0"
// //           max="100"
// //           value={threshold}
// //           onChange={(e) => setThreshold(e.target.value)}
// //           style={styles.input}
// //         />
// //       </div>

// //       <div style={styles.section}>
// //         <label style={styles.label}>Upload Resumes (PDF, multiple allowed)</label>
// //         <input type="file" accept="application/pdf" multiple onChange={handleFileChange} style={styles.inputFile} />
// //       </div>

// //       <div style={styles.actions}>
// //         <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}>
// //           {loading ? "Analyzing..." : "Run Shortlist"}
// //         </button>
// //       </div>

// //       {msg && <p style={styles.message}>{msg}</p>}

// //       {/* Results table */}
// //       {results && results.length > 0 && (
// //         <div style={styles.resultBox}>
// //           <h4>Results</h4>
// //           <table className="table table-bordered mt-3">
// //             <thead>
// //               <tr>
// //                 <th>#</th>
// //                 <th>Email</th>
// //                 <th>Match %</th>
// //                 <th>Missing Skills</th>
// //               </tr>
// //             </thead>
// //             <tbody>
// //               {results.map((r, i) => (
// //                 <tr key={i}>
// //                   <td>{i + 1}</td>
// //                   <td>{r.email || "N/A"}</td>
// //                   <td>{r.matchScore ?? 0}%</td>
// //                   <td>{(r.missingSkills && r.missingSkills.length) ? r.missingSkills.join(", ") : "None"}</td>
// //                 </tr>
// //               ))}
// //             </tbody>
// //           </table>
// //         </div>
// //       )}

// //       {/* Chart */}
// //       {chartData.length > 0 && (
// //         <div style={{ marginTop: 30, height: 350 }}>
// //           <h5 style={{ textAlign: "center" }}>Match % per Resume</h5>
// //           <ResponsiveContainer width="100%" height="100%">
// //             <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 30 }}>
// //               <CartesianGrid strokeDasharray="3 3" />
// //               <XAxis dataKey="email" angle={-25} textAnchor="end" interval={0} height={60} />
// //               <YAxis domain={[0, 100]} />
// //               <Tooltip />
// //               <Bar dataKey="matchScore" fill="#0ea5a4" radius={[6, 6, 0, 0]}>
// //                 <LabelList dataKey="matchScore" position="top" />
// //               </Bar>
// //             </BarChart>
// //           </ResponsiveContainer>
// //         </div>
// //       )}

// //       {/* Shortlisted section */}
// //       {shortlisted && shortlisted.length > 0 && (
// //         <div style={{ marginTop: 20 }}>
// //           <h5>Shortlisted (>= {threshold}%)</h5>
// //           <ul className="list-group">
// //             {shortlisted.map((s, idx) => (
// //               <li key={idx} className="list-group-item">
// //                 {idx + 1}. {s.email || "N/A"} — {s.matchScore ?? 0}%
// //               </li>
// //             ))}
// //           </ul>
// //         </div>
// //       )}
// //     </div>
// //   );
// // };

// // const styles = {
// //   container: {
// //     background: "#fff",
// //     borderRadius: 12,
// //     padding: 20,
// //     boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
// //   },
// //   heading: { color: "#0ea5a4", marginBottom: 8 },
// //   desc: { color: "#475569" },
// //   section: { marginTop: 12 },
// //   label: { display: "block", fontWeight: 600, marginBottom: 6 },
// //   select: { width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ddd" },
// //   input: { width: "100%", padding: 8, borderRadius: 8, border: "1px solid #ddd" },
// //   inputFile: { display: "block" },
// //   actions: { marginTop: 14 },
// //   message: { marginTop: 12, fontWeight: 600 },
// //   resultBox: { marginTop: 16 },
// // };

// // export default ViewShortlist;







// // src/pages/recruiter/ViewShortlist.jsx
// import React, { useEffect, useState } from "react";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
//   LabelList,
// } from "recharts";

// const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

// const ViewShortlist = () => {
//   const [jobs, setJobs] = useState([]);
//   const [jobId, setJobId] = useState("");
//   const [threshold, setThreshold] = useState(60);
//   const [files, setFiles] = useState([]);
//   const [results, setResults] = useState([]);
//   const [shortlisted, setShortlisted] = useState([]);
//   const [uploadedFiles, setUploadedFiles] = useState([]);
//   const [msg, setMsg] = useState("");
//   const [loading, setLoading] = useState(false);

//   // Fetch only recruiter jobs
//   useEffect(() => {
//     const fetchJobs = async () => {
//       try {
//         const res = await fetch(`${API_BASE}/api/jobs`);
//         const data = await res.json();

//         // ONLY recruiter jobs
//         const recruiterJobs = data.filter(
//           (job) => job.posted_by === "recruiter"
//         );

//         setJobs(recruiterJobs);
//       } catch (err) {
//         console.error("Error fetching jobs:", err);
//       }
//     };

//     fetchJobs();
//   }, []);

//   const handleFileChange = (e) => {
//     setFiles(Array.from(e.target.files));
//   };

//   // Upload resumes only
//   const uploadResumes = async () => {
//     if (!jobId) return alert("Select a job first!");
//     if (!files.length) return alert("Upload some resumes!");

//     const formData = new FormData();
//     formData.append("jobId", jobId);
//     files.forEach((f) => formData.append("resumes", f));

//     try {
//       const res = await fetch(`${API_BASE}/api/recruiter/upload-resumes`, {
//         method: "POST",
//         body: formData,
//       });

//       const data = await res.json();

//       if (!res.ok) throw new Error(data.error);

//       setUploadedFiles(data.files);
//       setMsg("Resumes uploaded successfully.");

//     } catch (err) {
//       console.error(err);
//       setMsg("Upload failed: " + err.message);
//     }
//   };

//   // Run shortlisting + skill gap analysis
//   const runAnalysis = async () => {
//     if (!jobId) return alert("Select a job!");
//     if (!files.length) return alert("Upload resumes first!");

//     setLoading(true);
//     setMsg("Analyzing resumes...");

//     try {
//       const formData = new FormData();
//       formData.append("jobId", jobId);
//       formData.append("threshold", threshold);
//       files.forEach((f) => formData.append("resumes", f));

//       const res = await fetch(`${API_BASE}/api/recruiter/shortlist`, {
//         method: "POST",
//         body: formData,
//       });
//       const data = await res.json();

//       if (!res.ok) throw new Error(data.error);

//       setResults(data.results || []);
//       setShortlisted(data.shortlisted || []);
//       setMsg("Analysis complete!");

//     } catch (err) {
//       console.error(err);
//       setMsg("Error: " + err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Chart data
//   const chartData = results.map((r, i) => ({
//     email: r.email,
//     matchScore: Number(r.matchScore),
//   }));

//   return (
//     <div className="container mt-4 p-3" style={styles.container}>
//       <h2 style={styles.heading}>Recruiter – Auto Shortlist + Skill Gap</h2>

//       {/* Select job */}
//       <div style={styles.section}>
//         <label style={styles.label}>Select Job:</label>
//         <select
//           value={jobId}
//           onChange={(e) => setJobId(e.target.value)}
//           style={styles.select}
//         >
//           <option value="">-- Select Job --</option>
//           {jobs.map((j) => (
//             <option key={j._id} value={j._id}>
//               {j.companyName} — {j.jobRole}
//             </option>
//           ))}
//         </select>
//       </div>

//       {/* Threshold */}
//       <div style={styles.section}>
//         <label style={styles.label}>Threshold (%)</label>
//         <input
//           type="number"
//           value={threshold}
//           min="0"
//           max="100"
//           onChange={(e) => setThreshold(e.target.value)}
//           style={styles.input}
//         />
//       </div>

//       {/* Upload resumes */}
//       <div style={styles.section}>
//         <label style={styles.label}>Upload resumes (PDF):</label>
//         <input type="file" multiple accept="application/pdf" onChange={handleFileChange} />
//       </div>

//       <button className="btn btn-secondary mt-2" onClick={uploadResumes}>
//         Upload Resumes
//       </button>

//       <button className="btn btn-primary mt-2 ms-2" onClick={runAnalysis}>
//         {loading ? "Analyzing..." : "Run Analysis"}
//       </button>

//       {msg && <p style={styles.msg}>{msg}</p>}

//       {/* Uploaded resumes list */}
//       {uploadedFiles.length > 0 && (
//         <div className="mt-3">
//           <h5>Uploaded Resumes</h5>
//           <ul>
//             {uploadedFiles.map((f, i) => (
//               <li key={i}>
//                 <a
//                   href={`${API_BASE}/api/recruiter/resume/${jobId}/${f}`}
//                   target="_blank"
//                   rel="noopener noreferrer"
//                 >
//                   {f}
//                 </a>
//               </li>
//             ))}
//           </ul>
//         </div>
//       )}

//       {/* Results */}
//       {results.length > 0 && (
//         <>
//           <h4 className="mt-4">Results</h4>
//           <table className="table table-bordered">
//             <thead>
//               <tr>
//                 <th>#</th>
//                 <th>Email</th>
//                 <th>Match %</th>
//                 <th>Missing Skills</th>
//               </tr>
//             </thead>
//             <tbody>
//               {results.map((r, i) => (
//                 <tr key={i}>
//                   <td>{i + 1}</td>
//                   <td>{r.email}</td>
//                   <td>{r.matchScore}%</td>
//                   <td>{r.missingSkills.join(", ") || "None"}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>

//           {/* Chart */}
//           <div style={{ height: 300 }}>
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart data={chartData}>
//                 <CartesianGrid strokeDasharray="3 3" />
//                 <XAxis dataKey="email" angle={-25} textAnchor="end" />
//                 <YAxis />
//                 <Tooltip />
//                 <Bar dataKey="matchScore" fill="#0ea5a4">
//                   <LabelList dataKey="matchScore" position="top" />
//                 </Bar>
//               </BarChart>
//             </ResponsiveContainer>
//           </div>

//           <h4 className="mt-4">Shortlisted (≥ {threshold}%)</h4>
//           <ul className="list-group">
//             {shortlisted.map((s, i) => (
//               <li className="list-group-item" key={i}>
//                 {i + 1}. {s.email} — {s.matchScore}%
//               </li>
//             ))}
//           </ul>
//         </>
//       )}
//     </div>
//   );
// };

// const styles = {
//   container: {
//     background: "#fff",
//     borderRadius: 10,
//     boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
//   },
//   heading: { color: "#0ea5a4" },
//   section: { marginTop: 15 },
//   label: { fontWeight: 600 },
//   select: { width: "100%", padding: 8, borderRadius: 8 },
//   input: { width: "100%", padding: 8, borderRadius: 8 },
//   msg: { marginTop: 10, fontWeight: "bold" },
// };

// export default ViewShortlist;





// src/pages/recruiter/ViewShortlist.jsx
import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";

const API_BASE = process.env.REACT_APP_API_BASE_URL || "http://localhost:5000";

const ViewShortlist = () => {
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  const [threshold, setThreshold] = useState(60);
  const [files, setFiles] = useState([]);

  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);

  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const recruiterEmail =
    localStorage.getItem("collegeEmail") || localStorage.getItem("email");

  // Load recruiter jobs
  useEffect(() => {
    const loadJobs = async () => {
      const res = await fetch(`${API_BASE}/api/jobs`);
      const data = await res.json();

      const recruiterJobs = data.filter(
        (job) =>
          job.posted_by === "recruiter" ||
          `${job.posted_by}`.toLowerCase() === `${recruiterEmail}`.toLowerCase()
      );

      setJobs(recruiterJobs);
    };

    loadJobs();
  }, [recruiterEmail]);

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  // ----------------------------
  // UPLOAD RESUMES (FOR VIEWRESUMES PAGE)
  // ----------------------------
  const uploadResumes = async () => {
    if (!jobId) return alert("Select a job first!");
    if (files.length === 0) return alert("Upload resumes!");

    const formData = new FormData();
    formData.append("jobId", jobId);
    files.forEach((f) => formData.append("resumes", f));

    const res = await fetch(`${API_BASE}/api/recruiter/upload-resumes`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) return alert(data.error);

    setUploadedFiles(data.files);
    setMsg("Resumes uploaded successfully!");
  };

  // ----------------------------
  // SHORTLISTING
  // ----------------------------
  const runAnalysis = async () => {
    if (!jobId) return alert("Select a job!");
    if (!files.length) return alert("Upload resumes!");

    setLoading(true);
    setMsg("Processing...");

    const formData = new FormData();
    formData.append("jobId", jobId);
    formData.append("threshold", threshold);
    files.forEach((f) => formData.append("resumes", f));

    const res = await fetch(`${API_BASE}/api/recruiter/shortlist`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    if (!res.ok) {
      setMsg("Error: " + data.error);
      setLoading(false);
      return;
    }

    setResults(data.results);
    setShortlisted(data.shortlisted);
    setMsg("Analysis complete!");

    const JOB = jobs.find((j) => j._id === jobId);
    setSelectedJob(JOB);

    setLoading(false);
  };

  // ----------------------------
  // DOWNLOAD REPORT PDF
  // ----------------------------
  const downloadReport = async () => {
    if (!selectedJob) return alert("Select a job!");
    if (!shortlisted.length) return alert("No shortlisted students!");

    const payload = {
      shortlisted,
      companyName: selectedJob.companyName,
      jobRole: selectedJob.jobRole,
      threshold,
    };

    const res = await fetch(`${API_BASE}/api/recruiter/generate-report/${jobId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) return alert(data.error);

    window.open(`${API_BASE}${data.url}`, "_blank");
  };

  // Chart Data
  const chartData = results.map((r) => ({
    email: r.email,
    matchScore: Number(r.matchScore),
  }));

  return (
    <div className="container mt-4 p-3" style={styles.container}>
      <h2 style={styles.heading}>Recruiter — Auto Shortlist & Skill Gap</h2>

      {/* Select Job */}
      <div style={styles.section}>
        <label style={styles.label}>Select Job:</label>
        <select
          value={jobId}
          onChange={(e) => setJobId(e.target.value)}
          style={styles.select}
        >
          <option value="">-- Select Job --</option>
          {jobs.map((j) => (
            <option key={j._id} value={j._id}>
              {j.companyName} — {j.jobRole}
            </option>
          ))}
        </select>
      </div>

      {/* Threshold */}
      <div style={styles.section}>
        <label style={styles.label}>Threshold (%)</label>
        <input
          type="number"
          min="0"
          max="100"
          value={threshold}
          onChange={(e) => setThreshold(e.target.value)}
          style={styles.input}
        />
      </div>

      {/* File Upload */}
      <div style={styles.section}>
        <label style={styles.label}>Upload Resumes (PDF):</label>
        <input type="file" multiple accept="application/pdf" onChange={handleFileChange} />
      </div>

      {/* Buttons */}
      <button className="btn btn-secondary mt-2" onClick={uploadResumes}>
        Upload Resumes
      </button>

      <button className="btn btn-primary mt-2 ms-2" onClick={runAnalysis}>
        {loading ? "Analyzing..." : "Run Analysis"}
      </button>

      {msg && <p style={styles.msg}>{msg}</p>}

      {/* Show uploaded resume filenames */}
      {uploadedFiles.length > 0 && (
        <>
          <h5 className="mt-3">Uploaded Files</h5>
          <ul>
            {uploadedFiles.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <>
          <h4 className="mt-4">Results</h4>
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>#</th>
                <th>Email</th>
                <th>Match %</th>
                <th>Missing Skills</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{r.email}</td>
                  <td>{r.matchScore}%</td>
                  <td>{r.missingSkills.join(", ") || "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Chart */}
          <div style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="email" angle={-30} textAnchor="end" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="matchScore" fill="#0ea5a4">
                  <LabelList dataKey="matchScore" position="top" />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Shortlisted */}
          <h4 className="mt-4">Shortlisted (≥ {threshold}%)</h4>
          <ul className="list-group">
            {shortlisted.map((s, i) => (
              <li key={i} className="list-group-item">
                {i + 1}. {s.email} — {s.matchScore}%
              </li>
            ))}
          </ul>

          {/* Download PDF Button */}
          <button className="btn btn-success mt-3" onClick={downloadReport}>
            Download Report PDF
          </button>
        </>
      )}
    </div>
  );
};

const styles = {
  container: { background: "#fff", borderRadius: 12, padding: 20 },
  heading: { color: "#0ea5a4" },
  section: { marginTop: 15 },
  label: { fontWeight: 600 },
  select: { width: "100%", padding: 8, borderRadius: 8 },
  input: { width: "100%", padding: 8, borderRadius: 8 },
  msg: { fontWeight: "bold", marginTop: 10 },
};

export default ViewShortlist;

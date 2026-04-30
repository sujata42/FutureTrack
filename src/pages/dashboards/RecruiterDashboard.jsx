import React from 'react';
import { Link } from 'react-router-dom';

const RecruiterDashboard = () => {
  return (
    <>
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700;900&display=swap');
          
          .dashboard-page {
            font-family: 'Inter', sans-serif;
            background-color: #f0f2f5;
            min-height: 100vh;
            padding: 2rem 1rem;
          }
          
          .dashboard-title {
            font-size: 2.5rem;
            font-weight: 800;
            color: #1a2b4b;
            text-align: center;
            margin-bottom: 2.5rem;
          }
          
          .dashboard-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
          }
          
          .dashboard-card {
            background-color: #ffffff;
            border-radius: 1rem;
            box-shadow: 0 10px 20px rgba(0, 0, 0, 0.05);
            padding: 2rem;
            border-left: 5px solid transparent;
            transition: all 0.3s ease;
            display: flex;
            flex-direction: column;
          }
          
          .dashboard-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1);
          }

          .dashboard-card-1:hover { border-left-color: #3b82f6; }
          .dashboard-card-2:hover { border-left-color: #22c55e; }
          .dashboard-card-3:hover { border-left-color: #facc15; }
          .dashboard-card-4:hover { border-left-color: #ef4444; }
          
          .card-title {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1a2b4b;
            margin-bottom: 0.75rem;
          }
          
          .card-text {
            color: #4b5563;
            flex-grow: 1;
          }
          
          .card-link {
            display: inline-block;
            margin-top: 1.5rem;
            padding: 0.75rem 1.5rem;
            background-color: #1a2b4b;
            color: #ffffff;
            border-radius: 9999px;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.3s ease;
            border: 1px solid transparent;
            text-align: center;
          }
          
          .card-link:hover {
            background-color: #3b82f6;
            transform: translateY(-2px);
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
          }

          .card-1 .card-link { background-color: #3b82f6; }
          .card-1 .card-link:hover { background-color: #2563eb; }
          
          .card-2 .card-link { background-color: #22c55e; }
          .card-2 .card-link:hover { background-color: #16a34a; }
          
          .card-3 .card-link { background-color: #facc15; color: #1a2b4b; }
          .card-3 .card-link:hover { background-color: #eab308; }
          
          .card-4 .card-link { background-color: #ef4444; }
          .card-4 .card-link:hover { background-color: #dc2626; }
          
          @media (max-width: 768px) {
            .dashboard-title {
              font-size: 2rem;
            }
          }
        `}
      </style>
      <div className="dashboard-page">
        <h2 className="dashboard-title">💼 Recruiter Dashboard</h2>
        <div className="dashboard-grid">
          
          <div className="dashboard-card dashboard-card-1">
            <h5 className="card-title">📢 Post Internships</h5>
            <p className="card-text">Create job or internship listings and define requirements.</p>
            <Link to="/recruiter/post-job" className="card-link card-1">Post New</Link>
          </div>
          
          <div className="dashboard-card dashboard-card-2">
            <h5 className="card-title">✅ Auto-Shortlisted Students</h5>
            <p className="card-text">View AI-generated list of top-matching candidates for your jobs.</p>
            <Link to="/recruiter/view-shortlisted" className="card-link card-2">View Shortlist</Link>
          </div>
          
          <div className="dashboard-card dashboard-card-3">
            <h5 className="card-title">📄 View Candidate Resumes</h5>
            <p className="card-text">Browse resumes and profiles of applied students.</p>
            <Link to="/recruiter/resumes" className="card-link card-3">View Resumes</Link>
          </div>
          
          <div className="dashboard-card dashboard-card-3">
            <h5 className="card-title">📄 uploaded information</h5>
            <p className="card-text">See all the uploaded comapany information.</p>
            <Link to="/recruiter/UploadInfo" className="card-link card-3">View Info</Link>
          </div>
          

        </div>
      </div>
    </>
  );
};

export default RecruiterDashboard;

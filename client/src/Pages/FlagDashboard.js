import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./styles/FlagDashboard.css"; // We'll create this CSS file
import dotenv from 'dotenv';
dotenv.config();

export default function FlagDashboard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");


  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
    if (!user || user.email !== "prabanjan2212053@ssn.edu.in") {
      // Not admin → kick back to home
      return navigate("/");
    }

    // Load reported posts
    setLoading(true);
    axios
      .get('${process.env.REACT_APP_API_URL}/api/posts/reported', {
    headers: { Authorization: `Bearer ${token}` }
  })
      .then((res) => {
        setPosts(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load reported posts");
        setLoading(false);
      });
  }, [navigate]);

  const handleGoHome = () => {
    navigate("/home");
  };

  const deletePost = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/api/posts/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
      setPosts(posts.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to delete post");
    }
  };

  const dismissReports = async (id) => {
    try {
      await axios.put(`${process.env.REACT_APP_API_URL}/api/posts/${id}/dismiss-reports`, {
    headers: { Authorization: `Bearer ${token}` }
  });
      setPosts(posts.filter((p) => p._id !== id));
    } catch (err) {
      console.error(err);
      setError("Failed to dismiss reports");
    }
  };

  if (loading) {
    return (
      <div className="flag-dashboard-container">
        <div className="loading-spinner">Loading reported posts...</div>
      </div>
    );
  }

  return (
    <div className="flag-dashboard-container">
      <div className="flag-dashboard-card">
        <header className="dashboard-header">
          <h1>🚩 Flagged Posts Dashboard</h1>
           <p className="dashboard-subtitle">Admin moderation panel</p>
          <button onClick={handleGoHome} className="homepage-button" title="Return to Homepage">
            Home
          </button>
          {error && <div className="error-message">{error}</div>}
        </header>

        {posts.length === 0 ? (
          <div className="empty-state">
            <p>No reported posts at this time.</p>
            <p>Everything looks good! ✅</p>
          </div>
        ) : (
          <div className="posts-list">
            {posts.map((p) => (
              <div key={p._id} className="post-card">
                <div className="post-header">
                  <span className="post-author">
                    {p.reveal ? p.username : `Anonymous ${p.anonid}`}
                  </span>
                  <span className="post-date">
                    {new Date(p.createdAt).toLocaleString()}
                  </span>
                </div>
                
                <p className="post-content">{p.text}</p>
                
                {p.image && (
                  <div className="post-image">
                    <img src={p.image} alt="Post content" />
                  </div>
                )}
                
                <div className="post-meta">
                  <span className="post-category">#{p.type}</span>
                  <span className="report-count">🚩 {p.report} report</span>
                </div>
                
                <div className="moderation-actions">
                  <button 
                    className="dismiss-btn"
                    onClick={() => dismissReports(p._id)}
                  >
                    Dismiss Reports
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => deletePost(p._id)}
                  >
                    Delete Post
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./styles/AnnouncementPage.css";
import { useNavigate } from "react-router-dom";

const AnnouncementPage = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", imageurl: "" });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const isAdmin = user?.email === process.env.REACT_APP_ADMIN_EMAIL;
  // Get token from localStorage to use in axios requests
  const token = localStorage.getItem("token");

  const handleGoHome = () => {
    navigate("/home");
  };
  
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
    if (!storedUser) {
      // Not admin → kick back to home
      return navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    fetchAnnouncements();
  }, []);


  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_API_URL}/api/announcement/gt` , {
    headers: { Authorization: `Bearer ${token}` }
  });
      setAnnouncements(res.data);
    } catch (err) {
      console.error("Failed to fetch announcements:", err);
      setError("Failed to load announcements");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      setError("Title and description are required");
      return;
    }

    try {
      setError("");
      await axios.post(`${process.env.REACT_APP_BACKEND_API_URL}/api/announcement/pt`, form, {
    headers: { Authorization: `Bearer ${token}` }
  });
      setForm({ title: "", description: "", imageurl: "" });
      fetchAnnouncements();
    } catch (err) {
      console.error("Failed to create announcement:", err);
      setError("Failed to create announcement");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;

    try {
      await axios.delete(`${process.env.REACT_APP_BACKEND_API_URL}/api/announcement/dl/${id}`, {
    headers: { Authorization: `Bearer ${token}` }
  });
      fetchAnnouncements();
    } catch (err) {
      console.error("Failed to delete announcement:", err);
      setError("Failed to delete announcement");
    }
  };

  if (loading) {
    return (
      <div className="announcement-container">
        <div className="loading-spinner">Loading announcements...</div>
      </div>
    );
  }

  return (
    <div className="announcement-container">
      <div className="announcement-card">
        <header className="announcement-header">
          <h1>📢 Announcements</h1>
          <p>Important updates and community news</p>
          <button onClick={handleGoHome} className="homepage-button" title="Return to Homepage">
            🏠 Home
          </button>
          
          {/* Show admin badge if user is admin */}
          {isAdmin && (
            <div className="admin-badge">
              👑 Admin Mode
            </div>
          )}
        </header>

        {error && <div className="error-message">{error}</div>}

        {/* ✅ Only admin can see this form */}
        {isAdmin && (
          <div className="form-section">
            <h2>Create New Announcement</h2>
            <form onSubmit={handleSubmit} className="announcement-form">
              <div className="form-group">
                <label htmlFor="title">Title</label>
                <input
                  id="title"
                  type="text"
                  placeholder="Enter announcement title"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  placeholder="Enter announcement details"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="form-textarea"
                  rows="4"
                />
              </div>

              <div className="form-group">
                <label htmlFor="imageurl">Image URL (optional)</label>
                <input
                  id="imageurl"
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={form.imageurl}
                  onChange={(e) => setForm({ ...form, imageurl: e.target.value })}
                  className="form-input"
                />
              </div>

              <button type="submit" className="submit-button">
                📌 Post Announcement
              </button>
            </form>
          </div>
        )}

        {/* Announcements List */}
        <div className="announcements-list">
          <h2>Current Announcements ({announcements.length})</h2>
          {announcements.length === 0 ? (
            <div className="empty-state">
              <p>No announcements yet. {isAdmin ? "Be the first to post one!" : ""}</p>
            </div>
          ) : (
            <div className="announcements-grid">
              {announcements.map((a) => (
                <div key={a._id} className="announcement-item">
                  <div className="announcement-item-header">
                    <h3 className="announcement-title">{a.title}</h3>
                    {isAdmin && (
                      <button 
                        onClick={() => handleDelete(a._id)} 
                        className="delete-button" 
                        title="Delete announcement"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                  
                  {a.createdAt && (
                    <div className="announcement-date">
                      {new Date(a.createdAt).toLocaleString()}
                    </div>
                  )}
                  
                  <p className="announcement-description">{a.description}</p>
                  
                  {a.imageurl && (
                    <div className="announcement-image-container">
                      <div className="announcement-image">
                        <img 
                          src={a.imageurl} 
                          alt="Announcement visual" 
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                          loading="lazy"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnnouncementPage;
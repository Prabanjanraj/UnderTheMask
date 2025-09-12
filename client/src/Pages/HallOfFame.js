import React, { useState, useEffect } from "react";
import axios from "axios";
import "./styles/HallOfFame.css";
import { useNavigate } from "react-router-dom";

export default function HallOfFame() {
  const [topPosts, setTopPosts] = useState({});
  const [shadow, setShadow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [whiteness, setWhiteness] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (!storedUser) {
      return navigate("/");
    }
  }, [navigate]);

  useEffect(() => {
    async function fetchData() {
      try {
        // Run all requests in parallel
        const token = localStorage.getItem("token");
        const [postsRes, shadowRes, whitenessRes] = await Promise.all([
          axios.get(`${process.env.REACT_APP_BACKEND_API_URL}/api/hall/top`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${process.env.REACT_APP_BACKEND_API_URL}/api/hall/shadow`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${process.env.REACT_APP_BACKEND_API_URL}/api/hall/whiteness`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        setTopPosts(postsRes.data);
        setShadow(shadowRes.data);
        setWhiteness(whitenessRes.data);
      } catch (err) {
        console.error("Hall of Fame error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

   const handleGoHome = () => {
    navigate("/home");
  };

  if (loading) {
    return (
      <div className="hof-container">
        <div className="hof-background"></div>
        <div className="loading-spinner">Loading Hall of Fame...</div>
      </div>
    );
  }

  return (
    <div className="hof-container">
      <div className="hof-background"></div>
      <div className="hof-card">
        <header className="hof-header">
          <h1>Hall of Fame</h1>
          <p>Celebrating the most remarkable contributions to our community</p>
          <button onClick={handleGoHome} className="homepage-button" title="Return to Homepage">
            Home
          </button>
        </header>

        <div className="hof-sections">
          {/* Shadow user */}
          <section className="hof-section">
            <div className="section-header">
              <span className="trophy-icon">👤</span>
              <h2>The Shadow</h2>
            </div>
            <p className="section-description">Most Anonymous Posts</p>
            {shadow ? (
              <div className="winner-card">
                <div className="winner-info">
                  <span className="winner-name">{shadow._id}</span>
                  <span className="winner-count">{shadow.postCount} posts</span>
                </div>
                <div className="winner-badge">#1 Shadow</div>
              </div>
            ) : (
              <p className="no-data">No anonymous posts found</p>
            )}
          </section>

          {/* Whiteness user */}
          <section className="hof-section">
            <div className="section-header">
              <span className="trophy-icon">👤</span>
              <h2>The Whiteness</h2>
            </div>
            <p className="section-description">Most Revealed Posts</p>
            {whiteness ? (
              <div className="winner-card">
                <div className="winner-info">
                  <span className="winner-name">{whiteness._id}</span>
                  <span className="winner-count">{whiteness.postCount} posts</span>
                </div>
                <div className="winner-badge">#1 Revealer</div>
              </div>
            ) : (
              <p className="no-data">No revealed posts found</p>
            )}
          </section>

          {/* Top posts by category */}
          <section className="hof-section">
            <div className="section-header">
              <span className="trophy-icon">⭐</span>
              <h2>Category Champions</h2>
            </div>
            <p className="section-description">Top posts in each category</p>
            
            <div className="category-grid">
              {Object.keys(topPosts).map((cat) => {
                const post = topPosts[cat];
                return (
                  <div key={cat} className="category-card">
                    <div className="category-header">
                      <h3>{cat}</h3>
                    </div>
                    {post ? (
                      <div className="post-content">
                        <p className="post-text">"{post.text}"</p>
                        <div className="post-author">
                          <strong>{post.username}</strong>
                        </div>
                        <div className="reactions">
                          <span className="reaction">😂 {post.reactions?.LOL || 0}</span>
                          <span className="reaction">🤝 {post.reactions?.Relatable || 0}</span>
                          <span className="reaction">😲 {post.reactions?.Damn || 0}</span>
                        </div>
                        <div className="total-reactions">
                          🏆 Total: {post.totalReactions} reactions
                        </div>
                      </div>
                    ) : (
                      <p className="no-data">No posts found in this category</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
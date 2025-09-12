import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import profileBg from "./p4.jpg";
import "./styles/HomePage.css";

function HomePage() {
  // ─── State ────────────────────────────────────────────────────────────────
  const [drawerOpen,      setDrawerOpen]      = useState(false);
  const [user,            setUser]            = useState(null);
  const [activeDialog,    setActiveDialog]    = useState(null);
  const [posts,           setPosts]           = useState([]);
  const [selectedCategory,setSelectedCat]     = useState("All");
  const [text,            setText]            = useState("");
  const [image,           setImage]           = useState(null);
  const [reveal,          setReveal]          = useState(false);
  const [type,            setType]            = useState("Roast");
  const [showPostForm,    setShowPostForm]    = useState(false);
  const [showFeedback,    setShowFeedback]    = useState(false);
  const [feedbackText,    setFeedbackText]    = useState("");
  const [showScrollTop,   setShowScrollTop]   = useState(false);
  const [maskAnim,        setMaskAnim]        = useState(false);
  const [commentText,     setCommentText]     = useState("");
  const [commentReveal,   setCommentReveal]   = useState(false);
  const [openCommentsFor, setOpenCommentsFor] = useState(null);
  const [page,            setPage]            = useState(1);
  const [filter,          setFilter]          = useState("");
  const [imageModalOpen, setImageModalOpen]   = useState(false);
  const [imageToShow,    setImageToShow]      = useState(null);



  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isAdmin = user?.email === process.env.REACT_APP_ADMIN_EMAIL;

  
  // ─── Load posts and check session ─────────────────────────────────────────
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    const loginTime  = localStorage.getItem("loginTime");
    const oneHour    = 60 * 60 * 1000;
    

    if (!storedUser || !loginTime || Date.now() - loginTime > oneHour) {
      localStorage.removeItem("user");
      localStorage.removeItem("loginTime");
      navigate("/");
    } else {
      setUser(storedUser);
      fetchPosts();
    }
  }, [navigate]);

  useEffect(() => {
  const handlePopState = (event) => {
    // prevent going back to login
    navigate("/home", { replace: true });
  };
  window.addEventListener("popstate", handlePopState);

  return () => {
    window.removeEventListener("popstate", handlePopState);
  };
  }, [navigate]);

  useEffect(() => {
  const handleScroll = () => {
    if (window.scrollY > 300) {
      setShowScrollTop(true);
    } else {
      setShowScrollTop(false);
    }
  };
  window.addEventListener("scroll", handleScroll);
  return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // ─── Fetch posts ──────────────────────────────────────────────────────────


  const fetchPosts = async (pageNumber = 1, filterValue = "") => {
  try {
    const res = await axios.get(
      `${process.env.REACT_APP_BACKEND_API_URL}/api/posts?page=${pageNumber}&limit=50&filter=${filterValue}`, {
    headers: { Authorization: `Bearer ${token}` }
  }
    );
    setPosts(res.data);
  } catch (err) {
    console.error("Failed to load posts", err);
  }
};

useEffect(() => {
  fetchPosts(page, filter);
}, [page, filter]);





  // ─── Logout ──────────────────────────────────────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("loginTime");
    navigate("/");
  };

  // ─── Create a new post ────────────────────────────────────────────────────
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!text.trim()) return alert("Text is required");

    try {
      const formData = new FormData();
      formData.append("username", user.username);
      formData.append("anonid",   user.anonid);
      formData.append("text",     text);
      formData.append("reveal",   reveal);
      formData.append("type",     type);
      if (image) formData.append("image", image);

      await axios.post(`${process.env.REACT_APP_BACKEND_API_URL}/api/posts/create`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      }, {
    headers: { Authorization: `Bearer ${token}` }
  });

      // Reset fields and reload posts
      setText("");
      setImage(null);
      setReveal(false);
      setType("Roast");
      setShowPostForm(false);
      fetchPosts();
    } catch (err) {
      console.error("Failed to create post", err);
      alert("Error creating post");
    }
  };

  // ─── React / Report ──────────────────────────────────────────────────────
  const handleReaction = async (postId, reactionType, isReport = false) => {
    try {
      if (!user || !user.username) {
        alert("You need to be logged in to interact");
        return;
      }
      const res = await axios.put(
        `${process.env.REACT_APP_BACKEND_API_URL}/api/posts/${postId}/reaction`,
        { reactionType: isReport ? null : reactionType, username: user.username, report: isReport }, {
    headers: { Authorization: `Bearer ${token}` }
  }
      );
      setPosts(posts.map(p => (p._id === postId ? res.data.post : p)));
    } catch (err) {
      alert(err.response?.data?.error || "Failed to process your action");
    }
  };

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <div className="main-container" style={{ backgroundImage: `url(${profileBg})` }}>
  {/* Header */}
  <header className="header">
    <button className="menu-button" onClick={() => setDrawerOpen(!drawerOpen)}>☰</button>
    <h1>Under-The-Mask</h1>
  </header>

  {/* Drawer */}
  {drawerOpen && (
    <div className="drawer">
      <button className="drawer-close-button" onClick={() => setDrawerOpen(false)}>X</button>
      <ul className="drawer-list">
        <li className="drawer-item" onClick={() => { setActiveDialog("profile"); setDrawerOpen(false); }}>👤 Profile</li>
        <li className="drawer-item" onClick={() => { setActiveDialog("about");   setDrawerOpen(false); }}>ℹ️ About</li>
        {isAdmin && (
          <li className="drawer-item" onClick={() => { navigate("/admin/flags"); setDrawerOpen(false); }}>
            🚩 Flag Dashboard
          </li>
        )}
        <li className="drawer-item" onClick={() => { navigate("/admin/announcement"); setDrawerOpen(false); }}>
            📢 Announcement
          </li>
        <li className="drawer-item" onClick={handleLogout}>🚪 Logout</li>
      </ul>
    </div>
  )}
  
  {/* Main */}
  <div className="main-content">
    <h2>Say whatever you want...!</h2>

    {/* Category Filter (pills) */}
    <div className="category-filter">
      {[
        "All",
        "Roast",
        "Random",
        "College",
        "Confession",
        "Jokes and Memes",
        "Crush Posts",
        "Complaint",
        "Quotes and Motivations",
        "Doubts",
        "Thought"
      ].map((cat) => (
        <span
          key={cat}
          onClick={() => setSelectedCat(cat)}
          className={`category-pill ${selectedCategory === cat ? 'active' : ''}`}
        >
          {cat}
        </span>
      ))}

      {/* <div style={{ marginTop:"6px" , display: "flex", gap: "8px" }}>
        <button onClick={() => setFilter("lastweek")}>🗓️ Last Week</button> 
      <button onClick={() => setFilter("lastmonth")} style={{ marginLeft:"0px" }}>📆 Last Month</button>
        <button onClick={() => setFilter("")} style={{ marginLeft:"0px" }}>📋 All Posts</button>
      </div> */}
    </div>

    <button onClick={() => navigate("/halloffame")}>Hall of Fame</button>
    <button onClick={() => setShowPostForm(!showPostForm)} style={{ marginLeft:"10px" }}>
      {showPostForm ? "Close" : "Make a Post"}
    </button>

    {/* Post Form */}
    {user && showPostForm && (
      <form onSubmit={handleCreatePost} className={`post-form ${maskAnim ? 'mask-flip' : ''}`}>
        <textarea className="post-textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder="What's on your mind?" rows={3} />
        <input type="file" accept=".jpg, .jpeg, .png" onChange={(e) => setImage(e.target.files[0])} />
        <label>
          <input type="checkbox" checked={reveal} onChange={() => { 
            setReveal(!reveal); setMaskAnim(true); setTimeout(() => setMaskAnim(false), 600);
          }} /> Reveal Mode
        </label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option>Roast</option><option>Random</option><option>College</option>
          <option>Confession</option><option>Jokes and Memes</option><option>Crush Posts</option>
          <option>Complaint</option><option>Quotes and Motivations</option><option>Doubts</option>
          <option>Thought</option>
        </select>
        <button type="submit">Post</button>
      </form>
    )}

    {/* Posts */}
    <div className="posts-grid">
      {posts.length === 0 ? (
        <p>No posts yet.</p>
      ) : (
        posts
          .filter((p) => selectedCategory === "All" || p.type === selectedCategory)
          .map((p) => {
            const submitComment = async (e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              await axios.post(`${process.env.REACT_APP_BACKEND_API_URL}/api/posts/${p._id}/comment`, {
                text: commentText,
                reveal: commentReveal,
                username: user.username,
                anonid: user.anonid
              }, {
    headers: { Authorization: `Bearer ${token}` }
  });
              setCommentText("");
              setCommentReveal(false);
              fetchPosts();
            };

            const isOpen = openCommentsFor === p._id;

            return (
              <div key={p._id} className="post-card">
                <p><strong>{p.username}</strong> <small>({new Date(p.createdAt).toLocaleString()})</small></p>
                <p>{p.text}</p>
                {p.image && <img src={p.image} alt="post" className="post-image" onClick={() => {setImageToShow(p.image); setImageModalOpen(true);}}style={{cursor: "pointer"}} />}
                <p><em>#{p.type}</em></p>
                <div className="reaction-buttons">
                  <button onClick={() => handleReaction(p._id,"LOL")}>😂 LOL {p.reactions?.LOL || 0}</button>
                  <button onClick={() => handleReaction(p._id,"Relatable")}>🤝 Relatable {p.reactions?.Relatable || 0}</button>
                  <button onClick={() => handleReaction(p._id,"Damn")}>😲 Damn {p.reactions?.Damn || 0}</button>
                  <button onClick={() => handleReaction(p._id,null,true)} title="Report">🚩 {p.report}</button>
                </div>

                <button onClick={() => setOpenCommentsFor(isOpen ? null : p._id)}>
                  {isOpen ? "Hide comments" : `💬 View comments (${p.comments?.length || 0})`}
                </button>
                {imageModalOpen && (
                    <div style={{position:"fixed",top:0, left:0,width:"100%", height:"100vh",display:"flex",justifyContent:"center",alignItems:"center",background:"rgba(0,0,0,0.8)",zIndex:3000}}
                    onClick={() => setImageModalOpen(false)}>
    <img src={imageToShow} alt="full" style={{ maxWidth:"90%", maxHeight:"90%" }} />
  </div>
)}

                {isOpen && (
                  <div>
                    <form onSubmit={submitComment} className="comment-form">
                      <textarea
                        className="comment-textarea"
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        rows={2}
                        placeholder="Write a comment..."
                        required
                      />
                      <label>
                        <input type="checkbox" checked={commentReveal} onChange={() => setCommentReveal(!commentReveal)} /> Reveal
                      </label>
                      <button type="submit">Comment</button>
                    </form>
                    {p.comments?.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).map((c,idx)=>(
                      <p key={idx}><strong>{c.reveal ? c.username : c.anonid}</strong>: {c.text}</p>
                    ))}
                  </div>
                )}
              </div>
            );
          })
      )}
    </div>

    {/* Pagination Buttons */}
    <br></br>
    <button onClick={() => { const next = page-1; setPage(next); fetchPosts(next); }}>
      ⬅️ Prev
    </button>
    <button onClick={() => { const next = page+1; setPage(next); fetchPosts(next); }} style ={{ marginLeft:"10px" }}>
      ➡️ Next
    </button>
  </div>

  {/* Floating Feedback */}
  <button className="feedback-button" onClick={() => setShowFeedback(true)}>Feedback</button>

  {/* Feedback Modal */}
  {showFeedback && (
    <div className="feedback-modal">
      <div className="feedback-content">
        <h3>Feedback</h3>
        <textarea className="feedback-textarea" value={feedbackText} onChange={(e)=>setFeedbackText(e.target.value)} rows={4} placeholder="Write your feedback here..." required/>
        <button disabled={!feedbackText.trim()} onClick={async ()=>{ const {username}=JSON.parse(localStorage.getItem("user")); await axios.post(`${process.env.REACT_APP_BACKEND_API_URL}/api/feedback`,{ username, feedback:feedbackText }, {
    headers: { Authorization: `Bearer ${token}` }
  }); alert("Thank you! for your time..."); setShowFeedback(false); setFeedbackText("");}}>
          Submit
        </button>
        <button onClick={()=>setShowFeedback(false)} style={{marginTop:8,background:"none",border:"none",cursor:"pointer",color:"#888"}}>Cancel</button>
      </div>
    </div>
  )}

  {/* Profile / About Dialog */}
  {activeDialog && (
    <div className="dialog-modal">
      <div className="dialog-content" style={{ backgroundImage: `url(${profileBg})` }}>
        <div className="dialog-inner">
          <button className="close-button" onClick={() => setActiveDialog(null)}>✖</button>
          {activeDialog === "profile" && user && (
            <>
              <h3>👤 Your Profile</h3>
              <p><strong>Username:</strong> {user.username}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Anonymous ID:</strong> {user.anonid}</p>
              <p><strong>Gender:</strong> {user.gender}</p>
            </>
          )}
          {activeDialog === "about" && (
            <>
              <h4>ℹ️ About Under-The-Mask</h4>
              <br></br>
              <p>
  This platform lets students express themselves anonymously – roasts, confessions, memes, doubts, or even those life-changing “Hostel tea vs. Canteen coffee” debates.  
  Basically, it’s like the backbenchers’ WhatsApp group, but without the risk of exposing you in class.  
  <br /><br />
  Here, you can roast your friends harder than the Chennai sun, confess to eating your roommate’s Maggi at 3 AM, drop memes fresher than the canteen’s samosas (which is not saying much), or finally ask that one doubt you’ve been holding since first year: <i>“Is attendance real, or just a social construct?”</i>  
  <br /><br />
   <i>And about me? Don’t worry about who I am—just worry about when your roast ends up trending here.</i>  I live to keep things spicy, filter the chaos, and make sure your deepest confessions don’t reach your crush… unless you want them to 👀.  
  Think of me as the WiFi in your hostel – unreliable, mysterious, and slightly cursed, but everyone depends on me anyway.  
  <br /><br />
  Welcome aboard. The roast zone is now officially open. 🔥
</p>


            </>
          )}
        </div>
      </div>
    </div>
  )}

  {showScrollTop && (
    <button className="scroll-top-button" onClick={() => window.scrollTo({ top: 0, behavior:"smooth" })}>
      ▲
    </button>
  )}
</div>

  );
}

export default HomePage;

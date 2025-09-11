// src/Pages/CompleteSignin.js
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './styles/CompleteSignup.css';
import dotenv from 'dotenv';
dotenv.config();

const CompleteSignin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if googleEmail is not present
    const tempEmail = localStorage.getItem("googleEmail");
    if (!tempEmail) {
      navigate("/");
    }
  }, [navigate]);

  const handleCompleteSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    const email = localStorage.getItem('googleEmail');
    try {
      const res = await axios.post('${process.env.REACT_APP_API_URL}/api/auth/complete-signin', {
        email,
        username,
        password,
        gender,
      });

      // ✅ Save user + token
      localStorage.setItem('user', JSON.stringify(res.data.user));
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('loginTime', Date.now());

      // cleanup googleEmail
      localStorage.removeItem('googleEmail');

      navigate('/home');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Signup failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="complete-signin-container">
      <div className="complete-signin-background"></div>
      <div className="complete-signin-card">
        <div className="complete-signin-header">
          <h1>Complete Your Profile</h1>
          <p>Just a few more details to join Under-The-Mask</p>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleCompleteSignup} className="complete-signin-form">
          <div className="form-group">
            <label htmlFor="username">Choose a Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={isLoading}
              placeholder="This will be your public identity"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Create a Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
              placeholder="Make it secure but memorable"
            />
            <div className="password-tip">
              Use at least 8 characters with a mix of letters and numbers
            </div>
          </div>
          
          <div className="form-group">
            <label htmlFor="gender">How would you describe yourself?</label>
            <div className="gender-options">
              <div 
                className={`gender-option ${gender === 'Male' ? 'selected' : ''}`}
                onClick={() => setGender('Male')}
              >
                <span className="gender-icon">👨</span>
                <span className="gender-label">Male</span>
              </div>
              
              <div 
                className={`gender-option ${gender === 'Female' ? 'selected' : ''}`}
                onClick={() => setGender('Female')}
              >
                <span className="gender-icon">👩</span>
                <span className="gender-label">Female</span>
              </div>
              
              <div 
                className={`gender-option ${gender === 'Attack Helicopter' ? 'selected' : ''}`}
                onClick={() => setGender('Attack Helicopter')}
              >
                <span className="gender-icon">🚁</span>
                <span className="gender-label">Attack Helicopter</span>
              </div>
            </div>
          </div>
          
          <button 
            type="submit" 
            className="complete-signin-button"
            disabled={isLoading || !username || !password || !gender}
          >
            {isLoading ? 'Creating Account...' : 'Join Under-The-Mask'}
          </button>
        </form>
        
        <div className="privacy-note">
          <p>Your privacy is important to us. We'll never share your personal information without your consent.</p>
        </div>
      </div>
    </div>
  );
};

export default CompleteSignin;
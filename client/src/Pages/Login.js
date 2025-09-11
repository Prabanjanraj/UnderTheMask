// src/Pages/Login.js
import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './styles/Login.css';
import dotevenv from 'dotenv';
dotevenv.config();

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // 🔑 Setup axios to use token if available
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
  }, []);

  // If already logged in, go home
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (user) {
      navigate('/home');
    }
  }, [navigate]);

  // Traditional login
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await axios.post('${process.env.REACT_APP_API_URL}/api/auth/login', {
        username,
        password,
      });

      localStorage.setItem('user', JSON.stringify(res.data.user));
      localStorage.setItem("token", res.data.token);
      console.log(res.data.user);
      console.log(res.data.token);

      // ✅ Set axios default header after login
      axios.defaults.headers.common["Authorization"] = `Bearer ${res.data.token}`;

      console.log("User logged in successfully:", res.data.token);
      localStorage.setItem('loginTime', Date.now());
      navigate('/home');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  // Google login
  const handleGoogleLogin = useCallback(async (credentialResponse) => {
    setIsLoading(true);
    setError('');

    try {
      const res = await axios.post('${process.env.REACT_APP_API_URL}/api/auth/google', {
        token: credentialResponse.credential,
      });

      const { user, userExists, completeSignup, token } = res.data;

      if (userExists) {
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem("token", token);
        console.log(res.data.user);
      console.log(res.data.token);

        // ✅ Set axios default header after Google login
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;

        console.log("User logged in successfully:", token);
        localStorage.setItem('loginTime', Date.now());
        navigate('/home');
      } else if (completeSignup) {
        localStorage.setItem('googleEmail', user.email);
        navigate('/complete-signin');
      } else {
        setError('Unexpected response from server');
      }
    } catch (err) {
      console.error('Google login error:', err);
      setError(err.response?.data?.error || 'Google login failed');
    } finally {
      setIsLoading(false);
    }
  }, [navigate]);

  // Initialize Google login
  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (window.google && window.google.accounts && window.google.accounts.id) {
        window.google.accounts.id.initialize({
          client_id: process.env.GOOGLE_CLIENT_ID,
          callback: handleGoogleLogin,
        });

        window.google.accounts.id.renderButton(
          document.getElementById("googleSignInDiv"),
          {
            theme: "filled_blue",
            size: "large",
            width: 400,
            shape: "rectangular"
          }
        );

        window.google.accounts.id.prompt();
      }
    };

    if (window.google) {
      initializeGoogleSignIn();
    } else {
      const interval = setInterval(() => {
        if (window.google && window.google.accounts && window.google.accounts.id) {
          clearInterval(interval);
          initializeGoogleSignIn();
        }
      }, 100);

      return () => clearInterval(interval);
    }
  }, [handleGoogleLogin]);

  return (
    <div className="login-container">
      <div className="login-background"></div>
      <div className="login-card">
        <div className="login-header">
          <h1>Under-The-Mask</h1>
          <p>Express yourself the way you want</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Traditional login form */}
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={isLoading}
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="divider">
          <span>Or continue with</span>
        </div>

        {/* Google Sign-In */}
        <div id="googleSignInDiv" className="google-signin-container"></div>

        <div className="signup-prompt">
          <p>Don't have an account? Just signup using 👆 </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
// server/auth.js
const express = require('express');
const app = express();
app.use(express.json());
const router = express.Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
dotenv.config();
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// MongoDB Schema
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: { type: String, required: false },
  anonid: { type: String, required: false },
  password: { type: String, required: false },
  gender:  { type: String, enum: ["Male","Female","Attack Helicopter"], required: false },
  isbanned: { type: Boolean, default: false }
});
const User = mongoose.model('User', userSchema, 'User');

// JWT Auth Utils

const admin = process.env.ADMIN_EMAIL;
function signToken(user) {
  return jwt.sign(
    {
      id: user._id,
      username: user.username,
      email: user.email,
      anonid: user.anonid,
      role: user.email === admin ? 'admin' : 'user'
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
}

function sanitizeUser(user) {
  const { _id, email, username, anonid, gender, isbanned } = user;
  return { _id, email, username, anonid, gender, isbanned };
}

// Traditional login (returns JWT)
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: 'Invalid credentials' });
    if (user.isbanned) return res.status(403).json({ error: 'User banned' });

    const token = signToken(user);
    res.status(200).json({ message: 'Login successful', user: sanitizeUser(user), token });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Google login (returns JWT if user has password)
router.post('/google', async (req, res) => {
  const { token } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const email = payload.email;

    // Restrict to @ssn.edu.in if needed
    if (!email.endsWith('@ssn.edu.in')) 
      return res.status(403).json({ error: 'Only @ssn.edu.in allowed' });

    let user = await User.findOne({ email });
    if (user) {
      if (user.password) {
        if (user.isbanned) return res.status(403).json({ error: 'User banned' });
        const jwtToken = signToken(user);
        return res.status(200).json({ user: sanitizeUser(user), userExists: true, token: jwtToken });
      } else {
        return res.status(200).json({ user: sanitizeUser(user), completeSignup: true });
      }
    }
    user = new User({ email, username: null, password: null });
    await user.save();
    return res.status(200).json({ user: sanitizeUser(user), completeSignup: true });
  } catch (err) {
    console.error('Google login error:', err.message);
    return res.status(500).json({ error: 'Google authentication failed' });
  }
});

// Complete Google signup, set password, return JWT
router.post('/complete-signin', async (req, res) => {
  const { email, username, password, gender } = req.body;
  try {
    const existingUsername = await User.findOne({ username });
    if (existingUsername) return res.status(409).json({ error: 'Username already exists' });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user.username = username;
    user.password = hashedPassword;
    user.anonid = 'anon' + Math.floor(Math.random() * 100000);
    user.gender = gender;
    await user.save();

    const token = signToken(user);
    res.status(200).json({ message: 'Signup complete', user: sanitizeUser(user), token });
  } catch (err) {
    console.error('Error completing signup:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


module.exports = router;

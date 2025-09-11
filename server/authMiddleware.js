const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const express = require('express');
const app = express();
app.use(express.json());
const router = express.Router();


function authenticateJWT(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: "Missing token" });

  const token = authHeader.split(' ')[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, userData) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = userData;
    next();
  });
}

module.exports = {
  router,
  authenticateJWT
};

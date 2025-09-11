const express = require('express');
const router  = express.Router();
const mongoose = require("mongoose");
const { authenticateJWT } = require("./authMiddleware"); 
router.use(authenticateJWT);

const FeedbackSchema = new mongoose.Schema({
  username: { type: String, required: true },
  feedback: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Feedback = mongoose.model("Feedback", FeedbackSchema);

router.post("/", async (req, res) => {
  try {
    const { username, feedback } = req.body;
    const fb = new Feedback({ username, feedback });
    await fb.save();
    res.status(201).json({ message: "Feedback saved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const { authenticateJWT } = require("./authMiddleware"); 

router.use(authenticateJWT);

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    imageurl: { type: String, default: null },
  },
  { timestamps: true }
);

Announcement = mongoose.model("Announcement", announcementSchema);


// Create announcement (Admin only)
router.post("/pt" ,authenticateJWT, async (req, res) => {
  try {
    const { title, description, imageurl } = req.body;
    const newAnnouncement = new Announcement({ title, description, imageurl });
    await newAnnouncement.save();
    res.status(201).json(newAnnouncement);
  } catch (err) {
    res.status(500).json({ error: "Failed to create announcement" });
  }
});

// Get all announcements
router.get("/gt",authenticateJWT, async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json(announcements);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch announcements" });
  }
});

// Delete announcement (Admin only)
router.delete("/dl/:id",authenticateJWT, async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: "Announcement deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete announcement" });
  }
});

module.exports = router;

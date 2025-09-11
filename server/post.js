// server/post.js
const dotenv = require('dotenv');
const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const Post = require('./postSchema');
dotenv.config();


const { authenticateJWT } = require("./authMiddleware"); 
router.use(authenticateJWT);

// ==== Cloudinary Config ====
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ==== Multer Storage for Cloudinary ====
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'underthemask/posts',
    allowed_formats: ['jpg', 'jpeg', 'png', 'gif'],
  },
});

const upload = multer({ storage });


// ==== Create Post ====
router.post('/create', upload.single('image'), async (req, res) => {
  try {
    const { username, anonid, text, reveal, type } = req.body;

    // If reveal mode is false, show anonid instead of username
    const displayUsername = reveal === 'true' || reveal === true ? username : anonid;

    const newPost = new Post({
      username: displayUsername,
      text,
      reveal: reveal === 'true' || reveal === true,
      type,
      image: req.file ? req.file.path : null,
    });
    console.log(req.body);
    console.log(req.file);

    await newPost.save();

    res.status(201).json({ message: 'Post created successfully', post: newPost });
  } catch (err) {
    console.error('Error creating post:', err);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// ==== Get All Posts ====
router.get("/", async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 50;
  const skip = (page - 1) * limit;
  const filter = req.query.filter;

  let query = {};

  if (filter === "lastweek") {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    query.createdAt = { $gte: lastWeek };
  } else if (filter === "lastmonth") {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    query.createdAt = { $gte: lastMonth };
  }

  try {
    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: "Something went wrong" });
  }
});



router.put("/:postId/reaction", async (req, res) => {
  try {
    const { reactionType, username, report } = req.body;
    const postId = req.params.postId;

    // Validate input
    if (!username) return res.status(400).json({ error: "Username required" });

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ error: "Post not found" });

    // Handle report case
    if (report) {
      const existingReaction = post.userReactions.find(
        r => r.username === username
      );

      if (existingReaction?.report) {
        return res.status(400).json({ error: "You already reported this post" });
      }

      // Add or update user reaction with report
      if (existingReaction) {
        existingReaction.report = true;
      } else {
        post.userReactions.push({ username, report: true });
      }

      post.report += 1;
      await post.save();
      return res.json({ post });
    }

    // Validate input
    console.log(username);
    if (!username) return res.status(400).json({ error: "Username required" });
    if (!["LOL", "Relatable", "Damn"].includes(reactionType)) {
      return res.status(400).json({ error: "Invalid reaction type" });
    }

    if (!post) return res.status(404).json({ error: "Post not found" });

    // Check if user already reacted
    const existingReactionIndex = post.userReactions.findIndex(
      r => r.username === username
    );

    if (existingReactionIndex >= 0) {
      // User already reacted - check if changing reaction
      const existingReaction = post.userReactions[existingReactionIndex];
      
      if (existingReaction.reaction === reactionType) {
        return res.status(400).json({ error: "You already reacted with this" });
      }

      // Remove previous reaction count
      post.reactions[existingReaction.reaction]--;
      
      // Update to new reaction
      post.userReactions[existingReactionIndex].reaction = reactionType;
    } else {
      // New reaction
      post.userReactions.push({ username, reaction: reactionType });
    }

    // Increment new reaction count
    post.reactions[reactionType] = (post.reactions[reactionType] || 0) + 1;
    
    await post.save();
    res.json({ post });
  } catch (err) {
    console.error("Reaction error:", err);
    res.status(500).json({ error: "Failed to process reaction" });
  }
});

// Get all reported posts
router.get("/reported", async (req, res) => {
  try {
    const posts = await Post.find({ report: { $gt: 0 } }).sort({ report: -1 });
    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch reported posts" });
  }
});

// Delete post (admin only)
router.delete("/:id", async (req, res) => {
  try {
    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: "Post deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to delete post" });
  }
});

// Add a new comment to a post
router.post("/:postId/comment", async (req, res) => {
  try {
    const { username, anonid, text, reveal } = req.body;

    if (!text) return res.status(400).json({ error: "Comment text is required" });

    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: "Post not found" });

    post.comments.push({
      username,
      anonid,
      text,
      reveal
    });

    await post.save();
    res.json({ post });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add comment" });
  }
});



module.exports = router;

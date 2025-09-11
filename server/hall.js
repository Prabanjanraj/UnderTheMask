// hall.js
const express = require("express");
const router = express.Router();
const Post = require("./postSchema");
const { authenticateJWT } = require("./authMiddleware"); 
router.use(authenticateJWT);


// GET top post for each category
router.get("/top", async (req, res) => {
  try {
    const categories = [
      "Roast",
      "Random",
      "College",
      "Confession",
      "Jokes and Memes",
      "Crush Posts",
      "Complaint",
      "Quotes and Motivations",
      "Doubts",
      "Thought",
    ];

    const topPosts = {};

    // Loop through each category and get top post
    for (const cat of categories) {
      const result = await Post.aggregate([
        { $match: { type: cat } },
        {
          $addFields: {
            totalReactions: {
              $add: [
                { $ifNull: ["$reactions.LOL", 0] },
                { $ifNull: ["$reactions.Relatable", 0] },
                { $ifNull: ["$reactions.Damn", 0] },
              ],
            },
          },
        },
        { $sort: { totalReactions: -1 } },
        { $limit: 3 },
      ]);

      topPosts[cat] = result[0] || null;
    }

    res.json(topPosts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// Shadow King 👑 (most anonymous posts)
router.get("/shadow", async (req, res) => {
  try {
    const result = await Post.aggregate([
      { $match: { reveal: false } },
      { $group: { _id: "$username", postCount: { $sum: 1 } } },
      { $sort: { postCount: -1 } },
      { $limit: 1 },
    ]);
    res.json(result[0] || null);
  } catch (err) {
    console.error("Error fetching shadow:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Whiteness King 👑 (most revealed posts)
router.get("/whiteness", async (req, res) => {
  try {
    const result = await Post.aggregate([
      { $match: { reveal: true } },
      { $group: { _id: "$username", postCount: { $sum: 1 } } },
      { $sort: { postCount: -1 } },
      { $limit: 1 },
    ]);
    res.json(result[0] || null);
  } catch (err) {
    console.error("Error fetching whiteness:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;

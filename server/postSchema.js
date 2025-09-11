// models/Post.js
const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  username: { type: String, required: true }, // actual username or anonid
  text: { type: String, required: true },
  image: { type: String }, // Cloudinary URL
  reveal: { type: Boolean, default: false },
  reactions: {
    LOL: { type: Number, default: 0 },
    Relatable: { type: Number, default: 0 },
    Damn: { type: Number, default: 0 },
  },
  userReactions: [
    {
      username: { type: String, required: true },
      reaction: { type: String, enum: ["LOL", "Relatable", "Damn"] },
      report: { type: Boolean, default: false }
    }
  ],
comments: [
  {
    username: String,
    anonid: String,
    text: String,
    reveal: Boolean,
    createdAt: { type: Date, default: Date.now }
  }
],

  views: { type: Number, default: 0 },
  report: { type: Number, default: 0 },
  type: {
    type: String,
    enum: [
      'Roast',
      'Random',
      'College',
      'Confession',
      'Jokes and Memes',
      'Crush Posts',
      'Complaint',
      'Quotes and Motivations',
      'Doubts',
      'Thought',
    ],
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Post', postSchema);

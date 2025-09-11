const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const app = express();
const PORT = 5000;
<<<<<<< HEAD
const dotenv = require('dotenv');
dotenv.config();

=======

const dotenv = require('dotenv');
dotenv.config();
>>>>>>> bcc360c7224610bd67e7438d8bed4868d2057f5c
// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB connection
const Mongo_connect = process.env.MONGO_URI;

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB connected'))
.catch((err) => console.error('❌ MongoDB connection error:', err));

// Auth route
app.use("/api/auth", require("./auth"));

app.use('/api/posts', require('./post'));

const hallOfFameRoutes = require('./hall');
app.use('/api/hall', hallOfFameRoutes);

app.use("/api/feedback", require("./feedback"));

app.use("/api/announcement", require("./announcement"));





app.get('/', (req, res) => {
  res.send('Server is up and running!');
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});

require("dotenv").config();
const express = require("express");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");
const errorHandler = require("./middleware/errorHandler");
require("./db");

const app = express();

// Middleware
app.use(express.json());

// Rate limit (20 req/min per IP)
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
});
app.use(limiter);

// Routes
app.use("/auth", authRoutes);
app.use("/notes", noteRoutes);

// Error handler
app.use(errorHandler);

// Start server
app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

// Register
router.post("/register", async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email & password required" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const stmt = `INSERT INTO users (email, password_hash) VALUES (?, ?)`;

    db.run(stmt, [email, hashedPassword], function (err) {
      if (err) {
        if (err.message.includes("UNIQUE"))
          return res.status(409).json({ message: "Email already exists" });
        return next(err);
      }

      res.status(201).json({ message: "User registered successfully" });
    });
  } catch (err) {
    next(err);
  }
});

// Login
router.post("/login", (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email & password required" });

  const stmt = `SELECT * FROM users WHERE email = ?`;

  db.get(stmt, [email], async (err, user) => {
    if (err) return next(err);

    if (!user)
      return res.status(401).json({ message: "Invalid credentials" });

    const valid = await bcrypt.compare(password, user.password_hash);

    if (!valid)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    res.status(200).json({ token });
  });
});

module.exports = router;
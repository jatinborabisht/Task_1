const express = require("express");
const db = require("../db");
const auth = require("../middleware/auth");

const router = express.Router();

// Create Note
router.post("/", auth, (req, res, next) => {
  const { title, content } = req.body;

  if (!title || !content)
    return res.status(400).json({ message: "Title & content required" });

  const stmt = `
    INSERT INTO notes (user_id, title, content)
    VALUES (?, ?, ?)
  `;

  db.run(stmt, [req.user.id, title, content], function (err) {
    if (err) return next(err);

    res.status(201).json({
      id: this.lastID,
      title,
      content,
    });
  });
});

// Get Notes
router.get("/", auth, (req, res, next) => {
  const stmt = `SELECT * FROM notes WHERE user_id = ?`;

  db.all(stmt, [req.user.id], (err, rows) => {
    if (err) return next(err);

    res.status(200).json(rows);
  });
});

module.exports = router;
const express = require("express");
const router = express.Router();
const { chatWithAI } = require("../controllers/aiController");

// Route to handle chat requests
router.post("/chat", chatWithAI);

module.exports = router;

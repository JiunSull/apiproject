const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const Favorite = require("./models/Favorite");

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// GET 
app.get("/api/favorites", async (req, res) => {
  try {
    const favorites = await Favorite.find().sort({ createdAt: -1 });
    res.json(favorites);
  } catch (err) {
    console.error("Error fetching favorites:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// POST 
app.post("/api/favorites", async (req, res) => {
  try {
    const { city } = req.body;

    if (!city || typeof city !== "string") {
      return res.status(400).json({ error: "City is required" });
    }

    const favorite = await Favorite.create({ city: city.trim() });
    res.status(201).json(favorite);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: "City already in favorites" });
    }
    console.error("Error creating favorite:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE 
app.delete("/api/favorites/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Favorite.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ error: "Favorite not found" });
    }

    res.json({ message: "Favorite deleted" });
  } catch (err) {
    console.error("Error deleting favorite:", err);
    res.status(500).json({ error: "Server error" });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});

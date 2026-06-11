const express = require("express");
require("dotenv").config({path: "./config/.env"});
const mongoose = require("mongoose");
const User = require("./models/User");

// Create an instance of the Express application
const app = express();

// Port configuration
const port = process.env.PORT;

// Route for the root path
app.get("/", (req, res) => {
  res.send("Hello World!");
});

// Middleware to parse JSON bodies
app.use(express.json());

// Start the server
app.listen(port, (err) => {
  err ? console.log(err) : console.log(`Server is running on port ${port}`);
});

// Connect to the database
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database connected successfully");
  } catch (err) {
    console.error("Database connection failed:", err);
    process.exit(1); // Exit the process with an error code
  }
};

connectDB();

// GET: RETURN ALL USERS
// URL: http://localhost:5000/users
app.get("/users", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST: ADD A NEW USER TO THE DATABASE
// URL: http://localhost:5000/users
app.post("/users", async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = new User({ name, email });
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already exists" });
    }
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    console.error("Error adding user:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// PUT: UPDATE A USER BY ID
// URL: http://localhost:5000/users/:id
app.put("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;
    const user = await User.findByIdAndUpdate(id, { name, email }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({message: "User updated successfully", user});
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE: REMOVE A USER BY ID
// URL: http://localhost:5000/users/:id
app.delete("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findByIdAndDelete(id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({message: "User deleted successfully", user});
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// index.js

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());

// Dummy user data
const userData = {
  name: "Kalpana Kumari",
  referralCode: "kalpana2025",
  donationRaised: 5000
};

// Dummy leaderboard data
const leaderboard = [
  { name: "Kalpana", amount: 5000 },
  { name: "Aayush", amount: 3000 },
  { name: "Meena", amount: 1500 }
];

// Routes
app.get("/api/user", (req, res) => {
  res.json(userData);
});

app.get("/api/leaderboard", (req, res) => {
  res.json(leaderboard);
});

app.get("/", (req, res) => {
  res.send("Fundraising Intern Portal API is live 🎉");
});


app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

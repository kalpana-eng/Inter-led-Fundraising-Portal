const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

function cleanText(value) {
  return String(value || "").trim().replace(/[<>]/g, "");
}

function makeReferralCode(name) {
  const prefix = String(name || "intern")
    .replace(/[^a-z0-9]/gi, "")
    .toUpperCase()
    .slice(0, 5) || "FUND";
  return `${prefix}${Math.floor(1000 + Math.random() * 9000)}`;
}

function isStrongPassword(password) {
  return (
    String(password || "").length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    campaign: user.campaign,
    referralCode: user.referralCode,
    target: user.target,
    amountRaised: user.amountRaised,
    pendingAmount: user.pendingAmount,
    donors: user.donors,
    payout: user.payout
  };
}

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, campaign, target, payout = {} } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: "Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character" });
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "Enter a valid email" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return res.status(400).json({ message: "Email already registered" });

    let referralCode = makeReferralCode(name);
    while (await User.findOne({ referralCode })) {
      referralCode = makeReferralCode(name);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: cleanText(name),
      email: email.toLowerCase(),
      passwordHash,
      campaign: cleanText(campaign) || "Community Impact Drive",
      target: Number(target) || 20000,
      referralCode,
      payout: {
        accountName: cleanText(payout.accountName),
        bankName: cleanText(payout.bankName),
        accountNumber: cleanText(payout.accountNumber),
        ifsc: cleanText(payout.ifsc).toUpperCase(),
        upiId: cleanText(payout.upiId)
      }
    });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    return res.status(201).json({ token, user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "All fields required" });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, { expiresIn: "7d" });
    return res.json({ token, user: publicUser(user) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

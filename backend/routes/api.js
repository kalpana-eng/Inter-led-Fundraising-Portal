const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/auth");
const Donation = require("../models/Donation");
const RewardClaim = require("../models/RewardClaim");
const User = require("../models/User");
const Withdrawal = require("../models/Withdrawal");

const ORGANIZATION_UPI_ID = process.env.ORGANIZATION_UPI_ID || "your-ngo-upi@bank";
const ORGANIZATION_BANK = process.env.ORGANIZATION_BANK || "Add bank account details in backend .env";
const ADMIN_PIN = process.env.ADMIN_PIN || "1234";

const REWARDS = [
  { title: "First Spark", milestoneAmount: 1000, rewardType: "Digital certificate" },
  { title: "Momentum Maker", milestoneAmount: 5000, rewardType: "Fundraiser badge and certificate" },
  { title: "Impact Builder", milestoneAmount: 10000, rewardType: "Merch kit" },
  { title: "Mission Captain", milestoneAmount: 20000, rewardType: "Rs 1000 verified gift card" }
];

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

function requireAdmin(req, res, next) {
  const body = req.body || {};
  if (body.adminPin !== ADMIN_PIN && req.query.adminPin !== ADMIN_PIN) {
    return res.status(401).json({ message: "Invalid admin PIN" });
  }
  next();
}

function cleanText(value) {
  return String(value || "").trim().replace(/[<>]/g, "");
}

async function rebuildFundraisingTotals(userId) {
  const verified = await Donation.aggregate([
    { $match: { intern: userId, status: "verified" } },
    { $group: { _id: "$intern", amount: { $sum: "$amount" }, donors: { $sum: 1 } } }
  ]);
  const pending = await Donation.aggregate([
    { $match: { intern: userId, status: "pending" } },
    { $group: { _id: "$intern", amount: { $sum: "$amount" } } }
  ]);

  const amountRaised = verified[0]?.amount || 0;
  const donors = verified[0]?.donors || 0;
  const pendingAmount = pending[0]?.amount || 0;
  return User.findByIdAndUpdate(
    userId,
    { amountRaised, donors, pendingAmount },
    { new: true }
  );
}

router.get("/me", authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id).select("-passwordHash");
  if (!user) return res.status(404).json({ message: "Not found" });

  const [donations, withdrawals, rewardClaims] = await Promise.all([
    Donation.find({ intern: user._id }).sort({ createdAt: -1 }).limit(10),
    Withdrawal.find({ intern: user._id }).sort({ createdAt: -1 }).limit(10),
    RewardClaim.find({ intern: user._id }).sort({ createdAt: -1 })
  ]);

  const paidWithdrawals = await Withdrawal.aggregate([
    { $match: { intern: user._id, status: { $in: ["pending", "approved", "paid"] } } },
    { $group: { _id: "$intern", amount: { $sum: "$amount" } } }
  ]);
  const reserved = paidWithdrawals[0]?.amount || 0;

  res.json({
    user: publicUser(user),
    donations,
    withdrawals,
    rewardClaims,
    rewards: REWARDS,
    withdrawableBalance: Math.max(0, (user.amountRaised || 0) - reserved),
    paymentAccount: {
      upiId: ORGANIZATION_UPI_ID,
      bank: ORGANIZATION_BANK
    }
  });
});

router.get("/leaderboard", async (req, res) => {
  const users = await User.find()
    .select("name email campaign referralCode amountRaised pendingAmount donors target")
    .sort({ amountRaised: -1 })
    .limit(100);
  res.json(users);
});

router.get("/campaign/:referralCode", async (req, res) => {
  const user = await User.findOne({ referralCode: req.params.referralCode.toUpperCase() })
    .select("name campaign referralCode target amountRaised pendingAmount donors");
  if (!user) return res.status(404).json({ message: "Referral code not found" });

  res.json({
    campaign: publicUser(user),
    paymentAccount: {
      upiId: ORGANIZATION_UPI_ID,
      bank: ORGANIZATION_BANK
    }
  });
});

router.post("/donations", async (req, res) => {
  try {
    const {
      referralCode,
      donorName,
      donorEmail,
      donorPhone,
      amount,
      paymentMethod,
      transactionId,
      note
    } = req.body;

    if (!referralCode || !donorName || !donorEmail || !amount || !transactionId) {
      return res.status(400).json({ message: "Referral code, donor details, amount, and transaction ID are required" });
    }
    if (!/^\S+@\S+\.\S+$/.test(donorEmail)) {
      return res.status(400).json({ message: "Enter a valid donor email" });
    }
    if (Number(amount) <= 0) {
      return res.status(400).json({ message: "Donation amount must be greater than zero" });
    }

    const intern = await User.findOne({ referralCode: referralCode.toUpperCase() });
    if (!intern) return res.status(404).json({ message: "Referral code not found" });

    const donation = await Donation.create({
      intern: intern._id,
      referralCode: intern.referralCode,
      donorName: cleanText(donorName),
      donorEmail: donorEmail.toLowerCase(),
      donorPhone: cleanText(donorPhone),
      amount: Number(amount),
      paymentMethod,
      transactionId: cleanText(transactionId),
      note: cleanText(note)
    });

    await rebuildFundraisingTotals(intern._id);
    res.status(201).json({
      message: "Donation submitted. It will count after admin payment verification.",
      donation
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/withdrawals", authMiddleware, async (req, res) => {
  try {
    const { amount, purpose, payout = {} } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const reservedRows = await Withdrawal.aggregate([
      { $match: { intern: user._id, status: { $in: ["pending", "approved", "paid"] } } },
      { $group: { _id: "$intern", amount: { $sum: "$amount" } } }
    ]);
    const reserved = reservedRows[0]?.amount || 0;
    const withdrawableBalance = Math.max(0, (user.amountRaised || 0) - reserved);

    if (!amount || Number(amount) <= 0 || Number(amount) > withdrawableBalance) {
      return res.status(400).json({ message: `Withdrawable balance is Rs ${withdrawableBalance}` });
    }
    if (!payout.upiId && (!payout.accountName || !payout.bankName || !payout.accountNumber || !payout.ifsc)) {
      return res.status(400).json({ message: "Add UPI ID or complete bank details for payout" });
    }

    user.payout = {
      accountName: cleanText(payout.accountName),
      bankName: cleanText(payout.bankName),
      accountNumber: cleanText(payout.accountNumber),
      ifsc: cleanText(payout.ifsc).toUpperCase(),
      upiId: cleanText(payout.upiId)
    };
    await user.save();

    const withdrawal = await Withdrawal.create({
      intern: user._id,
      amount: Number(amount),
      purpose: cleanText(purpose)
    });

    res.status(201).json({
      message: "Withdrawal request submitted for organization approval.",
      withdrawal
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/rewards/claim", authMiddleware, async (req, res) => {
  try {
    const { title } = req.body;
    const user = await User.findById(req.user.id);
    const reward = REWARDS.find(item => item.title === title);
    if (!user || !reward) return res.status(404).json({ message: "Reward not found" });
    if ((user.amountRaised || 0) < reward.milestoneAmount) {
      return res.status(400).json({ message: "This reward is not unlocked yet" });
    }

    const existing = await RewardClaim.findOne({ intern: user._id, title: reward.title });
    if (existing) return res.json({ message: "Reward already claimed", claim: existing });

    const claim = await RewardClaim.create({ intern: user._id, ...reward });
    res.status(201).json({ message: "Reward claim submitted", claim });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/admin/review", requireAdmin, async (req, res) => {
  try {
    const [donations, withdrawals, rewardClaims] = await Promise.all([
      Donation.find({ status: "pending" }).populate("intern", "name email campaign referralCode payout").sort({ createdAt: -1 }),
      Withdrawal.find({ status: { $in: ["pending", "approved"] } }).populate("intern", "name email campaign referralCode payout").sort({ createdAt: -1 }),
      RewardClaim.find({ status: "requested" }).populate("intern", "name email campaign referralCode").sort({ createdAt: -1 })
    ]);

    res.json({ donations, withdrawals, rewardClaims });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/admin/donations/:id/status", requireAdmin, async (req, res) => {
  try {
    const status = req.body.status;
    if (!["verified", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const donation = await Donation.findByIdAndUpdate(
      req.params.id,
      { status, verifiedAt: status === "verified" ? new Date() : undefined },
      { new: true }
    );
    if (!donation) return res.status(404).json({ message: "Donation not found" });

    const user = await rebuildFundraisingTotals(donation.intern);
    res.json({ donation, user: publicUser(user) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/admin/withdrawals/:id/status", requireAdmin, async (req, res) => {
  try {
    const status = req.body.status;
    if (!["approved", "paid", "rejected", "pending"].includes(status)) {
      return res.status(400).json({ message: "Invalid withdrawal status" });
    }

    const withdrawal = await Withdrawal.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminNote: cleanText(req.body.adminNote),
        paidAt: status === "paid" ? new Date() : undefined
      },
      { new: true }
    ).populate("intern", "name email payout");

    if (!withdrawal) return res.status(404).json({ message: "Withdrawal not found" });
    res.json({ withdrawal });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/admin/rewards/:id/status", requireAdmin, async (req, res) => {
  try {
    const status = req.body.status;
    if (!["approved", "fulfilled", "rejected", "requested"].includes(status)) {
      return res.status(400).json({ message: "Invalid reward status" });
    }

    const claim = await RewardClaim.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate("intern", "name email campaign referralCode");

    if (!claim) return res.status(404).json({ message: "Reward claim not found" });
    res.json({ claim });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/update", authMiddleware, async (req, res) => {
  res.status(410).json({
    message: "Manual fundraising updates are disabled. Use referral donations so payments can be verified."
  });
});

module.exports = router;
